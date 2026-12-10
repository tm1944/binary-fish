let context: AudioContext | undefined;

export async function clickSound(kind: 'flip' | 'switch' = 'flip') {
  if (!window.AudioContext) return;
  const ctx = context ??= new AudioContext();
  if (ctx.state === 'suspended') await ctx.resume();
  const toggle = kind === 'switch';
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (toggle ? .215 : .045)), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let noise = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / ctx.sampleRate;
    noise = noise * .68 + (Math.random() - .5) * .32;
    if (toggle) {
      // Two damped impacts mimic the press and release of a mechanical switch.
      const release = t >= .16;
      const time = release ? t - .16 : t;
      const resonance = Math.sin(time * (release ? 3600 : 5100)) * Math.exp(-time * 210);
      samples[i] = (release ? .065 : .11) * (resonance + noise * 2.4 * Math.exp(-time * 135));
    } else {
      const rebound = t < .012 ? 0 : .38 * Math.exp(-240 * (t - .012));
      samples[i] = noise * (.75 * Math.exp(-360 * t) + rebound);
    }
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}
