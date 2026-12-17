// Cotton bindings, inset page blocks and foil type. The same dimensions drive
// the spine, the boards, the type and the space reserved on the shelf.
import { box, plane, canvas, textures, pi } from './render.js';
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
];
// This is also used at full size by the bookseller.
export function volume(index, x, base, z, w, h, d) {
  const [title, author, cloth] = library[index];
  const id = 'binding' + index;
  if (!textures[id])
    canvas(id, 128, 640, (c, W, H) => {
      c.translate(W, 0);
      c.rotate(pi / 2);
      c.fillStyle = '#ffe4a5';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = (index % 3 ? 'bold ' : 'italic ') + (title.length > 19 ? '40' : '45') + 'px Georgia';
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
