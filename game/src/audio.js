// Synthesised sound: no audio files, just WebAudio oscillators and noise.
// Everything is created lazily on the first user gesture, as browsers require.
export function makeAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let waveTimer = 0;

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, { type = "sine", gain = 0.18, slideTo = null, delay = 0 } = {}) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, { gain = 0.15, from = 1200, to = 300, delay = 0 } = {}) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t0);
  }

  return {
    unlock: ensure,
    get muted() { return muted; },
    toggle() { muted = !muted; return muted; },
    cast() { noise(0.45, { gain: 0.12, from: 500, to: 2400 }); },
    splash(big = false) { noise(big ? 0.5 : 0.28, { gain: big ? 0.3 : 0.16, from: 900, to: 220 }); tone(big ? 180 : 260, 0.18, { slideTo: 90, gain: 0.1 }); },
    nibble() { tone(660, 0.07, { type: "triangle", gain: 0.07 }); },
    bite() { tone(1180, 0.16, { type: "triangle", gain: 0.22 }); tone(1560, 0.22, { type: "triangle", gain: 0.2, delay: 0.09 }); this.splash(true); },
    hook() { tone(420, 0.14, { slideTo: 840, type: "triangle", gain: 0.2 }); },
    reelClick() { tone(1900, 0.03, { type: "square", gain: 0.035 }); },
    surge() { tone(140, 0.35, { slideTo: 70, type: "sawtooth", gain: 0.08 }); },
    snap() { noise(0.2, { gain: 0.25, from: 3000, to: 500 }); tone(900, 0.25, { slideTo: 120, gain: 0.14 }); },
    escape() { tone(520, 0.4, { slideTo: 180, type: "triangle", gain: 0.14 }); },
    coin() { tone(1320, 0.09, { type: "square", gain: 0.07 }); tone(1760, 0.16, { type: "square", gain: 0.07, delay: 0.07 }); },
    catchFanfare(rare = false) {
      const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.32, { type: "triangle", gain: 0.18, delay: i * 0.11 }));
      this.splash(true);
    },
    buy() { this.coin(); tone(880, 0.2, { type: "triangle", gain: 0.14, delay: 0.12 }); },
    denied() { tone(220, 0.18, { type: "square", gain: 0.08 }); },
    // Gentle wave wash, called from the frame loop; self-throttles.
    waves(dt) {
      if (muted || !ctx) return;
      waveTimer -= dt;
      if (waveTimer <= 0) { waveTimer = 3.4 + Math.random() * 2.2; noise(2.6, { gain: 0.028, from: 420, to: 180 }); }
    },
  };
}
