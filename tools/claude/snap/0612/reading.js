// Cotton bindings, inset page blocks and foil type. The same dimensions drive
// the spine, the boards, the type and the space reserved on the shelf.
import { box, plane, lettering, textures, pi } from './render.js';
export const library = [
  ['The Power Broker', 'Robert Caro', 0x434438],
  ['Just Kids', 'Patti Smith', 0x81332b],
  ['Invisible Cities', 'Italo Calvino', 0x255269],
  ['Here Is New York', 'E. B. White', 0x30453f],
  ['The Street', 'Ann Petry', 0x742b23],
  ['The Mezzanine', 'Nicholson Baker', 0x38304f],
  ['The Borrowers', 'Mary Norton', 0x364d2e],
  ['A Tree Grows in Brooklyn', 'Betty Smith', 0x2e4d46],
  ['Gödel, Escher, Bach', 'Douglas Hofstadter', 0x833622],
  ['Stuart Little', 'E. B. White', 0x174255],
  ['M Train', 'Patti Smith', 0x413544],
  ['The Lonely City', 'Olivia Laing', 0x414932],
  ['From the Mixed-Up Files of Mrs. Basil E. Frankweiler', 'E. L. Konigsburg', 0x6b2923],
  ['The City We Became', 'N. K. Jemisin', 0x372e4a],
  ['Jazz', 'Toni Morrison', 0x36273c],
  ['The House of Mirth', 'Edith Wharton', 0x295640],
  ['A Moveable Feast', 'Ernest Hemingway', 0x70291f],
  ['The Age of Innocence', 'Edith Wharton', 0x784542],
  ['Brown Girl, Brownstones', 'Paule Marshall', 0x2a473b],
  ['The New York Trilogy', 'Paul Auster', 0x274450],
  ['Passing', 'Nella Larsen', 0x60342b],
  ['Washington Square', 'Henry James', 0x4a502c],
  ['Another Country', 'James Baldwin'],
  ['The Bell Jar', 'Sylvia Plath'],
  ['Austerlitz', 'W. G. Sebald'],
  ['The Group', 'Mary McCarthy'],
  ['My Ántonia', 'Willa Cather'],
  ['The Assistant', 'Bernard Malamud'],
  ['The Transit of Venus', 'Shirley Hazzard'],
  ['Netherland', 'Joseph O’Neill'],
  ['Open City', 'Teju Cole'],
  ['A Visit from the Goon Squad', 'Jennifer Egan'],
  ['The Flamethrowers', 'Rachel Kushner'],
  ['The Best of Everything', 'Rona Jaffe'],
  ['The Custom of the Country', 'Edith Wharton'],
  ['The Beautiful and Damned', 'F. Scott Fitzgerald'],
];
// The nine working volumes at each desk are locally bound notebooks,
// contact sheets and reference works. No other household owns the set.
const desks = [
  [
    'Ellison • Bijou',
    'Cue sheets',
    'Matinées',
    'Nitrate stock',
    'Night exteriors',
    'Music rights',
    'Lost & found',
    'The late show',
    'Marquee letters',
    'Sixteen millimetre',
  ],
  [
    'Byrne • Pier 46',
    'Splices',
    'The ebb tide',
    'Catboats',
    'Working sails',
    'Soundings',
    'Oak frames',
    'Riverside piers',
    'Wind diary',
    'Rigging details',
  ],
  [
    'Iris Mora',
    'Cab studies',
    'Grinding pigments',
    'Light in rain',
    'Talking portraits',
    'Market vendors',
    'Blue hour',
    'Painted doors',
    'Lost likenesses',
    'Winter salon',
  ],
  [
    'Bell • workshop',
    'The escapement',
    'Spring sizes',
    'Quartz',
    'Railway time',
    'Longcase clocks',
    'Regulator tests',
    'A day on Mars',
    'Striking trains',
    'Unclaimed watches',
  ],
  [
    'Adler • patterns',
    'Satin linings',
    'Collars',
    'Bias cutting',
    'Summer frocks',
    'Wedding coats',
    'Embroidery',
    'Wool blends',
    'Stage wear',
    'Buttons & clasps',
  ],
  [
    'June Lee',
    'Voicings',
    'Trio book',
    'Night Owl sets',
    'Overtime',
    'On the road',
    'Ballads',
    'The first take',
    'Two left hands',
    'Wedding requests',
  ],
  [
    'A. North • drafts',
    'Last words',
    'A corner table',
    'Cab fare',
    'The borrowed pen',
    'Dancing on air',
    'Street names',
    'Closing time',
    'Chapter seven',
    'Final corrections',
  ],
  [
    'Vega • Rail',
    'Last departures',
    'Night work',
    'The river tunnel',
    'Blind curves',
    'Old Penn Station',
    'Lantern signals',
    'Dining cars',
    'Concourse clocks',
    'Track diagrams',
  ],
];
for (const [author, ...titles] of desks) for (const title of titles) library.push([title, author]);
for (const [author, list] of [
  [
    'Iris • field books',
    'Alizarin|Cadmium|Ochres|Soapstone|Ultramarine|Shell white|Lake red|Broken colour|North windows|Sunday sittings|Still life|The Hudson|Painted steel|Gold leaf|Oil grounds|Brushwork|The figure|Self portraits|Wet pavements',
  ],
  [
    'Adler • swatches',
    'Harris tweed|Velvet|Shantung|Moire|Flannel|Lace|Grosgrain|Seersucker|Linen|Crepe|Chambray|Duck|Organdy|Taffeta|Velour|Twill|Corduroy|Chiffon|Damask',
  ],
]) {
  for (const title of list.split('|')) library.push([title, author]);
}
const cloths = [
  0x384139, 0x9b462f, 0x21454a, 0xbe8f4a, 0x342b34, 0x9d3332, 0x355870, 0x6e7343, 0x4e343a, 0x233747,
  0x7e5242,
];
export function volume(index, x, base, z, w, h, d) {
  const [title, author, cloth = cloths[(index * 7) % cloths.length]] = library[index];
  const id = 'binding' + index;
  if (!textures[id])
    lettering(id, 128, 640, index >= 14 && index % 3 === 1 ? '#271a16' : null, '#ffe4a5', (c, W, H) => {
      c.translate(W, 0);
      c.rotate(pi / 2);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font =
        (index % 3 ? 'bold ' : 'italic ') +
        (title.length > 19 ? '40' : '45') +
        (index >= 14 && index % 4 < 2 ? 'px Arial' : 'px Georgia');
      if (index >= 14 && index % 3 === 1) {
        c.fillStyle = '#fff';
        c.fillRect(68, 8, H - 136, W - 16);
        c.fillStyle = '#000';
      }
      if (index === 12) {
        c.font = 'bold 30px Georgia';
        c.fillText('From the Mixed-Up Files', H / 2, W * 0.216, H * 0.754);
        c.fillText('of Mrs. Basil E. Frankweiler', H / 2, W * 0.482, H * 0.754);
      } else c.fillText(title, H / 2, W * 0.385, H * 0.754);
      c.font = '23px Georgia';
      c.fillText(author.toUpperCase().split('').join(' '), H / 2, W * 0.735, H * 0.7);
      for (const a of [0.068, 0.082, 0.918, 0.932]) c.fillRect(H * a, 3, 3, W - 6);
    });
  const mid = base + h / 2;
  box(x, mid, z - d * 0.5, w * 0.82, h * 0.965, d * 0.945, 0xe3c9a3);
  for (const s of [-1, 1]) box(x + w * 0.45 * s, mid, z - d * 0.5, w * 0.1, h, d, cloth);
  box(x, mid, z - w * 0.073, w, h, w * 0.156, cloth);
  plane(x, mid, z + w * 0.012, w * 0.98, h, 0xffffff, id, 0, 0, 0, 'sign');
  if (index === 8 || index === 1)
    box(x, base + h - 0.006, d * -0.28 + z, w * 0.34, 0.016, d * 0.06, 0xd54b24);
}
