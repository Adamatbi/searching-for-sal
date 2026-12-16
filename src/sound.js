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
  function init() {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.55;
    master.connect(ac.destination);
    bed = ac.createGain();
    bed.connect(master);
    const buffer = ac.createBuffer(1, ac.sampleRate * 8, ac.sampleRate);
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
      src.connect(filter).connect(amp).connect(bed);
      src.start();
    }
    setInterval(() => {
      if (Math.random() > 0.58) return;
      for (const hz of [391, 493]) tone(hz, 0, 0.52, 0.014 * bed.gain.value, 'triangle');
    }, 7200);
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
    depth(level) {
      if (ac) bed.gain.setTargetAtTime([1, 0.65, 0.24][level], ac.currentTime, 0.3);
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
