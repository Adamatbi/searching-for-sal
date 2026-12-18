// A piece of Kay's type. Kay sets the block's bulletin by hand at her
// window on the third floor of 49, and this week she carried the forme
// down to have it proofed at the copy shop on Bleecker. A sort worked
// loose on the way out: a 24-point lowercase g, lead, about the length of
// a fingernail, lying on its side in the crack between the sidewalk and
// 49's door sill. A person walks over it. At 7 cm it is a bar of grey
// metal up to your knees, with a nick down one side and, on its end, a
// backwards g still black with ink.
import { add, plane, group, canvas, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';
import { lens } from './lens.js';

function paint() {
  canvas('ccKayG', 46, 84, (c, w, h) => {
    c.fillStyle = '#7a7b7d';
    c.fillRect(0, 0, w, h);
    // Type reads backwards: the face is a mirror of the printed letter.
    c.translate(w, 0);
    c.scale(-1, 1);
    c.font = 'bold 78px Georgia, "Times New Roman", serif';
    c.textAlign = 'center';
    c.fillStyle = '#c9cacb';
    c.fillText('g', w / 2 + 1, 54);
    c.fillStyle = '#18181a';
    c.fillText('g', w / 2, 53);
  });
}

// Local axes: the shank lies along x with the face at +x, the body along z,
// the set width standing up in y.
function sort() {
  const lead = 0x8e8f91;
  add('box', 0, 0.0023, 0, 0.0233, 0.0046, 0.0084, lead, 'white', 0, 0, 0, 'metal');
  // The nicks across the belly, and the groove at the foot.
  for (const x of [-0.0035, -0.0047]) add('box', x, 0.0046, 0, 0.0005, 0.0004, 0.0085, 0x3f4042, 'white', 0, 0, 0, 'lit');
  add('box', -0.0113, 0.0023, 0, 0.0008, 0.0047, 0.0085, 0x5a5b5d, 'white', 0, 0, 0, 'lit');
  // The face, raised a hair off the shoulder.
  plane(0.01167, 0.0023, 0, 0.0046, 0.0084, 0xffffff, 'ccKayG', pi / 2, 0, pi / 2, 'label');
}

export function kaySort() {
  paint();
  // 49's lobby door is in the facade at x 15.35, between z -4.52 and
  // -3.54 (its brass kick blocks are at those two edges). The sidewalk
  // there is at y 0. The sort lies along the sill, just out from it.
  group(15.27, 0, -4.12, pi / 2 + 0.15, () => {
    sort();
    let found = 0;
    touch(
      0,
      0.003,
      0,
      0.012,
      0.12,
      'A piece of type',
      (audio, notify) => {
        notify?.(
          'A piece of type: a lowercase g, 24 point, backwards as type always is. Kay sets the block bulletin by hand upstairs. Somewhere this week there is a word with a gap in it.',
        );
        if (!found++)
          worked.listen?.('egg', {
            id: 'cc-kay-sort',
            name: 'Out of sorts',
            line: 'Found a piece of Kay’s type outside 49.',
          });
      },
      () => lens.height < 0.4,
    );
  });
}
