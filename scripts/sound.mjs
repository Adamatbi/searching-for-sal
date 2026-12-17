// Optional mastering step. npm run build uses only the checked-in cuts.
// Put the CC0 Freesound HQ previews in a directory as <sound-id>.mp3,
// then run node scripts/sound.mjs path/to/that/directory.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
const hz = 22050;
const root = process.argv[2];
if (!root) throw Error('Pass the directory of CC0 sound files (see docs/field-recordings.md).');
// start, length in seconds, high-pass and low-pass limits, loop overlap.
// The gain is set to -23 dBFS RMS with 3.5 dB of transient headroom.
const cuts = {
  avenue: [714343, 53.14, 12.827, 143, 7160, 1.52],
  motors: [714343, 140.9, 10.8, 65, 3670, 1.35, 1, 24],
  footsteps: [714343, 428.31, 9.38, 143, 2800, 1.73, 1, 24],
  local: [714343, 358.98, 15.1, 43, 6190, 0],
  turn: [714343, 248.972, 4.482, 93, 7042, 0],
  traffic: [212197, 0, 18.38, 60, 8140, 0, 2, 48],
  dove: [795558, 6.971, 1.32, 176, 881, 0, 1, 24],
  wings: [689998, 0.54, 3.42, 90, 8320, 0],
  drip: [860797, 1.722, 1.51, 145, 6690, 0],
  oven: [852107, 0.32, 7.97, 87, 7980, 0.681],
  wand: [868483, 1.777, 5.23, 256, 7900, 0],
  cup: [460241, 1.748, 0.827, 100, 8490, 0],
};
// A last filter for a cut that is too sharp as recorded. The fire's pops
// stood 24 dB over its roar, four a second. A lower ceiling on the highs and
// a look-ahead limiter at -19 dBFS left them 12 dB over it, which was still
// a crackle and not a hearth. The checked-in cut has had a second pass over
// three copies end to end, keeping the middle one and its level:
// volume=3,lowpass=f=1400:p=2,alimiter=limit=0.1:attack=1:release=60:level=0
// That leaves the loudest 5 ms of a pop under 5 dB over the roar.
const finish = { oven: 'lowpass=f=3600:p=2,alimiter=limit=0.11:attack=1:release=40:level=0' };
for (const [name, [id, at, t, hp, lp, overlap, ch = 1, bitrate = 32]] of Object.entries(cuts)) {
  const source = execFileSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-ss',
      String(at),
      '-i',
      join(root, id + '.mp3'),
      '-t',
      String(t),
      '-ac',
      String(ch),
      '-ar',
      String(hz),
      '-af',
      'highpass=f=' + hp + ',lowpass=f=' + lp,
      '-f',
      'f32le',
      '-',
    ],
    { maxBuffer: 10000000 },
  );
  const raw = new Float32Array(source.buffer, source.byteOffset, source.byteLength / 4);
  if (raw.length < hz * ch * (t - 0.052)) throw Error('Clip too short for ' + name);
  const n = Math.round(overlap * hz);
  const samples = raw.slice(n * ch);
  const size = samples.length / ch;
  const iLength =
    name === 'local'
      ? 1.76
      : name === 'traffic'
        ? 1.53
        : name === 'turn'
          ? 0.509
          : name === 'wand'
            ? 0.336
            : 0.043;
  const oLength =
    name === 'local'
      ? 2.2
      : name === 'traffic'
        ? 1.6
        : name === 'turn'
          ? 0.777
          : name === 'wand'
            ? 0.723
            : 0.116;
  let peak = 0,
    power = 0;
  for (let j = 0; j < samples.length; j++) {
    const k = Math.floor(j / ch);
    if (!n)
      samples[j] *= Math.sin(
        (Math.PI / 2) * Math.min(1, k / (hz * iLength), (size - 1 - k) / (hz * oLength)),
      );
    else if (k >= size - n) {
      const angle = ((1 + (k - size) / n) * Math.PI) / 2;
      samples[j] = Math.cos(angle) * samples[j] + Math.sin(angle) * raw[j - (size - n) * ch];
    }
    power += samples[j] ** 2;
    peak = Math.max(peak, Math.abs(samples[j]));
  }
  const gain = Math.min(0.668 / peak, 0.071 / Math.sqrt(power / samples.length));
  for (let j = 0; j < samples.length; j++) samples[j] *= gain;
  execFileSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-f',
      'f32le',
      '-ar',
      String(hz),
      '-ac',
      String(ch),
      '-i',
      '-',
      '-map_metadata',
      '-1',
      ...(finish[name] ? ['-af', finish[name]] : []),
      '-b:a',
      bitrate + 'k',
      '-c:a',
      'libmp3lame',
      '-y',
      'art/sound/' + name + '.mp3',
    ],
    { input: Buffer.from(samples.buffer) },
  );
  console.log(name, (size / hz).toFixed(3) + 's, gain', (20 * Math.log10(gain)).toFixed(1) + 'dB');
}
