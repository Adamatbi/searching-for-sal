// Night Fare's marks on the closed roadway at the Charles Street end.
// Before the 5 pm background call the second AD taped the blocking for
// scene 37B on the wet asphalt: where the picture car's front wheel
// stops, two T-marks for each actor, the B camera's tripod feet, and a
// line for the background to walk to. The tape is camera tape, an inch
// wide, written on in marker. The roll is still there by the barrier.
import { add, ring, group, canvas, pi } from './render.js';
import { write } from './handwriting.js';

const road = -0.12;
const who = 'night fare second ad';

// One tape label per sheet cell: [text, tape colour].
const labels = [
  ['CAB FRT WHL 37B', '#f2d23a'],
  ['VIC 1', '#e2524a'],
  ['VIC 2', '#e2524a'],
  ['NORA', '#4a9be2'],
  ['B CAM', '#f5f2ea'],
  ['BG STOP', '#7fd06a'],
];

// A strip of tape lying flat: centre (x, z), length along 'a' (radians
// from +x, turning toward -z), label row k or a plain colour.
function strip(x, z, len, a, k, colour) {
  group(x, road, z, a, () => {
    if (k == null) add('box', 0, 0.0004, 0, len, 0.0008, 0.025, colour, 'white', 0, 0, 0, 'label');
    else add('plane', 0, 0.0009, 0, len, 0.025, 1, 0xffffff, 'ccTape' + k, -pi / 2, 0, 0, 'label');
  });
}

function sheets() {
  labels.forEach(([text, tape], k) =>
    canvas('ccTape' + k, 256, 24, (c, w, h) => {
      c.fillStyle = tape;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,0.07)';
      for (let x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h);
      // Torn, not cut: a ragged end each side.
      c.fillStyle = '#2a2a2c';
      for (let y = 0; y < h; y += 3) {
        c.clearRect(0, y, 2 + ((y * 7) % 5), 3);
        c.clearRect(w - 2 - ((y * 5) % 6), y, 6, 3);
      }
      write(c, text, 10, h * 0.8, { who, px: 19, width: w - 16, color: '#141414', tool: 'marker' });
    }),
  );
}

// A T: the bar is where the toes go, the stem points at the camera.
function tee(x, z, a, k, colour) {
  strip(x, z, 0.3, a, k, colour);
  const sx = Math.sin(a),
    cz = Math.cos(a);
  // The stem runs perpendicular to the bar, back toward the camera side.
  strip(x + sx * 0.09, z + cz * 0.09, 0.16, a + pi / 2, null, colour);
}

export function tapeMarks() {
  sheets();
  // Camera is at the barrier looking north up the travel lane, so stems
  // point south (+z).
  // Where the picture car's front wheel stops: an L round the tyre.
  strip(6.0, 14.12, 0.34, 0, 0, null);
  strip(6.16, 14.28, 0.3, pi / 2, null, 0xf2d23a);
  // Vic's two marks: he walks from the kerb side to the cab window.
  tee(6.9, 14.6, 0.08, 1, 0xe2524a);
  tee(6.55, 14.05, -0.12, 2, 0xe2524a);
  // Nora waits further back.
  tee(7.25, 15.35, 0.25, 3, 0x4a9be2);
  // The B camera's tripod: three small triangles of white tape.
  for (let j = 0; j < 3; j++) {
    const a = (j * 2 * pi) / 3 + 0.4;
    strip(5.75 + Math.cos(a) * 0.42, 15.65 - Math.sin(a) * 0.42, 0.09, a, null, 0xf5f2ea);
    strip(5.75 + Math.cos(a) * 0.46, 15.65 - Math.sin(a) * 0.46, 0.06, a + pi / 2, null, 0xf5f2ea);
  }
  strip(5.75, 15.9, 0.3, 0.05, 4, null);
  // Background extras walk to a line across the lane and stop.
  strip(6.6, 13.55, 0.3, -0.03, 5, null);
  strip(6.98, 13.56, 0.46, -0.03, null, 0x7fd06a);
  // The roll, lying on its side by the foot of the barrier.
  group(7.6, road, 16.32, 0.6, () => {
    ring(0, 0.026, 0, 0.042, 0.017, 0xf2d23a, pi / 2, 0, 'label');
    add('pole', 0, 0.026, 0, 0.05, 0.025, 0.05, 0x9c8a6a, 'white', pi / 2, 0, 0, 'lit');
    // The loose end, stuck to the asphalt.
    add('box', 0.03, 0.0005, 0.05, 0.025, 0.0008, 0.08, 0xf2d23a, 'white', 0, 0.3, 0, 'label');
  });
}
