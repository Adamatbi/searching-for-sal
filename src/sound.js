import { capsuleZ, below } from './conduit.js';
import { trio } from './trio.js';
import { trainTime, timeOfDay } from './time.js';
import { strikers, bench, changes, quarters } from './brass/strikes.js';

// All field recordings are included in the page. See docs/field-recordings.md.
// Separate the acoustic spaces so the listener can hear through an open
// shop door, or through the masonry above the tracks, without a music switch.
export function soundscape() {
  let responseBytes = 0;
  let ac,
    master,
    verb,
    playing = false,
    paused = false;
  let lastMix = -1,
    level = 0,
    now = 0,
    rate = 1,
    streetTime = 0,
    previous = null;
  // The wind on the line across the street (see wind() below).
  let gale = null;
  const samples = {},
    voices = new Set(),
    beds = [],
    due = new Map();
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
  const ease = (p, value, time = 0.17) => p.setTargetAtTime(value, now, time);

  function init() {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.73;
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -9;
    limit.knee.value = 8;
    limit.ratio.value = 5;
    master.connect(limit).connect(ac.destination);
    // A short stereo room response. No noise source plays on its own.
    const response = ac.createBuffer(2, Math.ceil(ac.sampleRate * 1.29), ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = response.getChannelData(c);
      for (let j = 0; j < data.length; j++) {
        const t = j / ac.sampleRate;
        data[j] = t < 0.014 ? 0 : rand(-1, 1) * Math.exp(-5.42 * t);
      }
    }
    responseBytes = response.length * response.numberOfChannels * 4;
    const room = ac.createConvolver(),
      warm = ac.createBiquadFilter();
    room.buffer = response;
    warm.frequency.value = 3720;
    verb = ac.createGain();
    verb.gain.value = 0.036;
    verb.connect(warm).connect(room).connect(master);
    for (const [key, str] of Object.entries(window.field || {})) {
      const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer)
        .then((sound) => (samples[key] = sound))
        .catch(() => {});
    }
    addBeds();
    // Keep the first input frame responsive while assembling the trio.
    const render = () => (samples.trio = trio(ac));
    if (window.requestIdleCallback) requestIdleCallback(render, { timeout: 2100 });
    else setTimeout(render, 521);
    samples.tick = impact(0.077, 1480, 74, 0.22);
    samples.tock = impact(0.098, 1097, 88, 0.36);
    samples.landing = impact(0.122, 104, 38, 0.26);
    samples.catch = impact(0.266, 187, 21, 0.76);
    samples.snap = impact(0.034, 2650, 190, 0.5);
    samples.latch = impact(0.095, 610, 56, 0.6);
    samples.wood = impact(0.21, 142, 27, 0.5);
    samples.runners = rush(0.34, 0.5);
    samples.leaf = rush(0.16, 0.2);
  }
  // A breath of noise that swells and dies away: runners, paper, cloth.
  function rush(length, peak) {
    const sample = ac.createBuffer(1, Math.round(length * 22050), 22050);
    const d = sample.getChannelData(0);
    let low = 0;
    for (let j = 0; j < d.length; j++) {
      const u = j / d.length;
      low += 0.16 * (rand(-1, 1) - low);
      d[j] = 0.5 * low * Math.sin(Math.PI * Math.min(1, u / peak, (1 - u) / (1 - peak)) * 0.5) ** 2;
    }
    return sample;
  }
  // A short dry sample straight to the room, for something under the hand.
  function knock(key, volume, rate = 1, delay = 0) {
    if (!playing || !samples[key]) return;
    const sound = ac.createBufferSource(),
      weight = ac.createGain();
    sound.buffer = samples[key];
    sound.playbackRate.value = rate * rand(0.96, 1.04);
    weight.gain.value = volume;
    sound.connect(weight).connect(master);
    weight.connect(verb);
    sound.start(ac.currentTime + delay);
    sound.onended = () => {
      sound.disconnect();
      weight.disconnect();
    };
  }
  // A dry hinge: a narrow band that climbs as the leaf swings.
  function creak(length, from, to, volume, delay = 0) {
    if (!playing) return;
    const o = ac.createOscillator(),
      band = ac.createBiquadFilter(),
      g = ac.createGain();
    const at = ac.currentTime + delay;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(from, at);
    o.frequency.linearRampToValueAtTime(to, at + length);
    band.type = 'bandpass';
    band.frequency.value = 1150;
    band.Q.value = 5;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + length * 0.3);
    g.gain.linearRampToValueAtTime(0, at + length);
    o.connect(band).connect(g).connect(master);
    g.connect(verb);
    o.start(at);
    o.stop(at + length);
    o.onended = () => {
      for (const v of [o, band, g]) v.disconnect();
    };
  }
  function impact(length, hz, decay, noise) {
    const sample = ac.createBuffer(1, Math.round(length * 22050), 22050);
    const d = sample.getChannelData(0);
    for (let j = 0; j < d.length; j++) {
      const t = j / 22050,
        a = 6.283185 * t * hz;
      d[j] =
        Math.min(1, 2351 * t) *
        Math.exp(-decay * t) *
        (0.174 * Math.sin(a) + 0.073 * Math.sin(1.7 * a) + noise * rand(-1, 1));
    }
    return sample;
  }
  function chime(freq, offset, length, volume, type = 'sine', pan = 0) {
    if (!playing) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      side = ac.createStereoPanner();
    const start = ac.currentTime + offset;
    side.pan.value = pan;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(volume, start + 0.017);
    g.gain.exponentialRampToValueAtTime(0.00001, start + length);
    o.connect(g).connect(side).connect(master);
    side.connect(verb);
    o.start(start);
    o.stop(start + length);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
      side.disconnect();
    };
  }
  function ring(root, delay, vol, pan = 0, scale = 1) {
    for (const [partial, loud, decay] of [
      [1, 1, 2.45],
      [2.01, 0.29, 1.5],
      [3.081, 0.19, 0.79],
      [5.74, 0.05, 0.39],
    ])
      chime(root * partial * scale, delay / scale, decay / scale, loud * vol, 'sine', pan);
  }
  // A voice is a source in metres or an ambient bed with no position.
  // One-shots keep moving through the field after the listener turns.
  function start(key, space, volume, point = null, range = 1, pitch = 1, loop = false, offset = 0) {
    const clip = samples[key];
    if (!playing || !clip) return;
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      amp = ac.createGain(),
      pan = ac.createStereoPanner();
    src.buffer = clip;
    src.loop = loop;
    filter.Q.value = -0.4;
    filter.frequency.value = 2800;
    amp.gain.value = 0;
    src.connect(filter).connect(amp).connect(pan).connect(master);
    pan.connect(verb);
    const voice = { key, space, src, volume, point, range, pitch, filter, amp, pan };
    voices.add(voice);
    src.playbackRate.value = rate * pitch;
    src.start(0, offset % clip.duration);
    src.onended = () => {
      voices.delete(voice);
      for (const v of [src, filter, amp, pan]) v.disconnect();
    };
    return voice;
  }
  function addBeds() {
    beds.push(
      ['avenue', 'road', 0.395, null, 1, 0.964, true, rand(0, 7)],
      ['motors', 'road', 0.287, null, 1, 0.876, true, rand(0, 6)],
      ['footsteps', 'cafe', 0.223, [-7.84, 1.4, -8.79], 4.21, 0.91, true],
      ['footsteps', 'telly', 0.178, [17.176, 11.356, 11.337], 2.35, 1.074, true, 3.6],
      ['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true],
      ['trio', 'radio', 0.25, [-6.578, 14.121, -16.743], 2.821, 0.993, true, 18.67],
      ['trio', 'club', 0.379, [19.72, 1.16, -10.28], 5.74, 1, true],
      ['motors', 'duct', 0.252, null, 1, 0.46, true, 3.47],
    );
  }
  // ---- Brass & Bell (51 Hudson): the striking clocks, the music box, the
  // time signal. Each clock strikes the quarters by its own hands.
  function brassQuarters(p, t) {
    if (p.x < 11 || p.z > -10 || p.y > 4) return;
    for (const c of strikers) {
      const was = Math.floor((timeOfDay + t + c.err) / 900),
        now = Math.floor((timeOfDay + streetTime + c.err) / 900);
      if (was === now) continue;
      const [x, y, z] = c.at,
        vol = (0.05 * c.loud) / (1 + (Math.hypot(p.x - x, p.z - z, p.y - y) / 3.4) ** 3);
      if (vol < 0.0004) continue;
      const q = ((now % 4) + 4) % 4;
      let at = 0;
      if (c.ting) {
        // Ting-tang: one pair a quarter, then the hours on the low note.
        for (let k = 0; k < (q || 4); k++, at += 0.95) {
          ring(c.ting[0], at, vol, 0.1, rate);
          ring(c.ting[1], at + 0.42, vol, 0.1, rate);
        }
      } else
        for (const n of quarters[q]) {
          for (const [i, f] of changes[n].entries()) ring(f * 2 * c.scale, at + i * 0.62, vol, 0.12, rate);
          at += 3.1;
        }
      if (q === 0) {
        const hour = Math.floor((timeOfDay + streetTime + c.err) / 3600) % 12 || 12;
        for (let k = 0; k < hour; k++) {
          ring(c.hour, at + 0.8 + k * 1.9, vol * 1.4, 0.1, rate);
          chime(c.hour * 0.5, at + 0.8 + k * 1.9, 3.2, vol * 0.5, 'sine', 0.1);
        }
      }
    }
    if (bench.signal && Math.floor(t) !== Math.floor(streetTime)) {
      // The shortwave on the shelf: a tick each second, none at 29 and 59,
      // and a long tone at the top of the minute, as the standard stations send.
      const s = Math.floor(timeOfDay + streetTime) % 60;
      if (s === 0) chime(1000, 0, 0.8, 0.02, 'sine', 0.3);
      else if (s !== 29 && s !== 59) chime(1000, 0, 0.005, 0.03, 'sine', 0.3);
      if (s === 0 || s % 10 === 0) chime(500, 0.03, 0.04, 0.005, 'triangle', 0.3);
    }
  }
  function occasional(key, early, late, first, fn) {
    if (!due.has(key)) due.set(key, streetTime + first);
    if (streetTime < due.get(key)) return;
    due.set(key, streetTime + rand(early, late));
    fn();
  }
  function events(p, pipe, vault, yaw) {
    occasional('car', 26, 44, 1.7, () => start('traffic', 'road', 0.41, null, 1, rand(0.927, 1.078)));
    occasional('turn', 16, 37, 18, () =>
      start('turn', 'road', 0.63, [6, 1, Math.random() < 0.5 ? 20.78 : -26], 17, rand(0.89, 1.1)),
    );
    occasional('milk', 26, 57, 6.5, () =>
      start('wand', 'cafe', 0.174, [-7, 1.1, -5.37], 3.71, rand(0.937, 1.05)),
    );
    occasional('cup', 10, 27, 2.27, () =>
      start('cup', 'cafe', 0.222, [-7.3, 1, -7.1], 4.82, rand(0.91, 1.14)),
    );
    occasional('oven', 9.2, 14.1, 5.99, () =>
      start('oven', 'pizza', 0.2, [21.31, 1.7, -1.38], 2.5, rand(0.66, 1.02)),
    );
    occasional('dove', 9, 26, 3.66, () => {
      const point = p.y > 12 ? [-6.635, 14.1, 5.06] : p.x < 6 ? [-1.02, 0.29, 1.33] : [11.79, 0.33, -3.11];
      start('dove', 'bird', 0.442, point, 4.6, rand(0.868, 1.064));
    });
    if (previous && p.y > 10) {
      const phase = (streetTime + 2) % 27.72,
        old = (previous.t + 2) % 27.72;
      if ((phase >= 7.5 && old < 7.5) || (phase >= 19.52 && old < 19.52))
        start('wings', 'bird', 0.51, [-7.254, 14.931, 5.133], 5.165, 1.21);
      if ((streetTime - 0.351) % 2.419 < (previous.t - 0.351) % 2.419)
        start('drip', 'bird', 0.193, [18.456, 13.557, -15.243], 1.532, 1.22);
    }
    if (vault || pipe)
      occasional('water', 2.48, 9.36, 1.22, () =>
        start(
          'drip',
          'water',
          0.258,
          [p.x + rand(-0.4, 0.4), p.y, p.z + rand(-0.32, 0.32)],
          0.52,
          rand(0.77, 1.31),
        ),
      );
    if (p.y >= 13.4)
      occasional('boat', 73, 116, 5, () => {
        for (let f of [97.917, 146.83, 195.83]) chime(f * rate, 0.13, 3.25 / rate, 0.007, 'sine', -0.623);
      });
    const a = trainTime(streetTime);
    if (
      a >= 0 &&
      samples.local &&
      ![...voices].some((v) => v.key === 'local') &&
      (!previous || trainTime(previous.t) < 0 || previous.t < streetTime - a)
    ) {
      start('local', 'train', 0.776, null, 1, 1, false, a);
    }
    if (previous) {
      const { t, x, z } = previous;
      if (Math.floor(t * 2) !== Math.floor(streetTime * 2)) {
        const key = Math.floor(streetTime * 2) % 2 ? 'tick' : 'tock';
        if (p.y > 10.32 && p.x < -4 && Math.hypot(p.x + 6.47, p.z - 8.19, p.y - 10.46) < 2.2)
          start(key, 'heirloom', 0.115, [-6.47, 10.46, 8.19], 0.37, rate < 0.45 ? 0.732 : 1.13);
        if (p.x > 11 && p.z < -11 && p.y < 4 && !pipe) {
          // The metronome crosses four quarter beats in two seconds.
          if (bench.metronome) start(key, 'watch', 0.157, [17.227, 1.418, -15.095], 1.891, rate < 0.4 ? 0.83 : 1.035);
          if (Math.floor(t) !== Math.floor(streetTime)) {
            const side = Math.floor(streetTime) % 2;
            start(
              side ? 'tick' : 'tock',
              'watch',
              0.321,
              [18.98, 1.434, -13.91],
              2.679,
              rate < 0.4 ? 0.572 : 0.704,
            );
          }
        }
      }
      brassQuarters(p, t);
      if (vault && p.y < -3.4) {
        const distance = Math.hypot(p.x - 4.43, p.y + 4.717, p.z + 2.944);
        const phase = (streetTime + 15) % 60;
        const lastPhase = (t + 15) % 60;
        if (distance < 11)
          for (const strike of [7.88, 9.03, 10.27, 12.65, 14.14, 15.33]) {
            if (lastPhase <= strike && phase > strike)
              ring(
                1441,
                0.008,
                0.032 / (1 + 0.49 * distance),
                (0.61 * ((4.43 - p.x) * Math.cos(yaw) + (2.944 + p.z) * Math.sin(yaw))) / (distance + 0.08),
                Math.sqrt(rate),
              );
          }
      }
      const side = +(p.x > 0);
      const last = capsuleZ(side, t) - z,
        next = capsuleZ(side, streetTime) - p.z;
      if (
        pipe &&
        Math.abs(next) < 0.181 &&
        last * next <= 0 &&
        last !== next &&
        Math.abs(last - next) < 0.55
      ) {
        start('catch', 'water', 0.151);
        start('wand', 'water', 0.099, null, 1, 1.624, false, 2.07);
      }
      if (level === 0 && p.y < 3) {
        for (const [u, v] of [
          [-0.941, 1.44],
          [11.73, -3.101],
        ]) {
          if (Math.hypot(u - p.x, v - p.z) < 1.283 && Math.hypot(u - x, v - z) >= 1.283)
            occasional('wings' + v, 13, 15, 0, () =>
              start('wings', 'bird', 0.373, [u, 0.9, v], 3.65, rand(0.92, 1.17)),
            );
        }
      }
    }
    previous = { x: p.x, z: p.z, t: streetTime };
  }
  function listen(p, feet, speed, yaw, t, animate) {
    if (!playing || paused || ac.currentTime - lastMix < 0.037) return;
    now = lastMix = ac.currentTime;
    streetTime = t;
    rate = speed;
    const depth = Math.max(0, -4 - p.x, p.x - 15.35);
    const vault = feet < -0.404,
      pipe = below(p.x, feet);
    const roof = p.y > 13.49,
      room = roof ? 0 : clamp(depth / 2.98) * (1 - 0.68 * clamp((depth - 10.502) / 1.438));
    const quiet = vault || pipe,
      up = p.y > 3.94 && !roof;
    for (let i = beds.length - 1; i >= 0; i--) if (start(...beds[i])) beds.splice(i, 1);
    tend();
    const air = airing(p);
    if (animate) events(p, pipe, vault, yaw);
    else previous = null;
    ease(verb.gain, quiet ? 0.48 : 0.049 + room * 0.112 + 0.074 * level, 0.39);
    for (const voice of voices) {
      const { key, space, src, volume, point, range, pitch, filter, amp, pan } = voice;
      let dx = 0,
        dz = 0,
        d = 0,
        gain = volume,
        lp = 15600,
        side = 0;
      if (point) {
        dx = point[0] - p.x;
        dz = point[2] - p.z;
        d = Math.hypot(dx, dz, (p.y - point[1]) * 1.21);
        gain /= 1 + (d / range) ** 2.88;
        side = (Math.cos(yaw) * dx - Math.sin(yaw) * dz) / (d + 0.17);
      }
      if (space === 'road' || space === 'bird') {
        const m =
          key === 'avenue'
            ? 0.844 + 0.228 * Math.sin(0.221 * t) + 0.081 * Math.sin(0.809 * t)
            : key === 'motors'
              ? 0.83 + 0.277 * Math.sin(0.137 * t)
              : 1;
        gain *=
          m * (quiet ? 0.041 : roof ? 0.698 : (1 - 0.741 * room) * (up ? 0.74 : 1)) * (1 - 0.113 * level);
        lp = quiet ? 263 : 15350 / (1 + room * (up ? 17 : 11) + level * 0.32);
        gain *= 1 + 2.6 * air;
        lp *= 1 + 5 * air;
        if (!point)
          side = key === 'motors' ? -0.263 + 0.16 * Math.cos(0.127 * t) : 0.229 * Math.sin(0.19 * t);
      } else if (space === 'radio') {
        gain *= roof ? 1 : 0.019;
        lp = roof ? 2038 : 351;
      } else if (space === 'train') {
        const distance = Math.hypot(p.x - 5.4, p.y + 1.53);
        gain *= vault ? 0.937 : pipe ? 0.487 : 0.239 / (1 + (distance / 8.41) ** 2);
        lp = vault ? 11570 : pipe ? 396 : 191;
        side = 0.842 * Math.sin(0.215 * trainTime(t) - 1.49) * Math.sin(yaw);
      } else if (space === 'duct') {
        gain *= pipe ? 0.981 : vault ? 0.577 : 0;
        lp = 551;
      } else if (space === 'water') {
        gain *= quiet ? 1 : 0;
        lp = pipe ? 3240 : 10600;
      } else {
        // A sound made in a room is heard in full only in that room: the
        // same house and the same storey. Next door it comes through the
        // party wall as its low notes. From the street it comes through
        // the shopfront, and only near that front.
        const storey = (y) => (y < 3.94 ? 0 : 1 + Math.min(3, Math.floor((y - 3.94) / 3.15)));
        const house = (z) => Math.round((2 - z) / 10);
        const sameSide = p.x < 5.675 === point[0] < 5.675,
          doors = Math.abs(house(p.z) - house(point[2]));
        const open = !roof && storey(p.y) === storey(point[1]);
        const outside = depth === 0 || !open;
        const indoors = depth > 0 && !roof;
        const nextDoor = !quiet && indoors && sameSide && doors === 1 && open;
        const wall =
          quiet || (depth > 0 && !sameSide) || (indoors ? doors > 0 : Math.abs(p.z - point[2]) > 5.24);
        gain *= nextDoor ? 0.05 : wall ? 0.015 : !open ? 0.063 : outside ? 0.42 : 1;
        lp = nextDoor
          ? 300
          : wall
          ? 507
          : !open
            ? 650
            : outside
              ? 2060
              : space === 'heirloom'
                ? 1527
                : space === 'telly'
                  ? 2510
                  : 12900;
      }
      voice.gain = gain;
      voice.lp = lp;
      ease(src.playbackRate, rate * pitch, 0.098);
      ease(amp.gain, gain, src.loop ? 0.194 : 0.021);
      ease(filter.frequency, lp, 0.189);
      ease(pan.pan, clamp(side, -0.934, 0.934), 0.065);
    }
  }
  // ---- Fixtures in the flats ------------------------------------------
  // A tap left running, a fridge standing open, a kettle, a radio: each is
  // one looped voice where the thing stands, kept by name so that it stops
  // on the second use and comes back if the sound is switched on later.
  // An open sash is a place where the street comes in louder.
  const kept = new Map(),
    later = [],
    airs = new Map();
  const beds3 = {
    tap: ['water', 'room', 0.2, 1.5, 1],
    bath: ['water', 'room', 0.3, 2.2, 0.62],
    refill: ['water', 'room', 0.09, 1.6, 1.45],
    gas: ['water', 'room', 0.03, 0.9, 1.9],
    hum: ['hum', 'room', 0.1, 1.1, 1],
    kettle: ['wand', 'room', 0.12, 1.6, 0.8],
    radio: ['trio', 'telly', 0.34, 2.4, 1],
    record: ['trio', 'heirloom', 0.42, 2.6, 0.94],
    talk: ['mumble', 'telly', 0.3, 2.2, 1],
  };
  // A seamless bed of noise: 'body' keeps the low end, 'gurgle' lets it surge.
  function wash(length, body, gurgle) {
    const n = Math.round(length * 22050),
      fade = 1800,
      raw = new Float32Array(n + fade);
    let low = 0,
      slow = 0;
    for (let j = 0; j < raw.length; j++) {
      const white = rand(-1, 1);
      low += 0.2 * (white - low);
      slow += 0.004 * (rand(-1, 1) - slow);
      raw[j] = ((1 - body) * (white - low) * 0.5 + body * low) * (1 + gurgle * slow);
    }
    const sample = ac.createBuffer(1, n, 22050),
      d = sample.getChannelData(0);
    for (let j = 0; j < n; j++) d[j] = j < fade ? (raw[j] * j + raw[n + j] * (fade - j)) / fade : raw[j];
    return sample;
  }
  function make(key) {
    if (samples[key] || !ac) return;
    if (key === 'water') samples.water = wash(1.6, 0.35, 40);
    else if (key === 'hum') {
      // Twenty-four turns of a sixty-cycle motor, so the loop has no seam.
      const sample = (samples.hum = ac.createBuffer(1, 8820, 22050)),
        d = sample.getChannelData(0);
      for (let j = 0; j < 8820; j++) {
        const a = (6.283185 * 60 * j) / 22050;
        d[j] = 0.4 * Math.sin(a) + 0.3 * Math.sin(2 * a + 1) + 0.14 * Math.sin(3 * a) + 0.06 * Math.sin(7 * a + 2);
      }
    } else if (key === 'cistern') {
      // The rush opens at once, narrows as the bowl empties, and the trap gulps.
      const n = Math.round(3.3 * 22050),
        sample = (samples.cistern = ac.createBuffer(1, n, 22050)),
        d = sample.getChannelData(0);
      let low = 0;
      for (let j = 0; j < n; j++) {
        const t = j / 22050,
          g = t - 2.25;
        low += (0.5 * Math.exp(-0.8 * t) + 0.03) * (rand(-1, 1) - low);
        const gulp = g > 0 ? Math.sin(6.283185 * (150 - 40 * g) * g) * Math.exp(-3.4 * g) * Math.min(1, g * 30) : 0;
        d[j] =
          Math.min(1, t * 12, (3.3 - t) * 5) *
          (low * (0.9 * Math.exp(-0.9 * t) + 0.12) * (1 + 0.45 * Math.min(1, t) * Math.sin(69 * t)) + 0.2 * gulp);
      }
    } else if (key === 'mumble') {
      // A voice on a small loudspeaker in the next room: thirteen syllables
      // of a buzz passed through two moving resonances, and no words.
      const n = Math.round(2.8 * 22050),
        sample = (samples.mumble = ac.createBuffer(1, n, 22050)),
        d = sample.getChannelData(0);
      let phase = 0,
        a1 = 0,
        a2 = 0,
        b1 = 0,
        b2 = 0;
      for (let j = 0; j < n; j++) {
        const u = j / n,
          at = u * 13,
          k = Math.floor(at);
        const stress = [1, 0.6, 0.9, 0, 0.8, 1, 0.5, 0.7, 0, 1, 0.6, 0.9, 0.4][k];
        const env = stress * Math.sin(Math.PI * Math.min(1, (at - k) * 1.25)) ** 2;
        phase += (118 + 22 * Math.sin(12.566 * u) + 9 * Math.sin(31.416 * u)) / 22050;
        const buzz = (2 * (phase % 1) - 1) * env;
        const f1 = [620, 380, 720, 500, 300, 660, 450][k % 7],
          f2 = [1250, 2100, 1150, 1700, 2300, 1000, 1500][k % 7];
        const y = 1.92 * Math.cos((6.283185 * f1) / 22050) * a1 - 0.9216 * a2 + 0.05 * buzz;
        a2 = a1;
        a1 = y;
        const w = 1.9 * Math.cos((6.283185 * f2) / 22050) * b1 - 0.9025 * b2 + 0.04 * buzz;
        b2 = b1;
        b1 = w;
        d[j] = 0.5 * y + 0.35 * w;
      }
    }
  }
  // Start whatever should be sounding and is not, and keep appointments.
  function tend() {
    for (const f of kept.values())
      if (!f.voice || !voices.has(f.voice)) {
        make(f.bed[0]);
        f.voice = start(f.bed[0], f.bed[1], f.bed[2], f.at, f.bed[3], f.bed[4] * f.pitch, true, rand(0, 9));
      }
    for (let i = later.length - 1; i >= 0; i--)
      if (ac.currentTime >= later[i][0]) later.splice(i, 1)[0][1]();
  }
  function keep(name, kind, on, at, pitch = 1) {
    const f = kept.get(name);
    if (f?.voice) {
      f.voice.volume = 0;
      f.voice.src.stop(ac.currentTime + 0.4);
    }
    kept.delete(name);
    if (on) kept.set(name, { bed: beds3[kind], at, pitch, voice: null });
  }
  // How much of the street an open window lets in where the listener is.
  function airing(p) {
    let most = 0;
    for (const a of airs.values())
      most = Math.max(most, 1 / (1 + (Math.hypot(a[0] - p.x, a[1] - p.y, a[2] - p.z) / 2.4) ** 2));
    return most;
  }
  function sync() {
    if (ac) (playing && !paused ? ac.resume() : ac.suspend()).catch(() => {});
  }
  return {
    listen,
    // What reaches the listener now, loudest first, for a field note.
    heard: () =>
      [...voices]
        .filter((v) => v.gain > 0.003)
        .sort((a, b) => b.gain - a.gain)
        .map((v) => [v.key, v.space, +v.gain.toFixed(3), Math.round(v.lp)]),
    piano(midi) {
      const f = 440 * 2 ** ((midi - 69) / 12),
        pan = (midi - 64) * 0.011;
      const hold = Math.min(4.2, (2.61 * 440) / Math.max(297, f) + 0.48);
      // Two slightly detuned strings and a short felt impact.
      for (let [ratio, weight, len] of [
        [1, 0.063, 1],
        [1.00167, 0.046, 0.81],
        [2.002, 0.033, 0.56],
        [3.006, 0.023, 0.34],
        [4.021, 0.013, 0.239],
        [6.073, 0.009, 0.18],
      ]) {
        if (f * ratio < 11500) chime(f * ratio, 0, hold * len, weight, 'sine', pan);
      }
      chime(112 + 0.345 * f, 0, 0.081, 0.008, 'triangle', pan);
    },
    bytes() {
      return (
        responseBytes + Object.values(samples).reduce((n, b) => n + b.length * b.numberOfChannels * 4, 0)
      );
    },
    toggle() {
      if (!window.AudioContext) return false;
      if (!ac) init();
      playing = !playing;
      lastMix = -1;
      previous = null;
      sync();
      return playing;
    },
    pause(state) {
      paused = state;
      sync();
    },
    depth(n) {
      level = n;
      lastMix = -1;
    },
    land(force) {
      if (!playing) return;
      const sound = ac.createBufferSource(),
        weight = ac.createGain();
      sound.buffer = samples.landing;
      sound.playbackRate.value = 0.93 + rand(0, 0.13);
      weight.gain.value = 0.116 + 0.169 * force;
      sound.connect(weight).connect(master);
      sound.start();
    },
    // Fixtures in the flats. 'at' is the place in the world, [x, y, z], and
    // also the thing's name: the same kind at the same place is one voice.
    //   tap, bath, gas, hum, kettle, radio, record, talk   run while 'on'
    //   flush      the cistern empties, refills for some seconds and shuts
    //   air        a sash stands open here: the street comes in louder
    //   cord, sash, rings, toaster, pop, strike   one short sound each
    fixture(kind, on = true, at = null, pitch = 1) {
      const name = kind + (at ? at.map((v) => v.toFixed(2)).join() : '');
      if (kind === 'air') {
        if (on) airs.set(name, at);
        else airs.delete(name);
        lastMix = -1;
        return;
      }
      if (!ac) return;
      if (beds3[kind]) return keep(name, kind, on, at, pitch);
      if (!playing) return;
      if (kind === 'flush') {
        make('cistern');
        start('cistern', 'room', 0.5, at, 2.3, rand(0.95, 1.05));
        later.push([ac.currentTime + 2.7, () => keep(name, 'refill', true, at)]);
        later.push([
          ac.currentTime + 10.5,
          () => {
            keep(name, 'refill', false);
            knock('latch', 0.05, 0.7);
          },
        ]);
      } else if (kind === 'cord') {
        knock('snap', 0.1, on ? 0.8 : 0.7);
        knock('tick', 0.05, 1.3, 0.07);
      } else if (kind === 'sash') {
        knock('runners', 0.3, on ? 0.55 : 0.5);
        knock('wood', 0.12, on ? 0.8 : 0.6, 0.3);
        chime(1730, 0.31, 0.2, 0.004);
      } else if (kind === 'rings') {
        for (let j = 0; j < 7; j++) knock('tick', 0.05, rand(1.5, 2.2), 0.05 * j + rand(0, 0.03));
        knock('runners', 0.12, 0.7);
      } else if (kind === 'toaster') {
        knock('latch', 0.12, 1.4);
        for (let j = 1; j < 9; j++) knock('tick', 0.03, 0.9, j * 0.5);
      } else if (kind === 'pop') {
        knock('latch', 0.16, 1.8);
        chime(330, 0.01, 0.4, 0.008, 'triangle');
      } else if (kind === 'strike') {
        for (let j = 0; j < 3; j++) knock('tick', 0.07, 1.6, j * 0.11);
        knock('leaf', 0.12, 0.5, 0.36);
      }
    },
    // The small sounds of hands on things. 'opening' is false on the way
    // back: a door meets its frame, a drawer its stop.
    hand(kind = 'door', opening = true) {
      if (!playing || kind === 'none') return;
      if (kind === 'switch') knock('snap', 0.11, opening ? 1.08 : 0.9);
      else if (kind === 'locked') {
        knock('latch', 0.13, 1.22);
        knock('latch', 0.1, 1.3, 0.12);
        knock('wood', 0.06, 1.2, 0.02);
      } else if (kind === 'door') {
        if (opening) {
          knock('latch', 0.1, 1);
          if (Math.random() < 0.45) creak(0.42, rand(150, 190), rand(215, 260), 0.007, 0.06);
        } else {
          knock('wood', 0.17, 0.95, 0.4);
          knock('latch', 0.09, 0.84, 0.43);
        }
      } else if (kind === 'cupboard') {
        if (opening) knock('tock', 0.07, 0.62);
        else knock('wood', 0.09, 1.7, 0.33);
      } else if (kind === 'drawer') {
        knock('runners', 0.2, opening ? 1 : 1.12);
        knock('wood', 0.07, opening ? 1.5 : 1.25, opening ? 0.3 : 0.27);
      } else if (kind === 'fridge') {
        if (opening) {
          knock('landing', 0.1, 1.9);
          knock('leaf', 0.1, 0.7, 0.02);
        } else knock('landing', 0.16, 1.5, 0.36);
      } else if (kind === 'lid') knock('wood', 0.07, opening ? 2 : 1.6, opening ? 0 : 0.3);
      else if (kind === 'paper') knock('leaf', 0.16, 1.5);
      else if (kind === 'cloth') knock('runners', 0.12, 0.6);
      else if (kind === 'glass') {
        chime(2093, 0, 0.5, 0.011);
        chime(3144, 0.004, 0.28, 0.006);
      } else if (kind === 'metal') {
        knock('latch', 0.1, 1.6);
        chime(880, 0, 0.22, 0.006, 'triangle');
      } else if (kind === 'ding') ring(1568, 0, 0.03);
      else if (kind === 'thud') knock('landing', 0.2, 0.9);
      else if (kind === 'key') knock('tick', 0.09, 0.8);
      else knock('tock', 0.08, 1);
    },
    travel(up) {
      // A brushed resonance follows the change of scale.
      if (!playing) return;
      const f = up ? 523.25 : 392;
      chime(f, 0, 0.317, 0.021);
      chime(f * (up ? 1.334 : 0.75), 0.083, 0.58, 0.012);
    },
    buzzer(index) {
      for (let j = 1; j <= 5; j++) chime((103 + index * 11) * j, 0, 0.694, 0.019 / j, 'triangle');
      chime(959, 0.423, 0.063, 0.004, 'square');
    },
    bicycle() {
      for (let t of [0, 0.124]) {
        chime(1580, t, 1.23, 0.023);
        chime(1591, t, 0.835, 0.016);
        chime(3229, t, 0.363, 0.009);
      }
    },
    keypad(row, column, calling) {
      if (!playing) return;
      // Each key closes a row and column at once. The old film phone
      // only talks to a small playback box inside the pedestal.
      for (const f of [[697, 770, 852, 941][row], [1209, 1336, 1477][column]]) chime(f, 0, 0.247, 0.033);
      if (calling) for (const f of [440, 480]) chime(f, 0.241, 0.671, 0.021);
    },
    receipt() {
      if (!playing) return;
      for (let j = 0; j < 11; j++) {
        const t = j * 0.047;
        chime(392 + (j % 3) * 101, t, 0.023, 0.019, 'triangle');
        chime(1152, t + 0.009, 0.02, 0.005, 'square');
      }
      chime(316, 0.635, 0.061, 0.016, 'triangle');
    },
    counter(twice) {
      ring(1271.5, 0, 0.038);
      ring(1281, 0.011, 0.017);
      if (!twice) return;
      for (let d of [0.671, 1.921]) {
        chime(752, d, 0.65, 0.054, 'sine', -0.67);
        chime(1482, d, 0.34, 0.009, 'sine', -0.67);
        chime(618, d + 0.316, 0.706, 0.049, 'sine', -0.67);
        chime(1223, d + 0.342, 0.323, 0.008, 'sine', -0.67);
      }
    },
    // Brass & Bell: a cylinder music box plays its tune once through; a
    // cuckoo pulled by its chain; the safe's bolts.
    musicBox() {
      if (!playing) return;
      const D = 587.33,
        tune = [
          [D, 0], [D, 1], [740, 2], [880, 3], [880, 5], [1760, 7], [1760, 8], [1480, 10], [1480, 11],
          [D, 13], [D, 14], [740, 15], [880, 16], [880, 18], [1760, 20], [1760, 21], [1568, 23], [1568, 24],
          [554.4, 26], [554.4, 27], [659.3, 28], [987.8, 29], [987.8, 31], [1975.5, 33], [1975.5, 34], [1568, 36], [1568, 37],
          [554.4, 39], [554.4, 40], [659.3, 41], [987.8, 42], [987.8, 44], [1975.5, 46], [1975.5, 47], [1760, 49], [1760, 50],
        ];
      for (const [f, beat] of tune) {
        const at = beat * 0.2;
        chime(f, at, 1.6, 0.016, 'sine', -0.2);
        chime(f * 2.01, at, 0.5, 0.005, 'sine', -0.2);
        chime(f * 1.003, at, 1.1, 0.005, 'triangle', -0.2);
      }
    },
    cuckoo() {
      if (!playing) return;
      for (let d of [0.3, 1.5]) {
        chime(752, d, 0.65, 0.054, 'sine', -0.4);
        chime(1482, d, 0.34, 0.009, 'sine', -0.4);
        chime(618, d + 0.316, 0.706, 0.049, 'sine', -0.4);
        chime(1223, d + 0.342, 0.323, 0.008, 'sine', -0.4);
      }
      knock('runners', 0.08, 1.6);
    },
    safe(open) {
      if (!playing) return;
      knock('latch', 0.16, 0.6);
      knock('latch', 0.12, 0.7, 0.14);
      knock('landing', 0.12, open ? 0.7 : 0.6, open ? 0.25 : 0.4);
      chime(140, 0.02, 0.5, 0.01, 'triangle');
    },
    dial() {
      if (!playing) return;
      for (let j = 0; j < 4; j++) knock('tick', 0.05, 2.1, j * 0.035);
    },
    // The railway at Tiny Town (railway.js): the engine's two-note whistle
    // and the bell at the level crossing, as loud as the train is near.
    railway(kind, level = 1) {
      if (!playing || level < 0.03) return;
      if (kind === 'whistle') {
        for (const t of [0, 0.55]) {
          chime(659, t, 0.42, 0.02 * level, 'triangle');
          chime(784, t, 0.42, 0.016 * level, 'triangle');
          chime(1318, t, 0.36, 0.003 * level);
        }
      } else if (kind === 'bell') for (let j = 0; j < 4; j++) ring(1760, j * 0.36, 0.01 * level);
    },
    win() {
      [329, 415, 493, 659, 830].forEach((n, i) => ring(n, i * 0.122, 0.044));
    },
    // ---- Lenox Books, 50 Hudson ------------------------------------------
    // ladder   rubber wheels on the boards, the hook on the brass rail
    // book     cloth drawn over its neighbours, a board set down
    // card     a small drawer on dry runners, the cards riffle
    // key      a typebar on the platen; return: the bell and the carriage
    // globe    a push, and the bearing running on
    // till     the bell of no sale and the drawer on its spring
    // bell     the desk bell, a little flat
    books(kind, opening = true) {
      if (!playing) return;
      if (kind === 'ladder') {
        knock('runners', 0.24, 0.42);
        knock('runners', 0.18, 0.36, 0.34);
        knock('runners', 0.12, 0.4, 0.8);
        for (let j = 0; j < 5; j++) knock('tick', 0.02, 0.55, 0.12 + 0.24 * j);
        knock('wood', 0.12, opening ? 0.75 : 0.68, 1.55);
        chime(612, 1.56, 0.25, 0.004, 'triangle');
      } else if (kind === 'book') {
        knock('leaf', 0.16, opening ? 0.85 : 1.05);
        knock('runners', 0.06, 1.9, 0.02);
        knock('wood', 0.06, opening ? 1.9 : 2.2, opening ? 0.36 : 0.12);
      } else if (kind === 'card') {
        knock('runners', 0.15, opening ? 1.7 : 1.9);
        for (let j = 0; j < 6; j++) knock('leaf', 0.025, 2.6 + 0.1 * j, 0.2 + 0.035 * j);
        knock('wood', 0.08, opening ? 2.3 : 2.6, opening ? 0.33 : 0.3);
      } else if (kind === 'key') {
        knock('snap', 0.09, rand(0.78, 0.9));
        knock('tock', 0.05, 1.7, 0.012);
      } else if (kind === 'return') {
        if (opening) ring(2794, 0, 0.014);
        knock('runners', 0.16, 1.5, 0.06);
        knock('latch', 0.1, 1.1, 0.4);
      } else if (kind === 'globe') {
        knock('runners', 0.14, 0.32);
        for (let j = 0; j < 14; j++) knock('tick', 0.012 * (1 - j / 16), 2.8, 0.18 * j + 0.012 * j * j);
      } else if (kind === 'till') {
        if (opening) {
          ring(1975, 0, 0.026);
          knock('runners', 0.26, 0.85, 0.05);
          knock('latch', 0.15, 0.7, 0.24);
        } else {
          knock('runners', 0.18, 1.0);
          knock('latch', 0.15, 0.95, 0.16);
        }
      } else if (kind === 'case') {
        // A loaded bay on piano hinges: a catch, a long dry creak, the stop.
        knock('latch', 0.12, 0.62);
        creak(1.3, 70, opening ? 120 : 95, 0.011, 0.05);
        knock('wood', 0.2, 0.5, 1.4);
        knock('leaf', 0.06, 0.6, 0.5);
      } else if (kind === 'bell') {
        ring(1688, 0, 0.036);
        ring(1702, 0.007, 0.015);
      }
    },
    // ---- Tiny Town's toys (src/toys) -----------------------------------
    // 'notes' are [midi, beat] pairs, 'beat' the seconds of one beat.
    toy(kind, notes = [], beat = 0.4) {
      if (!playing) return;
      const hz = (m) => 440 * 2 ** ((m - 69) / 12);
      if (kind === 'comb') {
        // A steel tooth plucked by a pin: bright, quick, a little detuned.
        let t = 0;
        for (const [m, b] of notes) {
          const f = hz(m);
          chime(f, t, 1.6, 0.03);
          chime(f * 2.01, t, 0.5, 0.008);
          chime(f * 5.4, t, 0.09, 0.004, 'triangle');
          t += b * beat;
        }
      } else if (kind === 'crank') {
        let t = 0;
        for (const [m, b] of notes) {
          chime(hz(m), t, 0.35, 0.02, 'triangle');
          knock('tick', 0.03, 1.4, t);
          t += b * beat;
        }
      } else if (kind === 'pop') {
        knock('landing', 0.12, 1.6);
        creak(0.25, 300, 620, 0.01, 0.02);
      } else if (kind === 'wind') {
        for (let j = 0; j < 7; j++) knock('tick', 0.05, 1.3 + 0.02 * j, j * 0.09);
      } else if (kind === 'whirr') {
        for (let j = 0; j < 9; j++) chime(170 + 9 * j, j * 0.05, 0.9, 0.006, 'sawtooth');
        knock('tock', 0.05, 1.9);
      } else if (kind === 'till') {
        for (let j = 0; j < 4; j++) knock('latch', 0.07, 1.1 + 0.1 * j, j * 0.06);
        ring(2093, 0.28, 0.034);
        knock('runners', 0.2, 0.9, 0.3);
      } else if (kind === 'marble') {
        let t = 0;
        for (const [m, b] of notes) {
          chime(hz(m), t, 0.25, 0.012);
          knock('tick', 0.025, 2.2, t);
          t += b * beat;
        }
      }
    },
    // ---- Achievements and the line across the street ----
    // An achievement: two soft struck notes, a fourth apart, well under
    // the street.
    feat() {
      if (!playing) return;
      ring(587.3, 0, 0.012, 0.18, 0.5);
      ring(784, 0.16, 0.009, -0.12, 0.5);
    },
    // Wind at height. 'level' 0 is still air, 1 a gust on the line; it
    // eases there. A filtered noise loop, made on first use.
    wind(level) {
      if (!ac) return;
      if (!gale) {
        const length = 4 * 22050,
          sample = ac.createBuffer(1, length, 22050),
          d = sample.getChannelData(0);
        let low = 0;
        for (let j = 0; j < length; j++) {
          low += 0.05 * (rand(-1, 1) - low);
          // A slow swell, so the loop does not drone.
          d[j] = low * (0.7 + 0.3 * Math.sin((6.283185 * j) / length));
        }
        const source = ac.createBufferSource(),
          band = ac.createBiquadFilter(),
          gain = ac.createGain();
        source.buffer = sample;
        source.loop = true;
        band.type = 'bandpass';
        band.frequency.value = 520;
        band.Q.value = 0.7;
        gain.gain.value = 0;
        source.connect(band).connect(gain).connect(master);
        source.start();
        gale = { band, gain };
      }
      const t = ac.currentTime,
        on = playing && !paused ? clamp(level) : 0;
      gale.gain.gain.setTargetAtTime(on * 0.34, t, 0.6);
      gale.band.frequency.setTargetAtTime(380 + 520 * on, t, 0.8);
    },
  };
}
