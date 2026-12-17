// Handwriting and typewriting for anything a person on the block wrote.
//
//   ctx.font = hand('june', 28);            June Lee's hand at 28 px
//   ctx.font = hand('plumber 1962', 22);    any other writer: the same key
//                                           always gives the same hand
//   ctx.font = typed(24);                   a manual typewriter
//
// A key is a resident's file name in docs/people (june, hal, littlelou) or
// any words that name one writer. Printed matter keeps its printing type.
const faces = ['cursive'];
function pick(who) {
  let h = 2166136261;
  for (const c of String(who).toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return faces[(h >>> 0) % faces.length];
}
export function hand(who, px, style = '') {
  return `${style ? style + ' ' : ''}${px}px ${pick(who)}`;
}
export function typed(px, style = '') {
  return `${style ? style + ' ' : ''}${px}px Courier, monospace`;
}
