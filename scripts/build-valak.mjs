import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import sharp from "sharp";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { readFile, writeFile } from "node:fs/promises";

const root = new T.Group(), head = new T.Group();
root.name = "Valak";
head.name = "Head";
head.position.set(0, 1.99, .026);
root.add(head);
const tau = 2 * Math.PI;
const lerp = T.MathUtils.lerp;
const clamp = (x) => Math.min(1, Math.max(0, x));
const gaussian = (x,y,w,h) => Math.exp(-((x/w)**2+(y/h)**2));
function material(name, color, roughness, extra = {}) {
  const mat = new T.MeshStandardMaterial({color, roughness, side:T.DoubleSide, ...extra});
  mat.name = name;
  return mat;
}
const skin = material("Ashen skin","#ffffff",.79);
const wool = material("Black serge","#242426",.98);
const veil = material("Veil","#202126",.91);
const linen = material("Aged linen","#b7b5ae",.96);
const seam = material("Sewn edges","#303031",.99);
const handSkin = material("Hands","#94877c",.88);
const nail = material("Nails","#514743",.67);


const eye = material("Watchful eyes","#ffffff",.26);




const batches = new Map();
function add(group, mat, geometry) {
  const key = group.uuid + mat.uuid;
  if(!batches.has(key)) batches.set(key,{group, mat, parts:[]});
  batches.get(key).parts.push(geometry);
}
function sheet(cols, rows, position, repeat=1) {
  const xyz=[], uv=[], idx=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
    const u=i/cols,t=j/rows;
    xyz.push(...position(u,t)); uv.push(u*repeat,(1-t)*repeat);
    if(j && i){
      const k=j*(cols+1)+i;
      idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
function profile(rows,t) {
  const n=Math.min(rows.length-2,Math.floor(clamp(t)*(rows.length-1)));
  return rows[n].map((v,k)=>lerp(v,rows[n+1][k],clamp(t)*(rows.length-1)-n));
}
function ellipsoid(group,mat,x,y,z,w,h,d) {
  const geo=new T.SphereGeometry(1,24,16);
  geo.scale(w,h,d); geo.translate(x,y,z); add(group,mat,geo);
}
// A tapered tube following a spline, with an independent radius at each joint.
function cord(group,mat,points,radii,slices=32) {
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const frames=curve.computeFrenetFrames(slices,false);
  const geo=sheet(10,slices,(u,t)=>{
    const j=Math.round(t*slices), a=tau*u, r=profile(radii.map(v=>[v]),t)[0];
    return curve.getPointAt(t).addScaledVector(frames.normals[j],r*Math.cos(a))
      .addScaledVector(frames.binormals[j],r*Math.sin(a)).toArray();
  });
  add(group,mat,geo);
}
// Sections carry the center line as well as the width and depth. Folds are
// strongest in suspended cloth and damp out where it rests on the shoulders.
function dress(mat,rows,folds,amplitude) {
  add(root,mat,sheet(100,40,(u,t)=>{
    const [y,cx,cz,w,d]=profile(rows,t), a=(u-.5)*tau;
    const fold=Math.sin(folds*a+.9*Math.sin(3*a+2*y)+.8*y)+.32*Math.sin((folds+3)*a-2*y);
    const radius=1+amplitude*fold*(1-.4*t);
    return [cx+w*Math.sin(a)*radius,y+.012*(1-t)*Math.sin(7*a+.4),
      cz+d*Math.cos(a)*radius];
  },4));
}
dress(wool,[[.023,-.024,-.076,.447,.316],[.18,-.021,-.058,.42,.291],
  [.48,-.013,-.036,.357,.247],[.85,-.006,-.02,.288,.199],[1.18,.004,-.002,.227,.159],
  [1.36,.006,-.005,.24,.164],[1.56,.006,-.02,.294,.188],[1.72,0,-.027,.303,.161],
  [1.82,0,-.03,.216,.126],[1.9,0,0,.102,.086]],14,.108);
// Scapular: a flat separate panel breaks up the tubular skirt silhouette.
function scapular(u,t) {
  const v=2*u-1, y=lerp(.094,1.77,t);
  const [,cx,cz,w,d]=profile([[0,-.025,-.07,.43,.32],[0,-.015,-.025,.34,.26],
    [0,0,-.016,.275,.212],[0,.005,.003,.232,.18],[0,0,-.018,.293,.198]],t);
  const x=v*lerp(.18,.138,t)+.014*Math.sin(3*t)*(1-t);
  return [cx+x,y+.018*v*v+.012*Math.sin(v*3)*(1-t),
    cz+d*Math.sqrt(1-(x/w)**2)+.027+.01*Math.cos(10*v+2*t)];
}
add(root,veil,sheet(32,38,scapular,3));
for(const s of [-1,1]) {
  const lift=s>0?.12:0, wrist=s>0?.336:.385;
  dress(wool,[[.80+lift,s*wrist,.10,.109,.106],[.88+lift,s*wrist,.097,.103,.103],
    [1.15+lift*.4,s*.385,.029,.083,.088],[1.34,s*.379,-.029,.089,.092],
    [1.54,s*.34,-.038,.096,.112],[1.68,s*.295,-.033,.112,.118],
    [1.76,s*.272,-.023,.073,.089]],9,.076);
  const y=.80+lift, x=s*wrist;
  ellipsoid(root,handSkin,x,y-.038,.107,.049,.092,.036);
  for(let k=0;k<4;k++){
    const base=x+s*(k-1.5)*.021, len=.103+.022*Math.sin(k+.25);
    const tip=[base+s*.012,y-.085-len,.160-k*.006];
    cord(root,handSkin,[[base,y-.085,.11],[base+s*.009,y-.123,.117],
      [base+s*.016,y-.153,.136],tip],[.0115,.012,.009,.006],16);
    cord(root,nail,[tip,[tip[0]-.002*s,tip[1]-.013,tip[2]+.007],
      [tip[0]-.004*s,tip[1]-.016,tip[2]+.013]],[.006,.004,.0006],8);
  }
  cord(root,handSkin,[[x-s*.034,y-.014,.12],[x-s*.065,y-.061,.139],
    [x-s*.068,y-.097,.158],[x-s*.058,y-.12,.171]],[.018,.014,.011,.006],18);
}

// Licensed scan source and derivative details are recorded in public/models/CREDITS.md.
const source = new URL("./model-sources/infinite-head/",import.meta.url);
const headBytes = await readFile(new URL("LeePerrySmith.glb",source));
const scanned = await new GLTFLoader().parseAsync(
  headBytes.buffer.slice(headBytes.byteOffset,headBytes.byteOffset+headBytes.byteLength),"");
let face;
scanned.scene.traverse(part=>{ if(part.isMesh) face=part.geometry.clone(); });

const positions=face.getAttribute("position"),coords=face.getAttribute("uv");
for(let i=0;i<positions.count;i++){
  const px=positions.getX(i), py=positions.getY(i), pz=positions.getZ(i);
  // Compress the cropped bust inside the collar. The upper face stays proportional.
  const neck=clamp((py+1.35)/.9), f=clamp((pz-.9)/.8);
  const x=(px+.09)*.094*lerp(.22,1,neck);
  const y=py<-.6 ? -.113+(py+.6)*.024 : py*.108-.048;
  const cheek=gaussian(Math.abs(x)-.103,y-.047,.035,.048);
  const socket=gaussian(Math.abs(x)-.068,y-.135,.040,.029);
  const bridge=gaussian(x,y-.095,.024,.068), tip=gaussian(x,y-.058,.024,.022);
  const z=pz*.096-.039+f*(.039*bridge+.024*tip-.02*socket-.024*cheek);
  const brow=gaussian(Math.abs(x)-.039,y-.172,.027,.017);
  const mouthCorner=gaussian(Math.abs(x)-.058,y+.021,.022,.024);
  positions.setXYZ(i,x,y-f*(.014*tip+.009*brow+.008*mouthCorner),z+.009*f*brow);
  coords.setY(i,1-coords.getY(i));
}
face.computeVertexNormals();
add(head,skin,face);
// Fit the new apertures to the eyelids of the scan. Sampling the face along
// its depth avoids floating the eyes in front of a curved, asymmetric face.
const faceMesh = new T.Mesh(face,skin), ray = new T.Raycaster();
function skinZ(x,y) {
  ray.set(new T.Vector3(x,y,.45),new T.Vector3(0,0,-1));
  const hit=ray.intersectObject(faceMesh,false)[0];
  if(!hit) throw new Error("Eye aperture falls outside the facial sculpt");
  return hit.point.z;
}
const upperLid=material("Kohl at the lid","#262224",.82);
const lowerLid=material("Lower lash line","#51484a",.64);
for(const s of [-1,1]){
  const cx=s*.063, cy=.137-s*.002;
  function aperture(u,t){
    const a=2*u-1, arch=Math.sin(Math.PI*u)**.83;
    const x=cx+.029*a;
    const y=cy+.0035*s*a+arch*lerp(-.008,.0095,t);
    return [x,y,skinZ(x,y)+.0007+arch*(.002+.004*Math.sin(Math.PI*t))];
  }
  const globe=sheet(40,10,aperture);
  const pos=globe.getAttribute("position"), uv=globe.getAttribute("uv");
  for(let i=0;i<pos.count;i++){
    uv.setXY(i,.5+(pos.getX(i)-cx)/.047,.5-(pos.getY(i)-cy)/.047);
  }
  add(head,eye,globe);
  for(const t of [0,1]){
    const pts=Array.from({length:11},(_,i)=>aperture(i/10,t));
    cord(head,t?upperLid:lowerLid,pts,pts.map((_,i)=>.0006+.0014*Math.sin(Math.PI*i/10)),22);
  }
}
// The coif frames the cheekbones. Its front opening is cut out of the mesh.
function wrap(mat,rows,cols=90) {
  add(head,mat,sheet(cols,54,(u,t)=>{
    const [y,w,d,z,gap,fold]=profile(rows,t), a=lerp(gap,tau-gap,u);
    const pleat=1+fold*(Math.sin(14*a+y*2)+.34*Math.sin(23*a-y*4));
    return [w*Math.sin(a)*pleat,y,z+d*Math.cos(a)*pleat];
  },3));
}
wrap(linen,[[-.202,.115,.107,.01,.01,.03],[-.142,.139,.126,.023,.03,.025],
  [-.105,.146,.146,.022,.37,.018],[-.07,.156,.158,.011,.76,.01],
  [.045,.168,.17,.002,.83,.008],[.16,.171,.175,-.004,.84,.006],
  [.225,.175,.176,-.007,.79,.006],[.248,.177,.179,-.008,.62,.005],
  [.26,.176,.177,-.008,0,.005],[.32,.151,.155,-.017,.003,.005],
  [.382,.021,.025,-.014,.002,.005]]);
// Cloth spans both shoulders and falls in a pointed bib over the sternum.
add(root,linen,sheet(112,36,(u,t)=>{
  const a=(u-.5)*tau, f=Math.max(0,Math.cos(a));
  const r=lerp(.294,.109,t), d=lerp(.229,.104,t);
  return [r*Math.sin(a),lerp(1.71-.205*f**3,1.931,t)+
    .006*Math.sin(8*a+14*t)*(1-t),d*Math.cos(a)+.024+.075*f*(1-t*t)];
},3));
// Single outer veil with two long lappets, a deep black lining and a folded hem.
const mantleRows=[[-.61,.342,.224,-.047,1.06,.068],[-.43,.329,.226,-.045,.98,.056],
  [-.25,.283,.209,-.043,.94,.047],[-.08,.222,.195,-.034,.89,.029],
  [.12,.202,.207,-.022,.88,.017],[.224,.202,.209,-.02,.81,.012],
  [.269,.197,.209,-.019,.57,.009],[.291,.191,.205,-.019,0,.009],
  [.34,.171,.177,-.021,0,.01],[.39,.129,.14,-.027,0,.01],
  [.417,.072,.088,-.034,0,.009],[.424,.003,.004,-.035,0,0]];
wrap(veil,mantleRows);
for(const s of [-1,1]){
  const points=mantleRows.slice(0,8).map(([y,w,d,z,gap,fold])=>{
    const a=s>0?gap:tau-gap;
    const r=1+fold*(Math.sin(14*a+y*2)+.34*Math.sin(23*a-y*4));
    return [w*Math.sin(a)*r,y,z+d*Math.cos(a)*r];
  });
  cord(head,seam,points,points.map(()=>.0026),34);
}

for(const {group,mat,parts} of batches.values()){
  const geometry=mergeGeometries(parts);
  if(mat===veil || mat===seam || mat===wool){
    const pos=geometry.getAttribute("position"), delta=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
      const hanging=group===head ? clamp((.16-y)/.78) : clamp((1.22-y)/1.2);
      const weight=hanging*hanging;
      delta.push(.027*weight*Math.cos(6*y+5*z),.004*weight*Math.sin(7*x),
        .022*weight*Math.sin(8*x+3*y));
    }
    const draft=new T.Float32BufferAttribute(delta,3);
    draft.name="Draft";
    geometry.morphAttributes.position=[draft];
    geometry.morphTargetsRelative=true;
  }
  const mesh=new T.Mesh(geometry,mat);
  mesh.name=mat.name; group.add(mesh);
}

// Paint UV-space maps against the exact same cross sections as the sculpt.
// Seeded multiscale noise keeps pores, bruising and broken capillaries stable.
function hash(i,j){
  let n=Math.imul(i,374761393)+Math.imul(j,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
}
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y);
  let u=x-i,v=y-j;
  u*=u*(3-2*u); v*=v*(3-2*v);
  return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v);
}
async function raster(size,paint){
  const pixels=Buffer.alloc(size*size*3);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const rgb=paint((i+.5)/size,(j+.5)/size);
    for(let k=0;k<3;k++)pixels[(j*size+i)*3+k]=Math.min(255,Math.max(0,Math.round(rgb[k])));
  }
  return sharp(pixels,{raw:{width:size,height:size,channels:3}}).jpeg({quality:88,chromaSubsampling:"4:4:4"}).toBuffer();
}
const size=1024;
const diffuse=await sharp(await readFile(new URL("Map-COL.jpg",source))).resize(size,size).removeAlpha().raw().toBuffer();
const blurred=await sharp(diffuse,{raw:{width:size,height:size,channels:3}}).blur(3).raw().toBuffer();
const complexion=await raster(size,(u,v)=>{
  const k=3*(Math.floor(u*size)+size*Math.floor(v*size));
  const luma=(data)=>.34*data[k]+.48*data[k+1]+.18*data[k+2];
  const raw=luma(diffuse), local=luma(blurred), ax=Math.abs(u-.5);
  const socket=gaussian(ax-.075,v-.292,.053,.048);
  const bruise=gaussian(ax-.076,v-.345,.055,.078);
  const cheek=gaussian(ax-.123,v-.414,.048,.069);
  const mouth=gaussian(u-.5,v-.469,.049,.019);
  const stainedLips=clamp((diffuse[k]-diffuse[k+1]-20)/45)*mouth;
  const pigment=noise(u*73,v*63)-.5;
  const breaks=noise(u*181+pigment*.9,v*28);
  const streak=clamp((breaks-.39)*1.8)*gaussian(ax-.079,v-.36,.054,.074);
  const vein=clamp(1-19*Math.abs(noise(u*66+noise(u*15,v*13)*2,v*64)-.48));
  // Preserve scanned skin detail beneath opaque makeup, especially at the
  // lips and brows. Desaturate facial hair around the covered lower jaw.
  const base=174+(local-147)*.48+(raw-local)*1.1+pigment*11;
  const shade=clamp(.99-.76*socket-.16*bruise-.12*cheek-.27*streak-
    .56*mouth-.25*stainedLips-.047*vein*(cheek+bruise));
  const fissures=clamp(1-18*Math.abs(noise(u*83+noise(u*9,v*24)*1.6,v*73)-.53));
  const paintWear=gaussian(ax-.055,v-.239,.062,.058)+gaussian(ax-.1,v-.36,.048,.08);
  const h=base*shade-9*fissures*(.25+bruise+cheek)-5*paintWear*vein;
  return [h+2.4*cheek,h-2.3-4*bruise,h-5+5*bruise];
});
const ocularMap=await raster(256,(u,v)=>{
  const x=u-.5, y=v-.5, r=Math.hypot(x,y), a=Math.atan2(y,x);
  const fibers=.5+.5*Math.sin(79*a+6*Math.sin(11*a)+42*r);
  const limb=clamp((.229-r)/.026), pupil=clamp((r-.091)/.012);
  const grain=noise(u*102,v*102);
  const sclera=65+14*grain-33*clamp(1.6*r);
  const ring=1-.32*Math.abs(r-.15)*9;
  const specular=gaussian(x+.065,y+.078,.021,.018);
  return [0,1,2].map(k=>{
    const pigment=[179,145,76][k]*ring+fibers*19+grain*7;
    return lerp(sclera*[1,.88,.82][k],lerp(11,pigment,pupil),limb)+177*specular;
  });
});
const skinNormal=await sharp(await readFile(new URL("Infinite-Level_02_Tangent_SmoothUV.jpg",source)))
  .resize(1024,1024).jpeg({quality:88}).toBuffer();
const weave=await raster(256,(u,v)=>{
  const warp=Math.sin(tau*40*u), weft=Math.sin(tau*40*v);
  const twist=Math.sin(tau*(20*u+20*v));
  const dye=.5+.5*Math.sin(tau*3*u)*Math.cos(tau*2*v);
  const l=222+8*warp+6*weft+5*twist+7*dye;
  return [l,l,l];
});
const clothNormal=await raster(256,(u,v)=>[
  128+16*Math.cos(tau*40*u)+6*Math.cos(tau*(20*u+20*v)),
  128+13*Math.cos(tau*40*v)+6*Math.cos(tau*(20*u+20*v)),253]);

// Pack the generated JPEGs directly into the GLB to keep loading atomic.
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}
};
const exported=Buffer.from(await new GLTFExporter().parseAsync(root,{binary:true}));
const jsonSize=exported.readUInt32LE(12);
const doc=JSON.parse(exported.toString("utf8",20,20+jsonSize));
const chunks=[exported.subarray(28+jsonSize)];
let byteLength=chunks[0].length;
doc.images=[]; doc.textures=[];
function embedJpeg(name,bytes){
  const pad=Buffer.alloc((4-bytes.length%4)%4);
  const bufferView=doc.bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:bytes.length})-1;
  chunks.push(bytes,pad); byteLength+=bytes.length+pad.length;
  const source=doc.images.push({name,bufferView,mimeType:"image/jpeg"})-1;
  return doc.textures.push({source})-1;
}
const skinMap=embedJpeg("Complexion",complexion);
const irisMap=embedJpeg("Iris and sclera",ocularMap);
const poreNormal=embedJpeg("Scanned pore and wrinkle normals",skinNormal);
const clothMap=embedJpeg("Woven cloth",weave);
const threadNormal=embedJpeg("Thread normals",clothNormal);
for(const m of doc.materials){
  if(m.name===eye.name) m.pbrMetallicRoughness.baseColorTexture={index:irisMap};
  if(m.name===skin.name){
    m.pbrMetallicRoughness.baseColorTexture={index:skinMap};
    m.normalTexture={index:poreNormal,scale:.68};
  }
  if([linen.name,wool.name,veil.name].includes(m.name)){
    m.pbrMetallicRoughness.baseColorTexture={index:clothMap};
    m.normalTexture={index:threadNormal,scale:.4};
  }
}
doc.asset.copyright="Head scan by Lee Perry-Smith / Infinite-Realities, CC BY 3.0. Adapted anatomy, complexion, eyes and costume. See CREDITS.md.";
doc.buffers[0].byteLength=byteLength;
const json=Buffer.from(JSON.stringify(doc));
const paddedJson=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const header=Buffer.alloc(20);
header.write("glTF"); header.writeUInt32LE(2,4);
header.writeUInt32LE(28+paddedJson.length+byteLength,8);
header.writeUInt32LE(paddedJson.length,12); header.write("JSON",16);
const bin=Buffer.alloc(8);
bin.writeUInt32LE(byteLength); bin.write("BIN",4);
await writeFile(new URL("../public/models/valak.glb",import.meta.url),
  Buffer.concat([header,paddedJson,bin,...chunks]));
