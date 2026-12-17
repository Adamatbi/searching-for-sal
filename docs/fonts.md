# The hands of Hudson Street

Anything a person on the block wrote is drawn in that person’s handwriting: notes, lists, tags, margins, chalk slates, price cards. Anything they typed is drawn in a worn typewriter face. Printed matter keeps its printing type. The faces ship inside the HTML, so the game needs no font from the player’s machine and no network.

## The faces

Sixteen hands and one typewriter, all from [Google Fonts](https://fonts.google.com). Each is a subset: the Latin letters, figures, accents and signs the game’s texts use, with no hinting.

| Face | File | Designer | Licence | The hand | Who writes in it |
| --- | --- | --- | --- | --- | --- |
| [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie) | ReenieBeanie | James Grieshaber (Typeco) | OFL 1.1 | a fast ballpoint scrawl | Hal Katz, Jules Baptiste, Joe Park, Sal |
| [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do) | NothingYouCouldDo | Kimberly Geswein | OFL 1.1 | hurried, leaning hard | June Lee, Zoe Ruiz, Dee Brooks |
| [Zeyada](https://fonts.google.com/specimen/Zeyada) | Zeyada | Kimberly Geswein | OFL 1.1 | quick and educated, half joined | Iris Bell, Mel Ortiz |
| [Kalam](https://fonts.google.com/specimen/Kalam) | Kalam | Indian Type Foundry | OFL 1.1 | an everyday pen, easy to read | Asha Rao, Ari Gold, Ed Vega (in capitals) |
| [Architects Daughter](https://fonts.google.com/specimen/Architects+Daughter) | ArchitectsDaughter | Kimberly Geswein | OFL 1.1 | a draughtsman’s lettering | Clara Stein (in capitals), Kay Dunn |
| [Cedarville Cursive](https://fonts.google.com/specimen/Cedarville+Cursive) | CedarvilleCursive | Kimberly Geswein | OFL 1.1 | a neat clerk’s cursive | Celeste Ward, Gia Russo, Luca, O. Pell |
| [Playwrite US Trad](https://fonts.google.com/specimen/Playwrite+US+Trad) | PlaywriteUSTrad | TypeTogether | OFL 1.1 | school cursive of the Palmer kind | Ruth Weiss, Artie King, E. Morales |
| [La Belle Aurore](https://fonts.google.com/specimen/La+Belle+Aurore) | LaBelleAurore | Kimberly Geswein | OFL 1.1 | an old looping letter hand | Mina Cho, Vera Kline, Frances Byrne |
| [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker) | PermanentMarker | Font Diner | Apache 2.0 | a felt marker | Rosie Flynn, Dario Costa, Manny |
| [Just Me Again Down Here](https://fonts.google.com/specimen/Just+Me+Again+Down+Here) | JustMeAgainDownHere | Kimberly Geswein | OFL 1.1 | a tradesman’s pencil | Lou Byrne, Otis Reed, W. Brannigan |
| [Schoolbell](https://fonts.google.com/specimen/Schoolbell) | Schoolbell | Font Diner | Apache 2.0 | a child’s printing | Lou and Robin Park, and other children |
| [Square Peg](https://fonts.google.com/specimen/Square+Peg) | SquarePeg | Robert Leuschke | OFL 1.1 | tall, fine, sure of itself | Imani Cole, Luis Vega |
| [Solitreo](https://fonts.google.com/specimen/Solitreo) | Solitreo | Nathan Gross and Bryan Kirschen | OFL 1.1 | a slanted pen with old figures | Sol Adler, Fern Hale, Gita Shah |
| [Shadows Into Light](https://fonts.google.com/specimen/Shadows+Into+Light) | ShadowsIntoLight | Kimberly Geswein | OFL 1.1 | tall tidy printing | Sun Park, Nina Costa, Bea Adler |
| [Meddon](https://fonts.google.com/specimen/Meddon) | Meddon | Vernon Adams | OFL 1.1 | a steel nib of the 1880s | Patrick Carmody, Dr. Imre Lantos, papers before 1935 |
| [Zen Kurenaido](https://fonts.google.com/specimen/Zen+Kurenaido) | ZenKurenaido | Yoshimichi Ohira | OFL 1.1 | careful separate letters | Mrs Park, Ken Sato, Theo Grant |
| [Special Elite](https://fonts.google.com/specimen/Special+Elite) | SpecialElite | Brian J. Bonislawsky (Astigmatic) | Apache 2.0 | a worn manual typewriter | anything typed |

The table of writers is `residents` and `others` in [src/handwriting.js](../src/handwriting.js), with the reason for each choice beside it. A writer who is not in the table takes a hand from the words of the key: a year before 1935 gives an old hand, a trade gives a tradesman’s, a child gives Schoolbell, and the same key always gives the same hand.

## Licences

Fourteen faces are under the [SIL Open Font License 1.1](../art/fonts/OFL.txt) and three under the [Apache License 2.0](../art/fonts/Apache-2.0.txt). Both texts are in `art/fonts`, and each font file keeps its own copyright and licence in its name table. None of the faces reserves its name. The files in `art/fonts` are modified versions of the originals: cut down to a subset, hinting removed, and Playwrite US Trad fixed at its regular weight.

| Face | Copyright |
| --- | --- |
| Reenie Beanie | Copyright (c) 2010 Typeco |
| Nothing You Could Do, Zeyada, Architects Daughter, Cedarville Cursive, La Belle Aurore, Shadows Into Light | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| Just Me Again Down Here | Copyright (c) 2011 by Kimberly Geswein |
| Kalam | Copyright (c) 2014 Indian Type Foundry (info@indiantypefoundry.com) |
| Playwrite US Trad | Copyright 2023 The Playwrite Project Authors (https://github.com/TypeTogether/Playwrite) |
| Square Peg | Copyright 1995-2021 The Square Peg Project Authors (https://github.com/googlefonts/square-peg) |
| Solitreo | Copyright 2019 The Solitreo Project Authors (https://github.com/ladinoprojects/solitreo) |
| Meddon | Copyright (c) 2011 by Vernon Adams |
| Zen Kurenaido | Copyright 2021 The Zen Kurenaido Project Authors (https://github.com/googlefonts/zen-kurenaido) |
| Permanent Marker, Schoolbell | Copyright (c) 2010 by Font Diner, Inc. |
| Special Elite | Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI) |

## What is in each file

The hands hold Basic Latin and `¢ £ ° · º ½ ¼ ¾ × ÷ Á É Ó Ö Ø Ñ Ü Ç à á â ä ç è é ê ë í î ï ñ ó ô ö ø ú ù û ü ‘ ’ “ ” – — … • € ′ ″ ↑ ↓` where the face has them. Most have no `′ ″ ↑ ↓`, Playwrite US Trad has no `½ ¼ ¾`, and none has `← → ✓`. The pen in `src/handwriting.js` draws `✓ → ← ↑ ↓` itself. Anything else a face lacks falls through to the browser’s own cursive, which shows as a change of hand in the middle of a word, so keep handwritten texts to these characters or add the character to the subset. The typewriter holds Basic Latin and `¢ ½ ¼ ° § é ’ “ ” — – • …`; the pen types the curly quotes and long dashes as a typewriter would, straight and doubled.

The seventeen files come to 271 KB, 362 KB as base64 in the page.

## How to remake them

`python3 tools/claude/fonts.py` downloads each face from Google Fonts and writes the subsets into `art/fonts`. It needs `fonttools` and `brotli`. To add a character, add it to `HAND` or `TYPED` in that script and run it. To add a face, add it to `FACES` there, to `faces` in `src/handwriting.js` (with its scale: 0.48 divided by the height of its small letters in em, less if its loops are tall or its letters wide) and to the tables here. Use only faces under the Open Font License or Apache 2.0.

## How they reach the page

`build.mjs` and `tools/claude/build-review.mjs` turn every `.woff2` in `art/fonts` into a base64 `@font-face` rule, named for its file, at the head of the page’s style sheet, with a notice of the licences. `inkwell()` in `src/handwriting.js` loads them all in the first build stage, before any canvas is painted: a canvas drawn before its face has loaded would be set in a fallback and keep it.

## How to write with them

```js
import { hand, typed, write } from './handwriting.js';

c.font = hand('june', 28);            // June Lee, at the size 28px Georgia would be
c.fillText('Back at four. J.', x, y); // written, not set: see below
c.font = hand('luca', 40, 'chalk');   // another tool: pen fountain felt pencil chalk grease crayon
c.font = typed(24);                   // the typewriter
write(c, 'Sift flour once twice.|Walnuts separate.', x, y, {
  who: 'imani', px: 30, width: 420, strike: 'once', insert: 'twice',
});
```

`hand(who, px)` gives a hand the same apparent size as `px` of Georgia: each face is scaled so its small letters stand 0.48 em. A key is a resident’s file name in `docs/people`, or any words that name one writer.

On a canvas made by `canvas()` or `lettering()` in `src/render.js`, `fillText` in one of these fonts does not set type. It writes: the baseline drifts and waves, words sit a little high or low and lean, letters of an unjoined hand shift one by one, the ink thins and is pressed afresh, and pencil, chalk and wax lose what the tooth of the surface takes. It is all drawn from a generator seeded by the text, the writer and the place on the sheet, so a sheet repainted at another size comes out the same, and nothing moves the world’s random numbers. `write()` does the same for a block, wraps it to a width, and can cross a word out, add one above the line with a caret, or underline it.

`note()`, `pinned()` and `sheet()` in `src/homes/post.js` take the writer as a last argument. Without one they look for a resident’s first name in the signature, then in the key, then give the key a hand of its own. `label()` in `src/block.js` takes `'hand:june'` or `'hand:luca:chalk'` as its font.
