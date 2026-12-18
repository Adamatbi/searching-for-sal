// The Park twins' route for Saturday, taped up in the entrance corridor at
// 45 at their own eye height. Robin ruled it in felt pen, a box for each
// building, and wrote what they know about every door; Lou went over it in
// pencil afterwards. They start at their grandmother's on the fourth floor
// because she has tea. Most of what they know is right.
import { add, plane, group, section, canvas, pi } from './render.js';
import { write } from './handwriting.js';

function paint() {
  canvas('ccTwinsRoute', 288, 384, (c, w, h) => {
    c.fillStyle = '#fbf7ec';
    c.fillRect(0, 0, w, h);
    // Torn off a pad: the perforation along the top.
    c.fillStyle = '#e8e0cc';
    for (let x = 4; x < w; x += 9) c.fillRect(x, 3, 4, 3);
    const felt = { who: 'robin', color: '#1d3d8f' },
      pencil = { who: 'littlelou', color: '#55565c' };
    write(c, 'HALLOWEEN ROUTE  SAT 31', 14, 32, { ...felt, px: 22, width: w - 20 });
    // Two columns of four boxes: the west side and the east side, as the
    // block stands, south at the bottom.
    const boxes = [
      ['50', 'Mr North 2F\ntypes your\nname', 0, 0],
      ['51', 'Asha 4F\nTELESCOPE\nlook at moon', 1, 0],
      ['48', 'Celeste 4F\ncostumes!!', 0, 1],
      ['49', 'June 2F\nplays a song\nif you knock', 1, 1],
      ['46', 'Fern 4F\nSEEDS not\ncandy', 0, 2],
      ['47', 'Mr Bell 2F\nwatch', 1, 2],
      ['44', 'Ruth 2F\nfull size', 0, 3],
      ['45', 'START\nGrandma 4F\ntea first', 1, 3],
    ];
    c.strokeStyle = '#1d3d8f';
    c.lineWidth = 2;
    for (const [n, text, col, row] of boxes) {
      const x = 12 + col * 136,
        y = 50 + row * 80;
      c.strokeRect(x, y, 128, 74);
      write(c, n, x + 6, y + 20, { ...felt, px: 18 });
      write(c, text, x + 34, y + 18, { ...felt, px: 13, width: 92, leading: 15 });
    }
    // The street between the columns, with Sal's cab drawn in yellow.
    c.fillStyle = '#e5b52a';
    c.fillRect(133, 210, 14, 22);
    c.fillStyle = '#222';
    c.fillRect(135, 213, 10, 3);
    // Lou's pencil, over the top.
    write(c, 'NO RAISINS', 184, 276, { ...pencil, px: 12 });
    write(c, '<- 2 each', 66, 348, { ...pencil, px: 13 });
    write(c, 'by 7 Mom says', 96, 380, { ...pencil, px: 14 });
  });
}

export function trickOrTreat() {
  paint();
  // 45 Hudson is the south shop on the east side (section -1). Its
  // apartment entrance is the corridor on the right of the shopfront, in
  // the shop frame x 3.48 to 4.94; the sheet is on the corridor's partition
  // wall, facing into the corridor, under the dado rail where an
  // eight-year-old reads it without looking up.
  group(15.35, 0, 12, -pi / 2, () =>
    section(-1, false, 'shop', () =>
      group(3.551, 0.9, -1.75, pi / 2, () => {
        plane(0, 0, 0, 0.27, 0.36, 0xffffff, 'ccTwinsRoute', 0, 0, 0.03, 'label');
        // Four pieces of clear tape, one per corner, a little dirty.
        for (const [x, y, a] of [
          [-0.13, 0.175, 0.7],
          [0.13, 0.175, -0.6],
          [-0.128, -0.17, -0.5],
          [0.132, -0.168, 0.8],
        ])
          add('box', x, y, 0.001, 0.045, 0.016, 0.0006, 0xe9e4d2, 'white', 0, 0, a, 'label');
      }),
    ),
  );
}
