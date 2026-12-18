// Every picture that hangs on a wall of the block is a piece: a name, a
// size, a family and a painter. Nothing is painted until a wall asks for
// it (hanging.js), and a piece asked for twice is one canvas.
//
//   piece('lorenz', {
//     family: 'math',            // math · pixel · poster · stupid · painted · photo
//     w: 500, h: 640,            // design units (keep the sheet's proportions)
//     px: 260000,                // texels at full size; see art-plan.md for the rule
//     by: 'Agnes Whitlow',       // the artist, if anyone signs it
//     title: 'Butterfly, ink',   // what is pencilled in the margin, if anything
//     edition: '7/30', year: 2019,
//     paint(g, w, h, r) {},      // r: this piece's own generator (kit.js rng)
//   });
//
// A painter must depend only on its arguments and `r`: it runs again each
// time a visitor walks up to the picture and again when they leave.
import { canvas, textures } from '../render.js';
import { rng } from './kit.js';

export const pieces = {};
// Milliseconds each paint took, for anyone measuring (globalThis.artTiming).
const timing = (globalThis.artTiming = {});
export function piece(name, spec) {
  pieces[name] = { family: 'other', w: 400, h: 500, px: 120000, ...spec, name };
  return name;
}
// The texture name of a piece, painting it the first time it is asked for.
export const textureOf = (name) => 'art-' + name;
export function art(name) {
  const p = pieces[name];
  if (!p) return null;
  const id = textureOf(name);
  if (!textures[id])
    canvas(
      id,
      p.w,
      p.h,
      (g, w, h) => {
        const t = performance.now();
        p.paint(g, w, h, rng('art:' + name));
        (timing[name] ??= []).push(+(performance.now() - t).toFixed(1));
      },
      false,
      p.px,
    );
  return id;
}
// Area of a piece's sheet at full size and its bytes on the card with mips.
export const bytesOf = (name) => (pieces[name]?.px ?? 0) * 4 * (4 / 3);
