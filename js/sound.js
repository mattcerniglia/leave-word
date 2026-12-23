// Surf, made from noise. Off until asked for.
let ctx, out, low, on = false;
export const playing = () => on;
export function toggle() {
  on = !on;
  if (on && !ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 6, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = (b + .03 * (Math.random() * 2 - 1)) / 1.03; d[i] = b * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 900;
    const swell = ctx.createGain(); swell.gain.value = .5;
    for (const [f, g] of [[.11, .28], [.073, .18]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f; a.gain.value = g; o.connect(a).connect(swell.gain); o.start(); }
    out = ctx.createGain(); out.gain.value = 0;
    src.connect(low).connect(swell).connect(out).connect(ctx.destination); src.start();
  }
  if (ctx) { ctx.resume(); out.gain.setTargetAtTime(on ? .35 : 0, ctx.currentTime, .6); }
  return on;
}
// As the water closes over, the top of the sound goes first.
export function depth(v) { if (low) low.frequency.setTargetAtTime(1100 - v * 850, ctx.currentTime, 1.2); }
