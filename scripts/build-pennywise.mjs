import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFile } from "node:fs/promises";

// Bake costume folds and makeup into two articulated mesh groups.
const scene = new T.Scene(), head = new T.Group();
head.name = "Head";
head.position.y = 1.99;
scene.add(head);
const batches = new Map();
const sphere = new T.SphereGeometry(1, 18, 12);
function add(parent, geometry, color, position, scale, roll = 0) {
  const key = parent.uuid + color;
  if (!batches.has(key)) batches.set(key, { parent, color, parts: [] });
  const transform = new T.Object3D();
  transform.position.fromArray(position);
  transform.scale.fromArray(scale);
  transform.rotation.z = roll;
  transform.updateMatrix();
  batches.get(key).parts.push(geometry.clone().applyMatrix4(transform.matrix));
}
const suit = "#aaa59a", silk = "#dbd3c2", red = "#842128", skin = "#e4dccc";
function oval(parent,color,x,y,z,w,h,d,r=0) {
  add(parent,sphere,color,[x,y,z],[w,h,d],r);
}
// Rings describe a tailor's cross sections, from hem to shoulder. Interpolate
// between sections so pleats and bias wrinkles travel across the garment.
function surface(rows, segments, steps, sample) {
  const positions = [], indices = [], uv = [];
  for (let j=0; j<=(rows.length-1)*steps; j++) {
    const row=Math.min(rows.length-2,Math.floor(j/steps)), t=j/steps-row;
    const section=rows[row].map((v,k)=>T.MathUtils.lerp(v,rows[row+1][k],t));
    for (let i=0;i<segments;i++) {
      const a=i/segments*Math.PI*2;
      positions.push(...sample(section,a));
      uv.push(i/segments,j/((rows.length-1)*steps));
      if (!j) continue;
      const p=(j-1)*segments+i, q=(j-1)*segments+(i+1)%segments;
      indices.push(p,p+segments,q,q,p+segments,q+segments);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function garment(color, rows, folds, depth, side=1) {
  const geo=surface(rows,64,3,([y,x,z,w,d],a)=>{
    const pleat=Math.cos(folds*a+3.9*y+1.1*Math.sin(a*3+y*5));
    const wrinkle=Math.sin(27*y+4*Math.sin(a+3*y));
    const fullness=.64+.24*Math.sin(a*2+y*6);
    const drape=1+depth*(fullness*pleat+.46*wrinkle);
    return [side*x+w*Math.cos(a)*drape,y+.007*wrinkle,z+d*Math.sin(a)*drape];
  });
  add(scene,geo,color,[0,0,0],[1,1,1]);
}
function line(parent,color,points,radius) {
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  add(parent,new T.TubeGeometry(curve,16,radius,6,false),color,[0,0,0],[1,1,1]);
}
// Long fitted doublet, flared basque and a narrow, raised front placket.
garment("#918779",[[.88,0,0,.332,.195],[.98,0,0,.314,.185],[1.12,0,0,.245,.157],
  [1.24,0,-.01,.212,.151],[1.44,0,-.006,.249,.168],[1.59,0,0,.30,.181],
  [1.70,0,-.013,.305,.148],[1.77,0,-.017,.221,.122],[1.83,0,0,.118,.099]],14,.052);
for (const s of [-1,1]) {
  line(scene,"#584e45",[[s*.022,.91,.193],[s*.021,1.12,.163],[s*.02,1.25,.143],
    [s*.023,1.49,.177],[s*.021,1.7,.144]],.005);
  // A leg hangs under each coat tail. The left knee carries more weight.
  const knee=s<0?.04:-.015;
  garment(suit,[[.245,.156,.005,.072,.086],[.32,.158,.012,.079,.085],
    [.43,.153,knee,.084,.09],[.51,.15,knee,.105,.126],[.57,.15,knee,.128,.13],
    [.77,.145,0,.133,.14],[.94,.129,-.012,.14,.152],[1.05,.121,-.012,.119,.13]],11,.084,s);
  garment("#51473e",[[.028,.16,.104,.098,.202],[.058,.16,.104,.108,.212],
    [.105,.16,.084,.103,.19],[.15,.16,.025,.084,.115],[.23,.16,0,.075,.082],
    [.35,.16,0,.082,.087]],7,.025,s);
  garment("#332d29",[[.012,.16,.102,.095,.201],[.017,.16,.102,.107,.211],
    [.044,.16,.102,.108,.213],[.05,.16,.102,.103,.208]],4,.009,s);
  const wrist=s<0?.432:.403, lift=s<0?0:.047;
  garment("#aa9f8e",[[.92+lift,wrist,.083,.049,.057],[1.03+lift,wrist,.064,.066,.072],
    [1.17,.423,.021,.079,.09],[1.31,.401,-.005,.087,.092],
    [1.37,.387,-.015,.073,.079],[1.51,.369,-.016,.099,.103],
    [1.61,.338,-.017,.125,.129],[1.69,.306,-.015,.127,.125],
    [1.75,.284,-.013,.094,.095],[1.77,.266,-.012,.048,.054]],12,.10,s);
  garment("#d4c8b5",[[.92+lift,wrist,.08,.064,.069],[.947+lift,wrist,.078,.071,.077],
    [.972+lift,wrist,.073,.055,.062],[.99+lift,wrist,.071,.063,.071]],13,.09,s);
  oval(scene,skin,s*wrist,.87+lift,.082,.046,.076,.033,s*.12);
  for(let i=0;i<4;i++){
    const x=s*(wrist+(i-1.5)*.019), length=.059+.014*Math.sin(i);
    line(scene,skin,[[x,.842+lift,.085],[x+s*.003,.814+lift,.093],
      [x-s*.004,.842+lift-length,.107],[x-s*.01,.837+lift-length,.119]],.0105);
  }
  line(scene,skin,[[s*(wrist-.031),.887+lift,.089],[s*(wrist-.055),.852+lift,.107],
    [s*(wrist-.057),.83+lift,.122]],.014);
}
for(const [y,z] of [[1.10,.166],[1.36,.158],[1.61,.178]]) {
  oval(scene,red,0,y,z,.035,.041,.027);
}
// Each ruff is a continuous corrugated ribbon, tightly gathered at the neck.
for(let layer=0;layer<3;layer++){
  const radius=.321-layer*.041;
  const geo=surface([[0],[.33],[.7],[1]],144,2,([t],a)=>{
    const r=.087+t*(radius-.087);
    return [r*Math.cos(a),1.862+layer*.034-t*.094+
      t*.025*Math.sin(24*a+layer*.84),r*.83*Math.sin(a)];
  });
  add(scene,geo,layer===1?"#ada391":silk,[0,0,0],[1,1,1]);
}
garment(skin,[[1.84,0,0,.084,.083],[1.99,0,0,.09,.084]],3,.01);

// One continuous cranium, cheek, jaw and chin with modeled facial planes.
const skull=[[-.067,.011,.016,.052],[-.052,.061,.066,.041],[-.017,.099,.103,.021],
  [.035,.135,.128,.009],[.091,.151,.14,.003],[.15,.167,.154,0],
  [.215,.17,.161,-.006],[.28,.174,.167,-.011],[.344,.167,.159,-.018],
  [.397,.144,.139,-.021],[.437,.104,.11,-.019],[.459,.053,.055,-.017],[.467,.001,.002,-.017]];
function relief(x,y){
  const g=(cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2));
  const pair=(cx,cy,w,h)=>g(cx,cy,w,h)+g(-cx,cy,w,h);
  return -.032*pair(.077,.189,.049,.025)+.025*pair(.074,.222,.059,.019)
    +.029*pair(.106,.132,.045,.029)-.016*pair(.112,.078,.038,.028)
    +.049*g(0,.165,.024,.074)+.056*g(0,.123,.036,.022)
    +.017*g(0,.054,.065,.022)+.022*g(0,-.004,.062,.024);
}
function front(x,y){
  const i=skull.findIndex(row=>row[0]>=y);
  const low=skull[Math.max(0,i-1)], high=skull[Math.max(0,i)];
  const t=(y-low[0])/(high[0]-low[0]||1);
  const [w,d,z]=low.slice(1).map((v,k)=>T.MathUtils.lerp(v,high[k+1],t));
  const facing=Math.sqrt(Math.max(0,1-(x/w)**2));
  return z+d*facing+relief(x,y)*facing;
}
const face=surface(skull,112,5,([y,w,d,z],a)=>{
  const x=w*Math.cos(a), f=Math.sin(a);
  return [x,y,z+d*f+relief(x,y)*Math.max(0,f)];
});
add(head,face,skin,[0,0,0],[1,1,1]);
function paint(color,coords,r){
  line(head,color,coords.map(([x,y])=>[x,y,front(x,y)+.001]),r);
}
for(const s of [-1,1]){
  const x=s*.075,y=.187,z=front(x,y);
  oval(head,"#55463d",x,y,z,.033,.013,.013,s*.11);
  oval(head,"#a89151",x,y,z+.012,.010,.009,.004);
  oval(head,"#281e15",x,y,z+.015,.004,.007,.002);
  for(const [color,points,width] of [
    ["#513c31",[[.037,.222],[.067,.233],[.099,.248],[.119,.252]],.004],
    [red,[[.059,.046],[.091,.066],[.111,.098],[.101,.14],[.079,.174]],.005],
    [red,[[.078,.202],[.092,.237],[.101,.271],[.106,.296]],.004]
  ]) paint(color,points.map(([u,v])=>[s*u,v]),width);
}
oval(head,"#802c2d",0,.123,front(0,.123),.026,.014,.011);
paint(red,[[-.073,.050],[-.043,.041],[0,.039],[.044,.042],[.074,.052]],.008);
paint("#3f2927",[[-.061,.049],[0,.042],[.062,.05]],.003);
// Tapered locks follow the scalp toward a swept-back tip.
for(let i=0;i<128;i++){
  const a=.84*Math.PI+(i%32)/31*1.32*Math.PI;
  const tier=Math.floor(i/32)/3;
  // Leave the forehead bare. Sweep temple locks out behind the ears.
  const angle=a;
  const x=Math.cos(angle), z=Math.sin(angle);
  if(z>.42) continue;
  const jitter=.5+.5*Math.sin(i*27.11), y=.16+.16*tier+.027*jitter;
  const lock=surface([[0],[.22],[.54],[.78],[1]],9,1,([t],theta)=>{
    const radius=(.014+.012*jitter)*(1-t*.98);
    return [x*(.15+.089*t)+radius*Math.cos(theta),y+t*(.082+.05*jitter),
      z*.145-.012-.07*t+radius*Math.sin(theta)];
  });
  add(head,lock,["#883618","#a24720","#67301c"][i%3],[0,0,0],[1,1,1]);
}
for(const {parent,color,parts} of batches.values()){
  const geometry=mergeGeometries(parts);
  const positions=geometry.getAttribute("position");
  const colors=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i), y=positions.getY(i), z=positions.getZ(i);
    const mottling=Math.sin(x*53+y*25+Math.sin(z*41))*Math.sin(y*61-z*37);
    const hem=parent===scene ? Math.max(0,1-y/.72) : 0;
    const tone=.95+.04*mottling-.18*hem;
    colors.push(tone,tone-.018*hem,tone-.036*hem);
  }
  geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  parent.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,vertexColors:true,roughness:.94,side:T.DoubleSide})));
}
globalThis.FileReader = class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.();}
};
await writeFile(new URL("../public/models/pennywise.glb",import.meta.url),Buffer.from(await new GLTFExporter().parseAsync(scene,{binary:true})));

