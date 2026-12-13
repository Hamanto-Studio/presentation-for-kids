// Applause + cheer made with the Web Audio API, so no sound file is needed.
window.Applause = (function () {
  let ctx;

  function noiseBuffer(seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function clap(t, noise, out) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 1600;
    bp.Q.value = 0.8 + Math.random();
    const g = ctx.createGain();
    const peak = 0.25 + Math.random() * 0.35;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06 + Math.random() * 0.05);
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 2 - 1;
    src.connect(bp).connect(g).connect(pan).connect(out);
    src.start(t, Math.random() * 0.5, 0.15);
  }

  function play() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    const duration = 4.5;
    const noise = noiseBuffer(1);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.9, now + 0.4);
    master.gain.setValueAtTime(0.9, now + duration - 1.6);
    master.gain.linearRampToValueAtTime(0, now + duration);
    master.connect(ctx.destination);

    // ~14 "people" clapping at their own pace
    for (let p = 0; p < 14; p++) {
      const rate = 0.16 + Math.random() * 0.12;
      let t = now + Math.random() * 0.3;
      while (t < now + duration) {
        clap(t, noise, master);
        t += rate * (0.85 + Math.random() * 0.3);
      }
    }

    // A soft crowd "yay" bed underneath
    const crowd = ctx.createBufferSource();
    crowd.buffer = noiseBuffer(duration);
    const lp = ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.value = 600;
    lp.Q.value = 0.5;
    const cg = ctx.createGain();
    cg.gain.value = 0.06;
    crowd.connect(lp).connect(cg).connect(master);
    crowd.start(now);
  }

  return { play };
})();
