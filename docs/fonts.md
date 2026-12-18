# The hands of Hudson Street

Anything a person on the block wrote is drawn in that person’s handwriting: notes, lists, tags, margins, chalk slates, price cards. Anything they typed is drawn in a worn typewriter face. Printed matter keeps its printing type. The faces ship inside the HTML, so the game needs no font from the player’s machine and no network.

## The faces

Sixteen hands and one typewriter, all from [Google Fonts](https://fonts.google.com). Each is a subset: the Latin letters, figures, accents and signs the game’s texts use, with no hinting.

| Face | File | Designer | Licence | The hand | Who writes in it |
| --- | --- | --- | --- | --- | --- |
| [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie) | ReenieBeanie | James Grieshaber (Typeco) | OFL 1.1 | a fast ballpoint scrawl | Joe Park, Jules, Sal |
| [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do) | NothingYouCouldDo | Kimberly Geswein | OFL 1.1 | hurried, leaning hard | Zoe, June Lee, Dee Ruiz |
| [Zeyada](https://fonts.google.com/specimen/Zeyada) | Zeyada | Kimberly Geswein | OFL 1.1 | quick and educated, half joined | Iris Mora, Mel |
| [Kalam](https://fonts.google.com/specimen/Kalam) | Kalam | Indian Type Foundry | OFL 1.1 | an everyday pen, easy to read | Ari, Asha, Ed Vega (in capitals), Luca (in chalk) |
| [Caveat](https://fonts.google.com/specimen/Caveat) | Caveat | Pablo Impallari | OFL 1.1 | a quick modern hand | Theo, Hal, Gita |
| [Architects Daughter](https://fonts.google.com/specimen/Architects+Daughter) | ArchitectsDaughter | Kimberly Geswein | OFL 1.1 | a draughtsman’s lettering | Clara (in capitals), Kay, Lucy Bell |
| [Cedarville Cursive](https://fonts.google.com/specimen/Cedarville+Cursive) | CedarvilleCursive | Kimberly Geswein | OFL 1.1 | a clerk’s looped cursive | Celeste, Gia, Dot, O. Pell |
| [Playwrite US Trad](https://fonts.google.com/specimen/Playwrite+US+Trad) | PlaywriteUSTrad | TypeTogether | OFL 1.1 | school cursive of the Palmer kind | Ruth Ellison, Artie North, Patrick Carmody, the Auerbachs, E. Morales, Eva |
| [La Belle Aurore](https://fonts.google.com/specimen/La+Belle+Aurore) | LaBelleAurore | Kimberly Geswein | OFL 1.1 | an old looping letter hand | Vera, Mina Adler, Frances Byrne, Dr. Imre Lantos |
| [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker) | PermanentMarker | Font Diner | Apache 2.0 | a felt marker | Rosie (in capitals), Dario, Manny |
| [Just Me Again Down Here](https://fonts.google.com/specimen/Just+Me+Again+Down+Here) | JustMeAgainDownHere | Kimberly Geswein | OFL 1.1 | a tradesman’s pencil | Lou Byrne, Otis, Al, W. Brannigan (in capitals) |
| [Schoolbell](https://fonts.google.com/specimen/Schoolbell) | Schoolbell | Font Diner | Apache 2.0 | a child’s printing | Lou Park and Robin Park |
| [Square Peg](https://fonts.google.com/specimen/Square+Peg) | SquarePeg | Robert Leuschke | OFL 1.1 | tall, fine, sure of itself | Imani, Luis |
| [Solitreo](https://fonts.google.com/specimen/Solitreo) | Solitreo | Nathan Gross and Bryan Kirschen | OFL 1.1 | a slanted pen with old figures | Fern Dalton, Sol Bell |
| [Shadows Into Light](https://fonts.google.com/specimen/Shadows+Into+Light) | ShadowsIntoLight | Kimberly Geswein | OFL 1.1 | tall narrow printing | Sun Park, Bea, Nina, Ellie |
| [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) | PatrickHand | Patrick Wagesreiter | OFL 1.1 | careful separate letters | Mrs Park, Ken |
| [Special Elite](https://fonts.google.com/specimen/Special+Elite) | SpecialElite | Brian J. Bonislawsky (Astigmatic) | Apache 2.0 | a worn manual typewriter | anything typed |
| [Nanum Pen Script](https://fonts.google.com/specimen/Nanum+Pen+Script) | NanumPenScript | Sandoll Communications for NHN | OFL 1.1 | a felt pen; subset to the seven Korean syllables the block writes | Korean words in any hand (a fallback after the writer's own face) |

The table of writers is `residents` and `others` in [src/handwriting.js](../src/handwriting.js), with the reason for each choice beside it: age first (the oldest tenants learned a school cursive, the children print), then trade. A writer who is not in the table takes a hand from the words of the key: a year before 1935 gives an old hand, one before 1975 a mid-century one, a trade gives a tradesman’s, a child gives Schoolbell, and the same key always gives the same hand.

Two faces were tried and dropped: Meddon, a wedding-invitation script, and Zen Kurenaido, which reads as type, not writing.

## Licences

Fourteen faces are under the [SIL Open Font License 1.1](../art/fonts/OFL.txt) and three under the [Apache License 2.0](../art/fonts/Apache-2.0.txt). Both texts are in `art/fonts`, and each font file keeps its own copyright and licence in its name table. None of the faces reserves its name. The files in `art/fonts` are modified versions of the originals: cut down to a subset, hinting removed, and Playwrite US Trad and Caveat fixed at their regular weight.

| Face | Copyright |
| --- | --- |
| Reenie Beanie | Copyright (c) 2010 Typeco |
| Nothing You Could Do, Zeyada, Architects Daughter, Cedarville Cursive, La Belle Aurore, Shadows Into Light | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| Just Me Again Down Here | Copyright (c) 2011 by Kimberly Geswein |
| Kalam | Copyright (c) 2014 Indian Type Foundry (info@indiantypefoundry.com) |
| Caveat | Copyright 2014 The Caveat Project Authors (https://github.com/googlefonts/caveat) |
| Playwrite US Trad | Copyright 2023 The Playwrite Project Authors (https://github.com/TypeTogether/Playwrite) |
| Square Peg | Copyright 1995-2021 The Square Peg Project Authors (https://github.com/googlefonts/square-peg) |
| Solitreo | Copyright 2019 The Solitreo Project Authors (https://github.com/ladinoprojects/solitreo) |
| Patrick Hand | Copyright (c) 2012 Patrick Wagesreiter (mail@patrickwagesreiter.at) |
| Permanent Marker, Schoolbell | Copyright (c) 2010 by Font Diner, Inc. |
| Special Elite | Copyright (c) 2010 by Brian J. Bonislawsky DBA Astigmatic (AOETI) |
| Nanum Pen Script | Copyright (c) 2010 NHN Corporation. Font designed by Sandoll Communications Inc. |

## What is in each file

The hands hold Basic Latin and `¢ £ ° · º ½ ¼ ¾ × ÷ Á É Ó Ö Ø Ñ Ü Ç à á â ä ç è é ê ë í î ï ñ ó ô ö ø ú ù û ü ‘ ’ “ ” – — … • € ′ ″ ↑ ↓` where the face has them. Most have no `′ ″ ↑ ↓`, Playwrite US Trad has no `½ ¼ ¾`, and none has `← → ✓`. The pen in `src/handwriting.js` draws `✓ → ← ↑ ↓` itself. Anything else a face lacks falls through to the browser’s own cursive, which shows as a change of hand in the middle of a word, so keep handwritten texts to these characters or add the character to the subset. The typewriter holds Basic Latin and `¢ ½ ¼ ° § é ’ “ ” — – • …`; the pen types the curly quotes and long dashes as a typewriter would, straight and doubled.

The seventeen files come to 268 KB: 360 KB as base64 rules in the page, and 17 KB more for the two licence texts, which travel in a comment at the end of `index.html`.

## How to remake them

`python3 tools/claude/fonts.py` downloads each face from Google Fonts and writes the subsets into `art/fonts`. It needs `fonttools` and `brotli`. To add a character, add it to `HAND` or `TYPED` in that script and run it. To add a face, add it to `FACES` there, to `faces` in `src/handwriting.js` (with its scale: 0.48 divided by the height of its small letters in em, less if its loops are tall or its letters wide) and to the tables here. Use only faces under the Open Font License or Apache 2.0.

## How they reach the page

`tools/fonts.mjs` turns every `.woff2` in `art/fonts` into a base64 `@font-face` rule, named for its file, with a notice of the licences. `build.mjs`, `tools/claude/build-review.mjs` and `tools/claude/sheets.mjs` put the rules at the head of the page’s style sheet. The page’s loader decodes every face before the game’s code runs, and `inkwell()` in `src/handwriting.js` waits for them again in the first build stage (`src/main.js`): a canvas drawn before its face has loaded would be set in a fallback and keep it.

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

`hand(who, px)` gives a hand about the apparent size of `px` of Georgia: each face is scaled so its small letters stand near 0.48 em, the thin light hands a little more. A key is a resident’s file name in `docs/people`, or any words that name one writer. `px` may be `'#'` for a font template whose `#` is replaced by a number later (`font.replace('#', 14)`); the face’s scale then goes in as CSS `calc()`.

On a canvas made by `canvas()` or `lettering()` in `src/render.js`, `fillText` in one of these fonts does not set type. It writes: the baseline drifts and waves, words sit a little high or low and lean, letters of an unjoined hand shift one by one, the ink thins and is pressed afresh, and pencil, chalk and wax lose what the tooth of the surface takes. It is all drawn from a generator seeded by the text, the writer and the place on the sheet, so a sheet repainted at another size comes out the same, and nothing moves the world’s random numbers. `write()` does the same for a block, wraps it to a width, and can cross a word out, add one above the line with a caret, or underline it.

Every canvas made by `canvas()` (and so `lettering()`) passes through `pen()`, so any `fillText` in a `hand()` or `typed()` font is written; nothing else changes.

`note()`, `pinned()` and `sheet()` in `src/homes/post.js` write styles 0, 3, 4, 6 and 7 by hand (style 6 under a typed heading), type style 1 and print styles 2 and 5. They take the writer as a last argument. Without one, `whose()` in `src/handwriting.js` looks the note’s key up in `notes` (who wrote each note now in the game), then reads a resident’s first name standing alone at the end of the last line, then gives the key a hand of its own. `label()` in `src/block.js`, and with it `paper()`, `paperOnWall()` and `flat()` in `src/printshop.js`, take `'hand:june'`, `'hand:luca:chalk'` or `'typed'` as the font.

## Reading the sheets

`node tools/claude/sheets.mjs name…` paints sheets with the faces loaded, as the game does. A handwritten sheet’s smallest print is measured on the face as drawn, and some hands are narrower than Georgia, so a few keepsake cards and the narrowest notes grew a little (about 1.2 MB at full size in all).
