// Filtered air noise only. Created synchronously by the settings checkbox.
export function wind() {
  const context = new AudioContext();
  const noise = context.createBuffer(
    1,
    context.sampleRate * 5,
    context.sampleRate,
  );
  const data = noise.getChannelData(0);
  for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 360;
  const pan = context.createStereoPanner(),
    volume = context.createGain();
  volume.gain.value = 0;
  source
    .connect(filter)
    .connect(pan)
    .connect(volume)
    .connect(context.destination);
  source.start();
  void context.resume();
  return {
    update(x: number, z: number, yaw: number, t: number) {
      const dx = 4.5 - x,
        dz = 8 - z,
        dist = Math.hypot(dx, dz);
      pan.pan.setTargetAtTime(
        (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, dist),
        context.currentTime,
        0.2,
      );
      filter.frequency.setTargetAtTime(
        320 + 92 * Math.sin(t * 0.4) + 51 * Math.sin(t * 0.77),
        context.currentTime,
        0.28,
      );
      volume.gain.setTargetAtTime(
        0.073 / (1 + 0.11 * dist),
        context.currentTime,
        0.38,
      );
    },
    mute() {
      volume.gain.setTargetAtTime(0, context.currentTime, 0.08);
    },
    dispose() {
      source.stop();
      void context.close();
    },
  };
}
