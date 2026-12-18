// The handwriting and typewriter faces, packed into the page.
//
// Every .woff2 in art/fonts becomes a base64 @font-face rule named for its
// file, so the game needs no font from the player's machine and no network.
// build.mjs, tools/claude/build-review.mjs and tools/claude/sheets.mjs
// call this. docs/fonts.md
// names each face, its designer and its licence.
import { readFileSync as read, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../art/fonts');
const notice = `/* Handwriting and typewriter faces from Google Fonts, each cut down to
a subset. Under the SIL Open Font License 1.1 (https://openfontlicense.org):
Reenie Beanie (c) 2010 Typeco. Nothing You Could Do, Zeyada, Architects
Daughter, Cedarville Cursive, La Belle Aurore, Shadows Into Light (c) 2010
and Just Me Again Down Here (c) 2011 Kimberly Geswein. Kalam (c) 2014 Indian
Type Foundry. Caveat (c) 2014 The Caveat Project Authors. Playwrite US Trad
(c) 2023 The Playwrite Project Authors. Square Peg (c) 1995-2021 The Square
Peg Project Authors. Solitreo (c) 2019 The Solitreo Project Authors. Patrick
Hand (c) 2012 Patrick Wagesreiter. Nanum Pen Script (c) 2010 NHN
Corporation, seven Korean syllables only. Under the Apache License 2.0
(https://www.apache.org/licenses/LICENSE-2.0): Permanent Marker and
Schoolbell (c) 2010 Font Diner, Inc. Special Elite (c) 2010 Brian J.
Bonislawsky DBA Astigmatic. Both licences are at the end of this file. */
`;
// A backslash before a line break carries a CSS string on to the next
// line. Bounded lines keep the portable build usable in code editors.
export const fontFaces = () =>
  notice +
  readdirSync(dir)
    .filter((name) => name.endsWith('.woff2'))
    .sort()
    .map(
      (name) =>
        `@font-face{font-family:${name.slice(0, -6)};font-display:block;src:url("data:font/woff2;base64,\\\n${read(
          path.join(dir, name),
        )
          .toString('base64')
          .match(/.{1,3072}/g)
          .join('\\\n')}") format("woff2")}\n`,
    )
    .join('');
// The two licence texts, to travel inside the one file as a comment.
export const fontLicences = () => [read(path.join(dir, 'OFL.txt'), 'utf8'), read(path.join(dir, 'Apache-2.0.txt'), 'utf8')].join('\n\n');
// For the page's loader, before the game's code runs: every face in the
// page is decoded first, so even a sheet painted as a module loads is
// written in its hand. inkwell() in src/handwriting.js waits again, for
// builds made without this line.
export const fontWait = 'await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));';
