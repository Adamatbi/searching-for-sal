export function soundscape() {
  let ac,
    master,
    bed,
    playing = false;
  function tone(hz, delay, duration, volume = 0.075, type = 'sine') {
    if (!playing) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      start = ac.currentTime + delay;
    o.type = type;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(volume, start + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    o.connect(g).connect(master);
    o.start(start);
    o.stop(start + duration);
  }
  const layers = [];
  let lastMix = -1,
    level = 0;
  // A single low-rate PCM loop for each source. Varying the transport
  // changes event spacing, pitch, and the length of each decay together.
  function loop(x, z, distance, seconds, paint) {
    const hz = 22050,
      buffer = ac.createBuffer(1, hz * seconds, hz),
      data = buffer.getChannelData(0);
    const note = (start, f, length, decay, volume, slide = 0, rough = 0) => {
      for (let i = 0; i < length * hz; i++) {
        const t = i / hz;
        data[(Math.round(start * hz) + i) % data.length] +=
          volume *
          Math.min(1, t * 250) *
          Math.exp(-t * decay) *
          (Math.sin(6.283185 * t * (f + t * slide)) + rough * (Math.random() - 0.5));
      }
    };
    paint(note);
    const src = ac.createBufferSource(),
      amp = ac.createGain(),
      pan = ac.createStereoPanner();
    src.buffer = buffer;
    src.loop = true;
    amp.gain.value = 0;
    src.connect(amp).connect(pan).connect(master);
    src.start();
    layers.push({ src, amp, pan, x, z, distance });
  }
  function init() {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
    bed = ac.createGain();
    bed.connect(master);
    const buffer = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (const [hz, level, period] of [
      [112, 0.45, 14],
      [430, 0.065, 7],
      [1620, 0.022, 11],
    ]) {
      const src = ac.createBufferSource(),
        filter = ac.createBiquadFilter(),
        amp = ac.createGain();
      src.buffer = buffer;
      src.loop = true;
      filter.type = 'lowpass';
      filter.frequency.value = hz;
      amp.gain.value = level;
      const lfo = ac.createOscillator(),
        depth = ac.createGain();
      lfo.frequency.value = 1 / period;
      depth.gain.value = level * 0.6;
      lfo.connect(depth).connect(amp.gain);
      lfo.start();
      layers.push({ src, lfo, period });
      src.connect(filter).connect(amp).connect(bed);
      src.start();
    }
    loop(6, -14, 34, 19, (note) => {
      for (const f of [391, 493]) for (const start of [2.1, 2.32, 14]) note(start, f, 0.32, 11, 0.033);
      for (let k = 0; k < 8; k++) note(8 + k * 0.087, 2600 + 350 * Math.cos(k * 2), 0.094, 19, 0.025, 4200);
    });
    loop(21.4, 2 - 20, 6, 8, (note) => {
      for (let k = 0; k < 16; k++) {
        note(0.5 * k, k % 2 ? 1860 : 1055, 0.056, 122, 0.22, 0, 2);
        note(0.5 * k + 0.053, 821, 0.048, 99, 0.09, 0, 1);
      }
      [660, 990, 1690, 3981].forEach((hz, i) => note(6, hz, 2.48, 2, 0.032 / (i + 1)));
    });
    loop(21.16, -1.4, 4, 6, (note) => {
      for (let i = 0; i < 110; i++)
        note(
          Math.random() * 6,
          112 + Math.random() * 330,
          0.127,
          29 + Math.random() * 95,
          0.02 + Math.random() * 0.052,
          0,
          3,
        );
    });
    loop(19, -8, 8, 16, (note) => {
      [110, 130.81, 146.83, 98, 123.47, 87.31, 92.5, 103.83].forEach((f, i) => {
        note(i * 2, f, 1.38, 3, 0.144);
        note(i * 2 + 1.26, f * 1.5, 0.61, 5, 0.079);
        for (const q of [2, 2.38, 3, 3.56]) {
          note(i * 2 + 0.416, f * q, 1.21, 3, 0.034);
          note(i * 2 + 0.416, f * q * 2.005, 0.56, 7, 0.01);
        }
      });
    });
  }
  return {
    toggle() {
      if (!ac) init();
      playing = !playing;
      if (playing) ac.resume();
      else ac.suspend();
      return playing;
    },
    pause(paused) {
      if (playing) paused ? ac.suspend() : ac.resume();
    },
    depth(n) {
      level = n;
      lastMix = -1;
    },
    listen(p, feet, rate, yaw) {
      if (!playing || ac.currentTime - lastMix < 0.045) return;
      const t = (lastMix = ac.currentTime);
      const room = Math.max(0, -4 - p.x, p.x - 15.35);
      bed.gain.setTargetAtTime([1, 0.88, 0.68, 0.46][level] / (1 + room * 0.53), t, 0.22);
      for (const { src, lfo, period, x, z, distance, amp, pan } of layers) {
        src.playbackRate.setTargetAtTime(rate, t, 0.11);
        if (lfo) {
          lfo.frequency.setTargetAtTime(rate / period, t, 0.12);
          continue;
        }
        const dx = x - p.x,
          dz = z - p.z,
          d = Math.hypot(dx, dz, feet * 2);
        const gain = 1 / (1 + (d / distance) ** 3);
        amp.gain.setTargetAtTime(gain * (x < 10 ? 1 / (1 + room) : 1), t, 0.16);
        pan.pan.setTargetAtTime((Math.cos(yaw) * dx - Math.sin(yaw) * dz) / (d + 1), t, 0.07);
      }
    },
    travel(up) {
      tone(up ? 490 : 330, 0, 0.33);
      tone(up ? 330 : 490, 0.085, 0.4);
    },
    win() {
      [329, 415, 493, 659, 830].forEach((n, i) => tone(n, i * 0.12, 0.74, 0.12, 'triangle'));
    },
  };
}
