// The working paper of the Short Lease Tenants' Association, who hold the
// voids of the block under the rider of 1888 and work the Hudson Street
// Pneumatic. Everything here is printed or written by them for each other:
// a tariff and a timetable at the foot of every chute, and at four stops a
// paper of that stop's own business. Facts are kept in
// agents/claude/lore/facts-lease-and-interface.md.
import { lettering } from './render.js';
import { print } from './printshop.js';
import { variation } from './street-trees.js';
import { typed, write } from './handwriting.js';
// Lettering is one ink on one paper, one byte a texel: white is full ink,
// grey is a fainter stroke (pencil, a faded rule).
const pi = Math.PI,
  ink = '#fff',
  faded = '#a0a0a0',
  pencil = '#b4b4b4',
  blue = '#e8e8e8';
function set(c, text, x, y, font, align = 'left', color = ink, max) {
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y, max);
}
function rule(c, x, y, w, color = ink, t = 1.4) {
  c.fillStyle = color;
  c.fillRect(x, y, w, t);
}
// Running text, broken to the width it is given; returns the next line.
function wrap(c, text, x, y, font, width, lead) {
  c.font = font;
  c.fillStyle = ink;
  c.textAlign = 'left';
  for (const para of text.split('|')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && c.measureText(next).width > width) {
        c.fillText(line, x, y);
        y += lead;
        line = word;
      } else line = next;
    }
    c.fillText(line, x, y);
    y += lead;
  }
  return y;
}
// A rate or a time with a dotted leader to it.
function leader(c, left, right, y, w, font, x = 24) {
  set(c, left, x, y, font);
  set(c, right, w - x, y, font, 'right');
  const a = x + c.measureText(left).width + 6,
    b = w - x - c.measureText(right).width - 6;
  c.fillStyle = faded;
  for (let u = a; u < b; u += 7) c.fillRect(u, y - 3, 1.6, 1.6);
}
// Foxing: a few faint specks, from the sheet's own generator.
function ground(c, w, h, seed) {
  const r = variation(seed);
  c.fillStyle = '#2a2a2a';
  for (let j = 0; j < 140; j++) c.fillRect(r(0, w), r(0, h), r(0.6, 2.6), r(0.6, 2));
  return r;
}
// Printed at the Exchange on the small press, 1998; one rate since amended.
function tariff() {
  lettering('lease-tariff', 360, 480, '#efe1bf', '#2b2119', (c, w, h) => {
    ground(c, w, h, 1898);
    set(c, 'HUDSON STREET PNEUMATIC', w / 2, 36, 'bold 23px Georgia', 'center');
    set(c, 'Tariff of Carriage by Capsule', w / 2, 64, 'italic 22px Georgia', 'center');
    rule(c, 24, 76, w - 48);
    const f = '17px Georgia';
    leader(c, 'Letter, not over 10 grains', '3¢', 104, w, f);
    leader(c, 'Letter, 10 to 40 grains', '5¢', 130, w, f);
    leader(c, 'Packet, 40 to 120 grains', '7¢', 156, w, f);
    leader(c, 'Packet, 120 to 400 grains', '9¢', 182, w, f);
    c.fillStyle = blue;
    c.fillRect(w - 46, 176, 24, 2);
    set(c, 'Over 400 grains, or longer than the', 24, 214, f);
    set(c, 'capsule: not carried. Ask at the Exchange.', 24, 236, f);
    leader(c, 'Cross Post, odd side to even', 'double', 266, w, f);
    leader(c, 'Registered, entered in the book', '2¢ more', 292, w, f);
    set(c, 'Not carried: liquids, live seed, matches,', 24, 324, f);
    set(c, 'loose metal, anything wet.', 24, 346, f);
    set(c, 'Weigh on the Exchange balance only.', 24, 372, f);
    rule(c, 24, 388, w - 48, faded, 1);
    set(c, 'Rates of 1954, doubled 1 January 1998.', w / 2, 410, 'italic 15px Georgia', 'center', faded);
    write(c, '9¢ now 11¢ from 1 Nov.|per meeting 14 Oct.   O. Pell, Sec.', 30, 438, {
      who: 'O. Pell',
      px: 19,
      width: w - 50,
      color: blue,
    });
  });
  return 'lease-tariff';
}
// Pasted beside the tariff at every stop. The amendment is in pencil.
function timetable() {
  lettering('lease-timetable', 360, 480, '#ece2c8', '#2b2119', (c, w, h) => {
    ground(c, w, h, 1926);
    set(c, 'HUDSON STREET PNEUMATIC', w / 2, 36, 'bold 23px Georgia', 'center');
    set(c, 'Winter working from Sunday 1 November', w / 2, 62, 'italic 18px Georgia', 'center');
    rule(c, 24, 74, w - 48);
    const f = '17px Georgia';
    set(c, 'Pressure from the boiler under No. 48:', 24, 100, f);
    leader(c, 'Mon. to Sat.', '6.30 a.m. to 7.15 p.m.', 124, w, f, 36);
    leader(c, 'Sundays', '8 a.m. to 4 p.m.', 148, w, f, 36);
    set(c, 'Capsules leave the Exchange every', 24, 178, f);
    set(c, '25 seconds while the gauge shows 4 lb.', 24, 200, f);
    set(c, 'No despatch from :44 to :50 of each', 24, 230, 'bold 17px Georgia');
    set(c, 'minute, the 8 Av. express being in the cut.', 24, 252, f);
    set(c, 'Draught at the grates from :51 to :01.', 24, 282, f);
    set(c, 'Bearers keep clear of the Slate.', 24, 304, f);
    set(c, 'Under 4 lb, hand carriage by rota.', 24, 334, f);
    set(c, 'Clocks go back 2 a.m. Sunday 1 Nov.', 24, 364, f);
    set(c, 'The despatch clock at No. 51 will be set', 24, 386, f);
    set(c, 'back from the Exchange. Do not touch it.', 24, 408, f);
    write(c, 'Coffee shop shuts at 6 Thursdays|till further notice. Last capsule 5.58', 30, 438, {
      who: 'T. Dunne, pressman',
      px: 18,
      width: w - 50,
      color: pencil,
      tool: 'pencil',
    });
  });
  return 'lease-timetable';
}
// A fair copy of Rider A, typed in 1951 at the third renewal and kept
// framed at Stop 1, under the house it was written for.
function rider() {
  lettering('lease-rider', 380, 500, '#e6d6ae', '#2b2119', (c, w, h) => {
    ground(c, w, h, 1888);
    c.strokeStyle = faded;
    c.lineWidth = 2;
    c.strokeRect(12, 12, w - 24, h - 24);
    set(c, 'RIDER A', w / 2, 46, typed(26), 'center');
    set(c, 'to the lease of No. 44 Hudson Street', w / 2, 74, typed(15), 'center', ink, w - 44);
    set(c, 'dated the 12th day of March 1888', w / 2, 94, typed(15), 'center', ink, w - 44);
    const y = wrap(
      c,
      'The lessor, Patrick Carmody, lets to the parties in the schedule the voids of the said building, that is, the spaces between the joists, behind the lath, within the risers and beneath the floors, with the voids of any building on this block that he or his heirs shall hold hereafter; for twenty-one years, renewable, at the rent of one peppercorn a year if demanded. The lessees shall keep the voids dry and clear, shall enlarge no opening and shall answer to the superintendent.',
      26, 126, typed(14), w - 52, 19,
    );
    set(c, 'Renewed 1909  1930  1951', 26, y + 10, typed(14));
    write(c, '1972   1993   2014', 128, y + 34, { who: 'renewals clerk', px: 17, color: blue });
    write(c, 'P. Carmody', 30, 460, { who: 'P. Carmody 1888', px: 26, color: ink, tool: 'fountain' });
    set(c, 'true copy, 1951', w - 30, 462, typed(13), 'right', faded);
  });
  return 'lease-rider';
}
// The minutes that started the trouble at No. 46, typed by the secretary
// and pinned up at Stop 3. Somebody has written in the margin.
function minutes() {
  lettering('lease-minutes', 380, 500, '#f1e8d2', '#2b2119', (c, w, h) => {
    ground(c, w, h, 2026);
    set(c, 'SHORT LEASE TENANTS’ ASSOCIATION', w / 2, 34, typed(17), 'center', ink, w - 36);
    set(c, 'Special meeting at the Exchange', w / 2, 56, typed(15), 'center');
    set(c, 'Wednesday 14 October 2026', w / 2, 76, typed(15), 'center');
    wrap(
      c,
      'Present: O. Pell (Sec.), T. Dunne, A. Marsh, R. Szabo and 19 members.||3. Storage at No. 46. The joist bay behind the pantry baseboard, let to this Association in 1888, has been used by the mice of No. 46 for storage since April: rice, string, buttons, a subway token. Mr Dunne reported that it blocks hand carriage from Stop 3 to the Exchange when pressure is low. Resolved, 14 to 6: that the mice be offered the bay under the deli case in exchange, and that notice be served if they refuse. Notice served 21 October. No reply.||4. Dues. Mrs Szabo: 31 of 52 paid.',
      22, 112, typed(13), w - 74, 18,
    );
    set(c, 'O. Pell, Sec.', w - 26, 452, typed(15), 'right');
    c.save();
    c.translate(w - 22, 270);
    c.rotate(-pi / 2);
    write(c, 'the deli bay is damp. they know it.  T.D.', -150, 0, {
      who: 'T. Dunne, pressman',
      px: 15,
      color: pencil,
      tool: 'pencil',
    });
    c.restore();
  });
  return 'lease-minutes';
}
// The lamp rota, ruled by hand, with one exchange of weeks written in.
function rota() {
  lettering('lease-rota', 380, 500, '#ede4cc', '#2b2119', (c, w, h) => {
    ground(c, w, h, 1953);
    set(c, 'LAMPS', w / 2, 40, 'bold 26px Georgia', 'center');
    set(c, 'Rota for November', w / 2, 64, 'italic 18px Georgia', 'center');
    set(c, 'Trim, fill and try every lamp on the line,', 22, 96, '15px Georgia');
    set(c, 'the eight at the chutes and the street post', 22, 116, '15px Georgia');
    set(c, 'at No. 48 (door in the base, first Monday).', 22, 136, '15px Georgia');
    const top = 162,
      cols = [22, 140, 272];
    set(c, 'Week of', cols[0], top, 'bold 15px Georgia');
    set(c, 'West, 44–50', cols[1], top, 'bold 15px Georgia');
    set(c, 'East, 45–51', cols[2], top, 'bold 15px Georgia');
    rule(c, 20, top + 8, w - 40);
    const weeks = [
      ['Sun. 1 Nov.', 'Szabo', 'Okafor'],
      ['Sun. 8 Nov.', 'Brandt', 'Hogan'],
      ['Sun. 15 Nov.', 'Marsh', 'Liu'],
      ['Sun. 22 Nov.', 'Reyes', 'Dunne'],
      ['Sun. 29 Nov.', 'Pell', 'Okafor'],
    ];
    weeks.forEach((row, i) => {
      const y = top + 36 + i * 32;
      row.forEach((s, j) => set(c, s, cols[j], y, '16px Georgia'));
      rule(c, 20, y + 10, w - 40, faded, 0.8);
    });
    // Brandt and Reyes have changed weeks.
    for (const y of [top + 68, top + 132]) rule(c, cols[1] - 2, y - 6, 56, blue, 1.6);
    write(c, 'Reyes', cols[1] + 58, top + 66, { who: 'R. Brandt', px: 14, color: blue });
    write(c, 'Brandt', cols[1] + 58, top + 130, { who: 'R. Brandt', px: 14, color: blue });
    set(c, 'Report a dark lamp at the Exchange the same day.', w / 2, 370, 'italic 14px Georgia', 'center');
    set(c, 'Wicks and oil from Mr Hogan, Stop 6.', w / 2, 392, 'italic 14px Georgia', 'center');
    write(c, 'swapped, agreed.  R. Brandt', 40, 436, { who: 'R. Brandt', px: 18, color: blue });
  });
  return 'lease-rota';
}
// The secretary's annual notice, pasted up in the sorting room.
function dues() {
  lettering('lease-dues', 380, 500, '#f0e6cf', '#2b2119', (c, w, h) => {
    ground(c, w, h, 2027);
    set(c, 'NOTICE OF DUES', w / 2, 44, 'bold 26px Georgia', 'center');
    set(c, 'for the year to 12 March 2027', w / 2, 70, 'italic 18px Georgia', 'center');
    rule(c, 24, 84, w - 48);
    const f = '17px Georgia';
    leader(c, 'Holding of one bay', 'four 3¢ stamps', 116, w, f);
    leader(c, 'Each further bay', 'two 3¢ stamps', 142, w, f);
    leader(c, 'Bearers, lampmen, pressman', 'excused', 168, w, f);
    set(c, 'Pay to the Treasurer, R. Szabo, at the', 24, 206, f);
    set(c, 'sorting room under No. 50, Tuesdays and', 24, 228, f);
    set(c, 'Saturdays, 7 to 9 in the morning.', 24, 250, f);
    set(c, 'Members two years behind lose their vote', 24, 284, f);
    set(c, 'at the renewal of the lease in 2035.', 24, 306, f);
    set(c, 'The rent of one peppercorn was tendered', 24, 340, f);
    set(c, 'to the superintendent on 12 March and', 24, 362, f);
    set(c, 'entered in his log. It was not demanded.', 24, 384, f);
    set(c, 'O. Pell, Sec.  ·  1 October 2026', w / 2, 426, 'italic 16px Georgia', 'center');
    write(c, 'Sat. hours suspended 31st (parade)', 40, 466, { who: 'R. Szabo, treasurer', px: 17, color: blue });
  });
  return 'lease-dues';
}
let made;
function papers() {
  made ??= { tariff: tariff(), timetable: timetable(), 0: rider(), 2: minutes(), 6: dues(), 7: rota() };
  return made;
}
// At the foot of each chute, on the two boards either side of the stop's
// name: the tariff on one, the timetable on the other. Chute coordinates.
export function leaseChute(id, end, invert) {
  const p = papers();
  for (const s of [-1, 1])
    print(end + 0.00016, invert + 0.023, s * 0.076, 0.033, 0.044, s < 0 ? p.tariff : p.timetable, pi / 2);
}
// At four stops, a paper of the stop's own pinned to the chamber end wall.
export function leaseChamber(id) {
  const key = papers()[id];
  if (key) print(-0.035, 0.022, 0.1143, 0.027, 0.0355, key, pi);
}
