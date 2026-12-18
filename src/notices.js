// What the super has taped to the flat doors this week. W. Brannigan keeps
// all eight houses from an office in the cellar of No. 46; each notice is
// on the doors it concerns and nowhere else. Facts are kept in
// agents/claude/lore/facts-lease-and-interface.md.
import { lettering, box, pi } from './render.js';
import { print } from './printshop.js';
import { typed, write } from './handwriting.js';

const ink = '#fff',
  faded = '#a8a8a8',
  super_ = 'W. Brannigan, super';
// Typed on the office machine, a sheet of letter paper cut in half.
const drawn = new Set();
function sheet(key, paper, head, body, sign) {
  if (drawn.has(key)) return key;
  drawn.add(key);
  lettering(key, 300, 380, paper, '#211c18', (c, w, h) => {
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.font = typed(22, 'bold');
    c.fillText(head, w / 2, 46, w - 36);
    c.fillRect(30, 60, w - 60, 1.6);
    c.textAlign = 'left';
    c.font = typed(14);
    let y = 92;
    for (const para of body) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && c.measureText(next).width > w - 56) {
          c.fillText(line, 28, y);
          y += 19;
          line = word;
        } else line = next;
      }
      c.fillText(line, 28, y);
      y += 30;
    }
    c.font = typed(13);
    c.fillStyle = faded;
    c.fillText('W. Brannigan, Supt.', 28, h - 46);
    c.fillText('Office: cellar of No. 46, 8–10 a.m.', 28, h - 28, w - 50);
    if (sign) write(c, sign, 28, h - 76, { who: super_, px: 20, color: ink });
  });
  return key;
}
const water = () =>
  sheet('notice-water', '#f2ecdc', 'WATER OFF', [
    'Wednesday 4 November, 10 a.m. to 6 p.m.',
    'The city is replacing the main at Perry Street. Nos. 50 and 51 are fed from it. The other houses are not affected.',
    'Fill a kettle and the tub the night before. Leave the taps shut.',
  ]);
const traps = () =>
  sheet(
    'notice-traps',
    '#efe9d6',
    'EXTERMINATOR',
    [
      'Tuesday 3 November, from 9 a.m. He has to come into every flat in this house.',
      'If you will be out, leave a key with me by Monday night.',
      'By agreement he does not bait the risers, the joists or anything under the floors.',
    ],
    'Tag the key with your door.',
  );
const heat = () =>
  sheet('notice-heat', '#f1e7d0', 'HEAT', [
    'The boiler was lit on 15 October and runs 6 a.m. to 11 p.m.',
    'A knock in a radiator is water in it. Open the bleed valve a quarter turn with a key and hold a cup under it. Do not hit the pipes.',
    'Do not paint the valves.',
  ]);
const parade = () =>
  sheet('notice-parade', '#f3eddf', 'SATURDAY 31st', [
    'The parade is on Sixth Avenue from 7 p.m. and the side streets fill up early.',
    'Do not prop the street door open for visitors. Buzz them in.',
    'Strollers and bicycles out of the hall by 5 p.m.',
  ]);
const music = () =>
  sheet('notice-music', '#efe8d8', 'THE CLUB', [
    'The Night Owl has music until 2 a.m. Fridays and Saturdays and until midnight in the week. That is in their licence.',
    'If it is louder than it should be, write it down with the time and give it to me. Do not go down to the door.',
  ]);
// A note to one tenant, in pencil on the back of a delivery slip.
function parcel() {
  if (drawn.has('notice-bell')) return 'notice-bell';
  drawn.add('notice-bell');
  lettering('notice-bell', 240, 200, '#e9dcc0', '#2a2420', (c, w, h) => {
    c.fillStyle = faded;
    c.font = typed(11);
    c.textAlign = 'right';
    c.fillText('WE MISSED YOU   ·   ATTEMPT 2', w - 14, 20);
    write(c, 'Mr Bell —|Your box came, too big|for the slot. It’s in my|office. Knock after 6.|W.B.', 16, 54, {
      who: super_,
      px: 21,
      color: ink,
    });
  });
  return 'notice-bell';
}
// Which notice is on whose door: id is the house (0 = No. 44), j the
// landing (1 = second floor), number the door on that landing.
function pick(id, j, number) {
  if (id === 3 && j === 1) return parcel();
  return [heat, parade, traps, null, null, music, water, water][id]?.();
}
// Called from flatDoor() with the door's own frame: the hall is toward -z,
// the hinge on the side of `hinge`. Taped to the top panel of the leaf,
// under the viewer, so it goes with the door when it opens.
export function notices(id, j, number, hinge) {
  const key = pick(id, j, number);
  if (!key) return;
  const small = key === 'notice-bell',
    w = small ? 0.15 : 0.19,
    h = small ? 0.125 : 0.24,
    x = small ? -hinge * 0.16 : 0,
    y = small ? 1.38 : 1.3,
    lean = ((id * 7 + j * 3 + number) % 5) * 0.012 - 0.024;
  print(x, y, -0.0652, w, h, key, pi, 0, lean);
  // Two strips of tape at the top corners.
  for (const s of [-1, 1]) box(x + s * (w / 2 - 0.02), y + h / 2 - 0.004, -0.0655, 0.05, 0.018, 0.0008, 0xe8dfc4);
}
