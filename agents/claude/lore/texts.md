# Every text in the world of Searching for Sal

An inventory of the writing a player can see in the 3D world: signs, labels, notes, letters, posters, print on objects, screens, chalk and engraving. It was made as input for a rewrite, so each row says what the text is, what it is written on and where, and passes a blunt judgement on it.

## How to read this

**Scope.** Every text drawn in the scene, whether it comes through a canvas (`fillText`, `strokeText`), through a helper that takes text (`label()` in `src/block.js`; `paper()`, `paperOnWall()`, `flat()` and `ink()` in `src/printshop.js`; `sheet()`, `note()`, `pinned()` and `envelope()` in `src/homes/post.js`) or is built from geometry. The 35 keepsake cards are included; their three lines are the last line of each file in `docs/people/`. The last body section lists what the interface says about the world (place names in the heading, the neighbours’ tips, the voices at the door buzzers, prompts), because it is the same writing. Left out: the HTML panels, control hints, the stories in `docs/people/` apart from the keepsake line, and the debug tool `src/report.js`.

**Method.** Read from the source only. The game was not run, so sizes come from the code and nothing here says whether a text can be read in play. Every file under `src/` and `src/homes/` was checked (177 files at this commit, 111 of them cited below; the rest draw no text). Quoted text was checked back against the source by script. Where the code composes a string (a price from a formula, a house number dropped into a template) the row gives it as it would appear.

**Line numbers** are for commit `ba8ed4b`, the head of the branch when this was finished. A cite written `:123` with no path belongs to the file named just before it on the same line. The other inventories in this folder cite `04e3f9b`, one commit earlier. Between the two, cited lines moved only in `src/landings.js` (by −6 to +42), `src/main.js` (by +1), `src/saddles.js` (by +5).

When the file was finished the working tree had no uncommitted change in any cited file.

**Rows.** One table for each place, four columns: `file:line` | the object and where it is | the text | flags. One row for each text, or for a group of closely related texts.

- ⏎ is a line break on the object (the source writes `|`).
- ` / ` separates different objects, or alternatives, that share a row. A slash that belongs to the text keeps the wide spacing it has in the source.
- Runs of spaces are as in the source, where they set the letter spacing.
- `(+N: …)` is the rest of a list that was trimmed to six.
- Round brackets in the text column are remarks, not text in the game.
- Sizes are width × height in the world. “Mouse scale” and “readable only when tiny” mean lettering a few millimetres tall, which the player can read only after shrinking.

**Flags.**

- `SAL`: about Sal, to him or from him. Rows that are only about the film he had a line in, Night Fare, also carry it, marked “(the film)”, so they can be counted either way.
- `LABEL`: names the thing it is attached to where that is self-evident. Prices, shop signs and street signs do not count. Where a real place would carry the same label (a bin lid, an exit sign) the remark says so (“true to life”, “true to a bookshop”), and those are listed apart at the end.
- `PLACEHOLDER`: rows of bars, ruled lines or dots where writing should be.
- `TWEE`: cute, greeting-card or young-adult-novel tone.
- `GOOD`: specific and concrete, worth keeping. Used strictly: words that someone in this world would have written or printed for a reason the player can work out, or a real-world text reproduced with an observant detail. A maker’s mark, a date, a price or a real title alone does not earn it.
- `GENERIC`: could be anywhere.
- `–`: no flag. Functional text that is neither a problem nor an asset.
- A remark in brackets after a flag says which part of the row earns it. A remark standing alone, with no flag in front of it, belongs to a row that earns none but has something wrong or odd about it (a name that disagrees with another text, a text that is never shown).

**Counts.** 692 rows: 639 in the world and 53 in the interface section. Three of the world rows describe text that is defined in the source and never drawn. Flags by row: SAL 94 (17 of them for the film alone), LABEL 34, PLACEHOLDER 15 (11 distinct objects, some seen in several places), TWEE 100, GOOD 146, GENERIC 51. 311 rows carry no flag; 15 of those have a remark in the last column in place of the dash. A row can carry more than one flag.

**Places.** Even numbers are on the west side of Hudson Street, odd numbers on the east: 44 Side B Records, 45 Tiny Town Toys, 46 Hudson Market, 47 Luca’s Pizza, 48 Village Coffee Co., 49 The Night Owl, 50 Lenox Books, 51 Brass & Bell. Each address has a shop, a stair hall, flats on floors 2 to 4, a back yard and a roof.

## Contents

- Hudson Street: roadway, kerbs and sidewalk furniture (27)
- Newsstand, east sidewalk between 47 and 49 (22)
- The Village Gazette late extra (13)
- Café tables on the west sidewalk outside 48 (11)
- Manny’s corner, west sidewalk at the Charles Street end (8)
- People on the street: what they carry (6)
- Payphone, east sidewalk outside 49 (15)
- Sal’s cab 8G47, parked on the west side of the roadway outside 48 (15)
- The other eight parked cars (8)
- Both ends of the block and the streets beyond (8)
- Tree pits, gutters and things dropped on the pavement (28)
- Shopfronts, building fronts and side walls (25)
- 44 Hudson, shop: Side B Records (28)
- 45 Hudson, shop: Tiny Town Toys (18)
- 46 Hudson, shop: Hudson Market (28)
- 47 Hudson, shop: Luca’s Pizza (19)
- 48 Hudson, shop: Village Coffee Co. (21)
- 49 Hudson, shop: The Night Owl (15)
- 50 Hudson, shop: Lenox Books (22)
- 51 Hudson, shop: Brass & Bell (22)
- Street doors, lobbies, stair halls and landings (17)
- Apartments: text that repeats from flat to flat (12)
- 44 Hudson, apartments (over Side B Records) (26)
- 45 Hudson, apartments (over Tiny Town Toys) (22)
- 46 Hudson, apartments (over Hudson Market) (15)
- 47 Hudson, apartments (over Luca’s Pizza) (15)
- 48 Hudson, apartments (over Village Coffee Co.) (18)
- 49 Hudson, apartments (over The Night Owl) (18)
- 50 Hudson, apartments (over Lenox Books) (15)
- 51 Hudson, apartments (over Brass & Bell) (11)
- Keepsake cards (36)
- Back yards (15)
- Roofs (9)
- Below ground (51)
- Text the interface shows about the world (heading, note line, prompts) (53)
- Across the whole set
- The three lists: every PLACEHOLDER item, every LABEL item, the thirty weakest pieces of writing

## Hudson Street: roadway, kerbs and sidewalk furniture

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/street.js:194` | foundry stamp cast on the bonnet of each fire hydrant, two faces each (`hydrant()`; east hydrant / west hydrant) | A. P. SMITH   /   1946 (east) ⏎ O’BRIEN   /   1933 (west) | – |
| `src/street.js:254` | enamel tag and cast line on each hydrant barrel | NYC ⏎ WATER • 1934 | LABEL (a hydrant that says WATER; the date also disagrees with both bonnets) |
| `src/street.js:563` | three cast-iron manhole covers in the roadway, lettering round the rim (`manhole()`, 85 cm across, steam rises from each) | C O N  E D ⏎ N E W   Y O R K / N Y C   S E W E R ⏎ MADE IN INDIA / E C S ⏎ E M P I R E   C I T Y | GOOD |
| `src/street-furniture.js:477` | five small valve-box lids set in the sidewalks (`waterBoxes()`, 16–20 cm) | NYC ⏎ WATER (three lids) / N Y C ⏎ D E P (two lids) | – |
| `src/street-furniture.js:55` | collection plate on the blue mailbox, front and kerb side (`mailbox()`, east sidewalk at the Charles Street end, outside 45) | COLLECTION ⏎ HUDSON & CHARLES ⏎ MON – FRI ⏎ 5:30 PM ⏎ SAT     1:00 PM ⏎ LAST PICKUP | – |
| `src/street-furniture.js:98` | band over the mailbox slot | U.S. MAIL | – |
| `src/street-furniture.js:284` | street-cleaning sign, both faces, on two poles (`publicWorks()`/`regulations()`: west kerb between 44 and 46, east kerb outside 47); broom pictogram | NO PARKING ⏎ 9 – 10:30 AM ⏎ TUES & FRI | – |
| `src/street-furniture.js:125` | second sign on the west pole only | 2 HOUR ⏎ METERED ⏎ 8 am – 7 pm ⏎ MON – SAT | – |
| `src/street-furniture.js:145` | screen of the parking pay station (`munimeter()`, west sidewalk outside 50) | Pay by plate ⏎ HUDSON  105192 ⏎ $5.00 / hr | – |
| `src/street-furniture.js:171` | blue header on the pay station | P ⏎ 105192 | – |
| `src/street-furniture.js:184` | decal low on the pay station | REPORT PROBLEMS ⏎ DIAL 311 | – |
| `src/street-furniture.js:228` | orange sticker on the stripped bicycle frame chained to a hoop (`stripped()`, east sidewalk outside 51) | NOTICE ⏎ 14 DAYS | GOOD |
| `src/street-furniture.js:248` | plate on the two red standpipe connections on the east façades (47 and 51) | FIRE DEPT. ⏎ STANDPIPE | – |
| `src/street-furniture.js:379` | pedestrian signal faces at both crossings (`signalArt()`) | (walking figure, hand and countdown digits drawn as strokes; no words) | – |
| `src/municipal.js:37` | bronze plate bolted to the base of all eight lamp posts (`bulletin()`, 14 × 8 cm) | CITY OF NEW YORK ⏎ BUREAU OF ⏎ GAS & ELECTRICITY ⏎ 1928 | – |
| `src/municipal.js:259` | brass inspection tag hanging inside the hollow lamp post that can be climbed (`lampPedestal(open)`, west sidewalk outside 48; 5 cm, readable only when small) | E. MORALES ⏎ OCT 1953 ⏎ HUDSON LINE OK | GOOD |
| `src/block.js:114` | flyer taped to that same lamp post (texture `flyer`, curled corner) and on the pier beside the door of 46; Sal’s portrait fills the middle | MISSING ⏎ HAVE YOU SEEN SAL? | SAL |
| `src/municipal.js:51` | four tear-off tabs along the bottom of the lamp-post MISSING flyer (two already torn away) | 212 555 0107 | SAL (the number can be dialled at the payphone) |
| `src/municipal.js:25` | handbill taped to the west lamp outside 46 (`handbill0`); drawing of a tortoiseshell cat’s face | Marmalade ⏎ HAVE YOU SEEN HER? ⏎ ANSWERS TO A CAN OPENER ⏎ TORTOISESHELL • 212 555 0169 | TWEE |
| `src/municipal.js:26` | handbill on the west lamp outside 50 (`handbill1`); giant “!” | CURB NOTICE ⏎ ! ⏎ KEEP THE MAIN CLEAR ⏎ PERRY STREET CREW | GENERIC |
| `src/municipal.js:28` | handbill on the northernmost west lamp, outside 50 (`handbill3`); giant pilcrow | PRESS CHECK ⏎ ¶ ⏎ SAT. 11 AM • 49 HUDSON ⏎ Bring your own type | GOOD |
| `src/municipal.js:29` | handbill on the east lamp outside 47 (`handbill4`); giant anchor | BOATS WANTED ⏎ ⚓ ⏎ Early morning crossing ⏎ Pier 46    •    Ask for Lou | – |
| `src/municipal.js:56` | poster on the east lamp at the 47/49 line (`duo`); strip of piano keys | LESSONS ⏎ Piano & cello ⏎ ARI & LUIS ⏎ 48 HUDSON  •  3F ⏎ Beginners welcome | GENERIC |
| `src/municipal.js:82` | foil sticker slapped across the lessons poster, and blowing loose on the west sidewalk (`trioFoil`) | PARK ROW TRIO ⏎ WED   8 PM  •  NIGHT OWL | – |
| `src/municipal.js:31` | handbill on the east lamp outside 49 (`handbill6`, curled); giant “31” | HALLOWEEN ⏎ 31 ⏎ Stitch a swan with Celeste ⏎ FRIDAY   /   48 HUDSON | TWEE |
| `src/municipal.js:30` | handbill on the northernmost east lamp, outside 51 (`handbill5`) | Night Fare ⏎ 37 B ⏎ BACKGROUND CALL 5 PM ⏎ Enter from Charles | GOOD, SAL (the film) |
| `src/municipal.js:27` | handbill seen only as loose litter on the west sidewalk (`handbill2`; `litter()` in `src/life.js:154` scatters 18 sheets drawn from the handbills, the café receipt and the trio sticker) | Reward $50 ⏎ $ ⏎ GREEN WALLET • ID INSIDE ⏎ Leave at Hudson Market | GENERIC |

## Newsstand, east sidewalk between 47 and 49 (`newsstand()` in `src/kiosk.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/kiosk.js:595` | fascia sign over the newsstand (1.3 m wide) | THE  VILLAGE  PRESS   •   OPEN  5 – 7 | GENERIC |
| `src/kiosk.js:127` | strapline printed at the top of all 10 monthly magazine covers (`covers()`, each cover about 23 cm wide, racked three rows deep and on both side panels) | OCTOBER 2026    /    CITY EDITION    •   $4.95 (price runs 4.95, 5.95, 6.95, 7.95 by title) | GENERIC |
| `src/kiosk.js:36` | magazine cover 0, on the rack and the clip line; photo is Sal’s portrait inside a film frame with a red record dot | INDIE WEEKLY ⏎ Night Fare ⏎ On location in the West Village ⏎ Who still shoots 16 mm? ⏎ (in frame, `:152`) 37 B ⏎ TAKE 6 | SAL (the film) |
| `src/kiosk.js:44` | magazine cover 1; art is concentric rings round a dark subway car | NY Almanac ⏎ Forgotten local ⏎ Hudson–Perry, closed since 1962 ⏎ The subway under our feet ⏎ (on the car, `:162`) HUDSON | GOOD |
| `src/kiosk.js:52` | magazine cover 2; art is seven chrysanthemum heads | the borough ⏎ Last blooms ⏎ Fern Dalton draws the block ⏎ Plus eight tiny garden maps ⏎ (band, `:181`) vol. 11 | TWEE |
| `src/kiosk.js:60` | magazine cover 3; art is a chessboard and a knight glyph | ENDGAME ⏎ White to move ⏎ The sisters take the river title ⏎ Twelve problems for Sunday ⏎ ♞ | – |
| `src/kiosk.js:68` | magazine cover 4; art is a pizza seen from above | M O U T H ⏎ Supper at Luca’s ⏎ A second spring for the fig tree ⏎ Pasta for six • Cacio e pepe | – |
| `src/kiosk.js:75` | magazine cover 5; art is a swan silhouette | SIXTH AVE ⏎ Make a swan ⏎ The costume issue ⏎ October 31   •   Walk with us | TWEE |
| `src/kiosk.js:77` | magazine cover 6; art is a ferry at sunset | FIELD NOTES ⏎ Night on the piers ⏎ Ferry crews tell their stories ⏎ A working harbour in pictures | GENERIC |
| `src/kiosk.js:84` | magazine cover 7; art is a clock face | REGULATOR ⏎ A missing jewel ⏎ On the bench with Sol Bell ⏎ Inside the 992 B | GOOD |
| `src/kiosk.js:86` | magazine cover 8; art is a six-frame contact sheet of Sal’s portrait, greyed, one frame ringed in orange | Camera Club ⏎ After the rain ⏎ A contact sheet from Charles St. ⏎ Dee Ruiz develops in her loft | SAL |
| `src/kiosk.js:94` | magazine cover 9; art is a big italic 7 in a frame | Booked ⏎ The long way home ⏎ Chapter seven of The Fare ⏎ Plus a new poem by Ruth Ellison ⏎ 7 | SAL |
| `src/street.js:499` | newspaper front page 0 (`press()`, texture `edition0`): top of two of the four counter stacks, clipped above the change tray, on a side panel, and rolled in the bicycle basket outside 46 | Village Gazette ⏎ NEW YORK      •      OCTOBER 29      •      50¢ ⏎ WHERE DID SAL GO? ⏎ Meter left running on Hudson • Watch missing at 51 | SAL |
| `src/street.js:500` | newspaper front page 1 (`edition1`): rack, clip line, one counter stack, bicycle basket; picture is three music notes | MUSIC WEEK ⏎ NEW YORK      •      OCTOBER 29      •      50¢ ⏎ PARK ROW TRIO ⏎ June Lee talks about the Night Owl | GENERIC |
| `src/street.js:501` | newspaper front page 2 (`edition2`): rack, one counter stack, side panel; picture is a night skyline | WEST SIDE ⏎ NEW YORK      •      OCTOBER 29      •      50¢ ⏎ NIGHT OWL ⏎ Inside the diner that never sleeps | GENERIC (the Night Owl is a jazz club everywhere else in the game, not a diner) |
| `src/street.js:545` | body copy of all three newspaper front pages above: three columns, each a thick bar for a subhead and 20 thin bars of random length | (no words: `fillRect` rows) | PLACEHOLDER |
| `src/kiosk.js:270` | barcode box in the corner of every magazine cover (15 bars) | (bars; a barcode, not stand-in text) | – |
| `src/kiosk.js:470` | price card on each of four boxes of mint rolls on the counter | MINTS ⏎ 25¢ | – |
| `src/kiosk.js:504` | handwritten slip lying on the counter by the coin tray (24 × 16 cm, far too big for a slip) | Manny — saved you ⏎ Sunday’s chess page. ⏎ — Al | GOOD |
| `src/kiosk.js:379` | delivery slip on the pavement among the cut bundle straps, by the newsstand’s foot (13 × 7 cm) | VILLAGE DISTRIBUTION ⏎ 29 OCT     /     04:57 ⏎ HUDSON  •  DROP  18 | GOOD |
| `src/kiosk.js:322` | dropped fare card on the pavement by the straps (`transfer`) | MetroCard ⏎ EXP 10/26    •    112477 | – |
| `src/kiosk.js:337` | scratch-off lottery ticket on the pavement by the newsstand (`lucky`, 9.5 × 13.5 cm) | FIVES ⏎ 15  25  23 ⏎ 12  33  42 ⏎ 31  22  37 (last square still silver) | – |

## The Village Gazette late extra (`gazette()` in `src/gazette.js`, texture `eveningPaper`, a two-page spread)

Seen in four places: held open by the man reading beside the newsstand (east sidewalk), held by Manny at the Charles Street end with the chess page inside, lying on the marble table in Village Coffee (`src/espresso.js:240`, 46 cm wide) and on the floor of the Newsroom flat at 49 (`src/homes/hall.js:645`).

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/gazette.js:37` | masthead, page one | Village Gazette ⏎ THURSDAY    •    OCTOBER 29, 2026    •    NEW YORK    •    LATE EXTRA | – |
| `src/gazette.js:45` | page-one headline and red kicker | Where did Sal go? ⏎ METER LEFT RUNNING ON HUDSON STREET | SAL |
| `src/gazette.js:49` | caption under the page-one photograph (Sal’s portrait) and byline | Cab 8G47 on location today.     Photo by Hal ⏎ By Mel, at the window | SAL |
| `src/gazette.js:54` | lead story, first column | He had one line in Night Fare. “Keep the change.” By take six, even the grips were saying it with him. Then the door of the cab swung open. By the time I got downstairs the seat was empty. | SAL, GOOD |
| `src/gazette.js:59` | lead story, second column | The door was still warm. A small boy in a swan costume was counting the seconds on the meter. He got to a minute and said, “If he takes much longer I’ll have to walk home.” | SAL, TWEE |
| `src/gazette.js:64` | lead story, third column | A runner reported a scatter of pearls at ten to five. One half of a clasp is in the gutter, she said. The other was in the cab. The driver, last seen buying coffee, has yet to claim either one. | SAL |
| `src/gazette.js:67` | second story on page one, red label, head and text | HEIRLOOM WATCH ⏎ Still no word ⏎ Two weeks after a repeater vanished from Brass & Bell, a piece of brass has turned up. It is the third one since Sunday. All three are buttons. The watch strikes minutes. Its owner can identify it by ear. | GOOD |
| `src/gazette.js:74` | masthead, page two | After Five ⏎ THE VILLAGE AT PLAY     •     MUSIC, LETTERS & THE STAGE | TWEE |
| `src/gazette.js:83` | page two, first item (picture is one of the stock apartment prints) | The late set ⏎ Park Row Trio tries a new room. The new drummer is the old pianist and nobody has told the bass. Night Owl. No cover till eight. | – |
| `src/gazette.js:87` | page two, second item | Hold the line ⏎ A film company has borrowed the Charles Street corner. If you live upstairs, check your washing. It may have landed a speaking part. | SAL (the film), TWEE |
| `src/gazette.js:91` | page two, third item | Saturday ⏎ The swans will be in the parade. Their feet have proved too wide for the bus. Join the slow walk to Sixth Avenue. Meet at 48. | TWEE |
| `src/gazette.js:99` | crossword heading; the 7 × 7 grid below it shows clue numbers only (answers WABASH, WATCH, GREEN, SAL, ASTORIA are never drawn) | The Thursday square ⏎ From Sunnyside | – |
| `src/gazette.js:121` | crossword clues | ACROSS    5. Where you lost your good coat, Mel ⏎ DOWN    1. Ohio tributary ⏎ 2. A pocket timekeeper ⏎ 3. Color of that same coat ⏎ 4. Driver on page one ⏎ Answers next Thursday | SAL, GOOD (the green-coat clue is a private message that pays off in Mel’s flat) |

## Café tables on the west sidewalk outside 48 (`outsideCoffee()` in `src/pavement-cafe.js`, `furnishSidewalk()` in `src/sidewalk.js`, `manuscript()` in `src/manuscript.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/sidewalk.js:48` | title bar of the writer’s laptop screen (live texture `chapter`, 32 cm wide; the seated woman types the last three lines over and over, selects them and deletes them) | The Fare   /   Chapter 3 | SAL |
| `src/sidewalk.js:17` | body text on the same laptop screen (`typePage()`) | The last time I saw Sal, he had a pocket full of change and nowhere to go. It was autumn on Hudson. Leaves were collecting by the curb in little drifts of gold. ⏎ “The fare is on me,” he said. “Just tell me a story I haven’t heard before.” ⏎ I got in. He turned down the radio. ⏎ We drove for what felt like hours. And when I finally looked up, we had gone exactly one block. | SAL, TWEE |
| `src/manuscript.js:137` | yellow sticky note on the left of the laptop lid (`postIt`) | Medallion ⏎ 8G47 | SAL |
| `src/manuscript.js:138` | yellow sticky note on the right of the laptop lid | Ask Manny ⏎ about ⏎ Pier 46 | – |
| `src/manuscript.js:29` | legends on the laptop keys (`keyMarks`) | ~1234567890-+= ⏎ ↹QWERTYUIOP[]∖ ⏎ ASDFGHJKL;’↵ ⏎ ↑ ZXCVBNM,./ ↑ ⏎ ⌘❖ ◁△▷ | – |
| `src/manuscript.js:74` | cover of the paperback on the writer’s table, a ring of keys lying on it (`paperback()`, 12.6 × 19 cm; skyline silhouette) | E. B. WHITE ⏎ Here Is ⏎ New ⏎ York | – |
| `src/pavement-cafe.js:173` | handwritten card pinned under the cup on the first café table (`cellistNote`, 24 × 17 cm, blue ink on tan card) | Don’t bring the cello ⏎ Thursday if he’s ⏎ sitting at the bar. ⏎ — R | GOOD |
| `src/pavement-cafe.js:122` | till receipt curling on the first café table (`bill104`, 8 × 15 cm); copies also lie as litter on the west sidewalk (`src/life.js:154`); ends in a barcode | VILLAGE COFFEE CO. ⏎ 48 HUDSON ST. ⏎ NEW YORK, NY ⏎ 29 OCT   16:18   #104 ⏎ CORTADO        4.25 ⏎ CARDAMOM BUN   5.00 ⏎ CASH          10.00 ⏎ CHANGE          .75 ⏎ Thank you, Sal! ⏎ Saturday chess at 10 | SAL |
| `src/pavement-cafe.js:209` | initials scratched into the top of the first and third café tables (`scrawl`, 9 cm) | A + L ’21 | – |
| `src/pavement-cafe.js:189` | newspaper clipping on the third café table beside the sugar jar (`chessCutting`, 20 × 17 cm) | The Village Gazette ⏎ Chess by the Pier ⏎ “The water was the colour of a pawn we’d dropped in the mud on move six.” A gust had taken the white queen and two of Lou’s tournament score sheets. Manny still remembers every move. The match went on without the queen. ⏎ October 18, 2026     •     Continued on 4 | GOOD |
| `src/shops.js:653` | cream lettering on the long green planter box that separates the café tables from the kerb (`cafe()`, 1.4 × 0.4 m) | Village Coffee Co. | – |

## Manny’s corner, west sidewalk at the Charles Street end (`puzzleCorner()` in `src/sidewalk.js`, `pierMatch()` in `src/pier-match.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/sidewalk.js:189` | hand-lettered cardboard sign propped against Manny’s duffel (`mannyNote`, 52 × 29 cm) | Sleeping outside. ⏎ Know of a room for rent? ⏎ Please ask for Manny. ⏎ Thank you, neighbors. | TWEE |
| `src/sidewalk.js:203` | inside left page of the newspaper Manny holds (`chessPage`); a diagram with seven pieces | Chess by the Pier ⏎ White to move • Mate in one | – |
| `src/sidewalk.js:226` | inside right page of Manny’s newspaper | The Sunday Walk ⏎ At eight the paths in the park belong to the dog walkers. By nine, the tables by the river have all been claimed. ⏎ Manny Ortiz brings a spare set. In the box, marbles, dice and a bottle cap for a missing knight. The cap came from a ginger ale shared in a rain delay last May. ⏎ “My grandfather played every Sunday on these very tables,” he tells me. “He never let me win. I wish he’d been around the first time I did.” | TWEE |
| `src/pier-match.js:112` | file and rank marks round the travelling chessboard at Manny’s feet (`pierGrid`) | A B C D E F G H ⏎ 8 7 6 5 4 3 2 1 | – |
| `src/pier-match.js:63` | bottle cap standing in for the white knight on b1 (`ginger`, 2.8 cm) | ♘ ⏎ Ginger ⏎ A L E | – |
| `src/pier-match.js:257` | paper cup on the pavement by the board (`houseCup`) | Village ⏎ Coffee ⏎ on the house | – |
| `src/pier-match.js:274` | cover of the book lying by Manny’s crate (`openings`, 16 × 21 cm) | Winning ⏎ Endings ⏎ ♕ | GENERIC |
| `src/pier-match.js:283` | card used as a bookmark in that book (`flatshare`; the number answers at the payphone) | ROOM TO LET ⏎ Charles St.  •  Call 5–7 ⏎ 212 555 0141 | GOOD |

## People on the street: what they carry (one shared texture, `pocketPrint()` in `src/parcels.js`, six cells; worn or held by the figures built in `src/characters.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/parcels.js:55` | lit screen of the phone held by the man on a cigarette break on the west sidewalk (`makePhone()`, `src/characters.js:544`; 7 × 13 cm): a status bar, a chat title, five message bubbles and an entry field | 5:05                          5G ⏎ NIGHT FARE   •   SET ⏎ Did we get the cab? ⏎ 37B. take six. ⏎ Did you see his face? ⏎ The glove killed me. ⏎ Bring him to wrap. ⏎ Message… | SAL (the film crew talking about him), GOOD (it sounds like a crew chat) |
| `src/parcels.js:75` | printed trip log folded in thirds in Sal’s own shirt pocket (`src/wardrobe.js:286`, 4 cm showing; only readable when he is found, and then barely) | 8G47     •     TRIPS ⏎ 29 OCT   /   SAL ⏎ 15:55    W. 10    CASH ⏎ 16:12    CHARLES    $0 ⏎ 16:25    BREAK | SAL, GOOD |
| `src/parcels.js:39` | printed oval on the brown paper bag carried by the shopper who walks the block (`groceries()`, `src/characters.js:899`) | HUDSON ⏎ M A R K E T ⏎ 46 HUDSON  •  WE DELIVER ⏎ USE ME AGAIN | – |
| `src/parcels.js:46` | label of the tin showing at the top of that bag (`tin()`), beside a baguette and greens | POMODORI PELATI ⏎ SAN MARZANO ⏎ Conserva  •  Napoli ⏎ NET WT 28 OZ | – |
| `src/parcels.js:71` | paper tag on the string of the tea bag in the writer’s cup at the café table (`tea()`, `src/tea.js:50`, 2 × 2 cm) | EARL ⏎ GREY ⏎ BERGAMOT | – |
| `src/parcels.js:83` | sixth cell of the same texture: a pink watch-repair claim check. No figure or object in the tree uses it (shader kind 20 is never assigned), though Ed Vega’s tip mentions “a pink claim check in his teeth” | No. 289 ⏎ BRASS & BELL | SAL (not drawn) |

## Payphone, east sidewalk outside 49 (`callBox()` in `src/payphone.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/payphone.js:248` | header board over the hood (48 × 12 cm) | Telephone | LABEL (true to a real kiosk, but it is the largest text on the object) |
| `src/payphone.js:241` | yellow film-crew sticker on both side panels (23 × 33 cm) | NIGHT FARE ⏎ PROPERTY DEPT. ⏎ 37 B  • HERO | GOOD, SAL (the film) |
| `src/payphone.js:269` | instruction band above the keypad | CALL THE WORLD    /    25¢  LOCAL ⏎ LONG DISTANCE  •  DIAL 1 + AREA CODE | – |
| `src/payphone.js:266` | number plate beside the hook | 212 555 1953 | – |
| `src/payphone.js:168` | keypad legends (`dialPad`) | 1 ⏎ 2 ABC ⏎ 3 DEF ⏎ 4 GHI ⏎ 5 JKL ⏎ 6 MNO ⏎ 7 PQRS ⏎ 8 TUV ⏎ 9 WXYZ ⏎ * ⏎ 0 OPER ⏎ # | – |
| `src/payphone.js:280` | card under the keypad; it is the game’s own instruction for the dialling puzzle | Use last four digits for local calls ⏎ * clears   •   # ends | (tutorial text dressed as a phone card) |
| `src/payphone.js:261` | coin plate by the slot | Local 25¢ ⏎ 5 • 10 • 25 ⏎ U.S. COINS | – |
| `src/payphone.js:262` | plate over the coin-return flap | RETURN | LABEL (true to life) |
| `src/payphone.js:76` | subway token lying inside the coin return, lettering round the rim (`tokenPress`, 2.3 cm; the same token texture turns up in the rain-gallery shrine, the Perry booth, the market pavement and a tree pit) | NEW YORK CITY • GOOD FOR ONE FARE • | – |
| `src/payphone.js:92` | folded slip of paper standing in the coin return, readable only at 8 mm (`coinMessage`, 2.6 × 2 cm) | If you can read this, ⏎ try the third grate ⏎ at :54 past the minute. | (a hint addressed to the player rather than to anyone in the story) |
| `src/payphone.js:159` | spoken reply shown in the note line when 0107 (the number on the MISSING flyer) is dialled | A recording clicks on. “Sal here. Try me at the pier after six.” | SAL, GENERIC |
| `src/payphone.js:160` | reply for 0141 (the ROOM TO LET card in Manny’s book) | “It’s the single room, up three flights. I’ll hold it for Mr Ortiz till seven.” | GOOD |
| `src/payphone.js:161` | reply for 0169 (the lost-cat handbill) | A can lid rattles. Someone whispers, “She’s home.” | TWEE |
| `src/payphone.js:162` | reply for 1953 (the phone’s own number and the date on the lamp-post tag) | “Hudson line. Test complete.” A train passes in the background. | GOOD |
| `src/payphone.js:212` | note line for a wrong number or an unfinished one | A hollow ring. The line clicks off. ⏎ Dial tone. | – |

## Sal’s cab 8G47, parked on the west side of the roadway outside 48 (`car()` in `src/street-cars.js`, `cabTrim()`/`taximeter()`/`documents()` in `src/livery.js`, `roofLight()` in `src/fascia.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/fascia.js:33` | amber roof light (`cabRoof0`, 78 cm wide) | TAXI ⏎ 8G47 ⏎ OFF DUTY (number and legend in both end panels) | SAL |
| `src/street-cars.js:665` | lettering on both front doors, with a round medallion badge (`:317`) | N.Y.C. TAXI ⏎ T | – |
| `src/street-cars.js:680` | strip of camera tape on the driver’s door (10 × 2 cm) | NIGHT FARE    37B | SAL (the film) |
| `src/street-cars.js:462` | number plates, front and rear (`registration()`) | NEW YORK ⏎ 8G47 ⏎ TAXI | – |
| `src/livery.js:270` | live taximeter display on the dash (`runningFare`, 21 × 8 cm); the fare starts at $32.40 and climbs 70¢ every 46 seconds | 8G47  •  FARE ⏎ $32.40 … ⏎ (for six seconds after “Check meter”) PREV. TRIP  •  CASH ⏎ 15:55 | SAL |
| `src/livery.js:300` | receipt that prints out of the meter when it is checked (`cabReceipt`, 8 × 13 cm) | 8 G 4 7 ⏎ 29 OCT ⏎ 15:55 ⏎ CASH ⏎ 16:12 ⏎ CHARLES ⏎ UNIT 37B | SAL, GOOD |
| `src/livery.js:335` | note line when the meter is checked | Last paid trip at 3:55. The meter’s been running since the 4:12 take on Charles. | SAL |
| `src/livery.js:134` | hack licence propped on the dash, with Sal’s face (`salPermit`, 26 × 14 cm) | NYC   TLC ⏎ TAXICAB DRIVER ⏎ SALVATORE ⏎ C.   •   8G47 ⏎ 29 OCT 2026 ⏎ S.  Caruso (signature) ⏎ TLC (round stamp) | SAL |
| `src/livery.js:113` | fare card on the inside of both rear doors (`fareRules`) | NYC  TAXI ⏎ METERED FARE ⏎ $3.00 ⏎ + 70¢ ⏎ INITIAL FARE ⏎ PER 1/5 MILE ⏎ TOLLS AND SURCHARGES EXTRA ⏎ PLEASE TAKE YOUR RECEIPT | – |
| `src/livery.js:180` | sticker on the passenger side of the partition (`partitionFare`) | BUCKLE UP ⏎ FOR YOUR SAFETY ⏎ NO SMOKING ⏎ LOST ITEM?  CALL 311 | – |
| `src/livery.js:166` | map card on the partition and the seat-back screen (`taxiRoute`: a tilted outline of Manhattan with a street grid) | NYC ⏎ HUDSON | – |
| `src/livery.js:172` | card reader on the partition (`reader`) | SWIPE CARD | – |
| `src/cabin.js:198` | radio display in the dash (`tuner`; every car has the same one) | 93.9 ⏎ WNYC ⏎ 5:05 | – |
| `src/livery.js:451` | letters embroidered on the navy baseball cap on the cab’s rear shelf, built from orange rods (`cap()`) | NY | – |
| `src/livery.js:72` | registration and inspection stickers inside the windscreen of every car (`autoDecal0–2`; each ends in a barcode) | NEW YORK STATE ⏎ 01 ⏎ 27 ⏎ REGISTRATION / N.Y.   •   INSPECTED ⏎ 10 ⏎ 27 (26 on the ticketed car) ⏎ SAFETY   /   EMISSIONS | – |

## The other eight parked cars (`src/curb.js`, `src/street-cars.js`, `src/livery.js`, `src/wheels.js`, `src/drivetrain.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/curb.js:6` | number plates (`registration()`, `src/street-cars.js:462`): dark estate ahead of the cab, red coupé, second taxi, film-unit wagon, ivory car, green car, silver car, navy car | NEW YORK ⏎ N62 9K8 / MV 926 / 2S41 / GHO 98 / BGY 42 / DUR 5171 / CLP 1332 / CP 15T ⏎ EMPIRE STATE (TAXI on 2S41) | – |
| `src/fascia.js:41` | roof light of the second taxi, east side of the roadway outside 51 (`cabRoof1`) | TAXI ⏎ 2S41 ⏎ N.Y.C. | – |
| `src/livery.js:92` | orange parking-ticket envelope under the wiper of the dark estate car parked ahead of the cab (`noStanding`) | CITY OF NEW YORK ⏎ PARKING ⏎ VIOLATION ⏎ PLEASE READ BOTH SIDES ⏎ KEEP THIS ENVELOPE ⏎ NO STANDING ⏎ STREET CLEANING ⏎ 10 / 27 / 26    9:42 AM | GOOD |
| `src/livery.js:190` | bumper sticker on the same estate car (`communityRadio`) | WNYC ⏎ 93.9 FM | – |
| `src/livery.js:194` | bumper sticker on the green car outside 50 (`heartNY`) | I ♥ NY | GENERIC |
| `src/street-cars.js:486` | shipping label, three copies, on the fibre film case strapped to the roof of the unit wagon at the Charles Street end (`negativeCase()`, `returnPrint`) | BIJOU   /   PRINT  2 ⏎ R. ELLISON  •  44 HUDSON ⏎ NIGHT FARE    B / 37 ⏎ DO NOT X-RAY     •     RETURN TO BOOTH | GOOD, SAL (the film) |
| `src/wheels.js:195` | moulded lettering round every tyre sidewall (`moulded`) | HUDSON ⏎ 225 / 55  R17 ⏎ 98 V     •     M + S ⏎ ALL SEASON ⏎ STEEL BELTED RADIAL ⏎ DOT   HF7   0825    TUBELESS | – |
| `src/drivetrain.js:51` | garage sticker beside the sump plug under the cab and under the leaking estate car (`oilNotice`, 15 × 4 cm, only seen from below) | 10 W 30     •   5 QT ⏎ SERVICE   09 / 26 | – |

## Both ends of the block and the streets beyond (`src/ends.js`, `src/skyline.js`, `src/neighbors.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/skyline.js:43` | green street-name blades on the signal masts at both corners (`streetBlades()`, both faces) | Perry St / Hudson St (north corner) ⏎ Charles St / Hudson St (south corner) | – |
| `src/ends.js:118` | orange signboard on the barricade at the north (Perry) end (1.6 m wide) | WATER MAIN WORK ⏎ ROAD CLOSED | – |
| `src/ends.js:156` | dark signboard on the barricade at the south (Charles) end, facing the block | QUIET  •  ROLLING ⏎ NIGHT FARE | SAL (the film) |
| `src/ends.js:67` | stencil on alternate barrier sections at the south end | HUDSON    •    LOCATION UNIT | – |
| `src/ends.js:141` | stencils on the five camera cases stacked on the east sidewalk at the south end (`cases()`; three of the five say PRIME SET) | C • 05  /  PRIME SET ⏎ B • 02  /  BATTERIES ⏎ A • 11  /  CAMERA | GOOD |
| `src/ends.js:172` | clapper slate lying on a camera case (`scene37`, 37 × 22 cm) | NIGHT FARE   /   16 MM ⏎ SCENE 37B     TAKE 6 ⏎ SAL LEAVES THE METER ON | SAL (a slate carries numbers; the third line is plot summary written for the player) |
| `src/neighbors.js:292` | fascia of the tavern on the far corner beyond the barrier (`whiteHorse()`, 10 m wide), and its hanging corner sign (`:306`) | WHITE   HORSE   TAVERN ⏎ WHITE ⏎ HORSE ⏎ TAVERN | GOOD (a real place, the only one) |
| `src/skyline.js:205` | fascias of sixteen shops on the cross streets beyond the barriers (`display()`, scenery, cannot be reached) | MONTROSE   •   BAKERY ⏎ ORCHARD   HARDWARE ⏎ PERLA    TRATTORIA ⏎ FULTON    OPTICAL ⏎ PAPER    &    INK ⏎ HARBOR   CLEANERS ⏎ … 16 in all (VILLAGE ANTIQUES, BROOME FLORAL, PETIT DÉJEUNER, SANTOS FRAMING, DOROTHY’S PIES, EDWARDS PHARMACY, BOULEVARD PRINT, M. TSUI • TAILOR, THE LAST WORD, PRIMROSE WINES) | GENERIC (HARBOR CLEANERS is the one name that recurs indoors, on two cleaner’s tickets) |

## Tree pits, gutters and things dropped on the pavement

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/october.js:161` | plant marker stuck in the basil pot, tree bed on the west sidewalk outside 48 (`pot()`) | BASIL ⏎ sweet • May 11 | LABEL (a marker naming a basil plant; the sowing date is the only part that earns its place) |
| `src/october.js:233` | card on a stake in the daffodil bed, west sidewalk outside 44 (`bulbs()`) | BULBS • OCT 28 ⏎ please don’t dig! ⏎ Ruth, 2F | TWEE (the exclamation mark does it; the date and the flat number are good) |
| `src/october.js:245` | brown paper bulb bag lying in the same bed (11.5 cm) | THE DAFFODIL PROJECT ⏎ New Yorkers for Parks ⏎ 10   NARCISSUS   2026 | GOOD |
| `src/october.js:264` | fare card among the cut bundle straps in the tree bed by the newsstand, east sidewalk outside 47 (`straps()`/`farecard()`, 8.6 × 5.4 cm); a torn corner of the same card is woven into the sparrow’s nest in the bed outside 51 (`:419`) | MetroCard ⏎ EXPIRES  11/30/20     0362418 | GOOD |
| `src/october.js:283` | scratch-off ticket beside the fare card (6 × 7 cm; two of nine squares unscratched) | Lucky Five ⏎ 27  2  7 ⏎ 11  3  9 ⏎ 16  4  14 | GENERIC (second lottery ticket within three metres; the newsstand has FIVES) |
| `src/october.js:436` | paper boat folded from a flyer, afloat on the puddle in the tree bed on the east sidewalk outside 45 (`skiff()`/`paperBoat()`, 15 cm long) | Tiny Town ⏎ THE  HUDSON  TOY  LIBRARY ⏎ Bring one • borrow one • Saturdays at ten ⏎ 45 HUDSON STREET   •   NYC | TWEE |
| `src/market-day.js:88` | stencil on both ends of the pumpkin crate, west sidewalk outside 44 (`delivery()`, 37 × 5.5 cm) | TACONIC  •  NY  —  LOT 14 | – |
| `src/market-day.js:102` | stencil on the front slat of the same crate (58 × 6 cm) | KINDERHOOK    10.26 | – |
| `src/market-day.js:117` | card pinned to the crate (25 × 14 cm) | PIE PUMPKINS ⏎ 3 for $10 | LABEL (a price card, which is fine, but half of it tells you the pumpkins are pumpkins) |
| `src/market-day.js:249` | seed catalogue cover among the spilled mail by the southern hydrant, west sidewalk outside 46 (`almanac()`, 12.6 × 17.3 cm; eight daisy heads) | FIELD SEEDS ⏎ Autumn planting ⏎ (address label) FERN DALTON ⏎ 46 HUDSON ST  FL 4 ⏎ OCT 2026      10014 | GENERIC (title and strapline; the address label is fine) |
| `src/market-day.js:290` | window envelope in the spilled mail (`letters()`, 18 × 9.6 cm) | JURY DIVISION    •   60 CENTRE ST ⏎ JULES    /    46 HUDSON  3F ⏎ CHANGE OF DATE ENCLOSED | (a court does not address a juror by first name only) |
| `src/market-day.js:305` | utility envelope in the spilled mail | CON EDISON   /   PLEASE FORWARD ⏎ LOU BYRNE   •   45 HUDSON ST ⏎ ACCOUNT 04-351-43 | – |
| `src/market-day.js:320` | invitation card, one loose and a banded packet of 14, in the spilled mail (13.8 × 9.5 cm) | PARK ROW TRIO ⏎ THE NIGHT OWL   8 PM ⏎ Wednesday • November 4 | – |
| `src/market-day.js:335` | returned envelope in the spilled mail | RETURN SERVICE REQUESTED ⏎ Brass & Bell  •  51 Hudson St ⏎ New York, NY 10014 | – |
| `src/market-day.js:354` | postage stamp on three of the envelopes (1.4 cm; the cancellation is three 3D bars, a postmark not text) | USA ⏎ FOREVER | – |
| `src/curios.js:81` | price tag on the rosemary pot in the front basket of the bicycle, west sidewalk outside 46 (`onBicycle()`, 11 × 6 cm) | ROSEMARY ⏎ $4.50 | LABEL (price fine; the plant name is not needed) |
| `src/curios.js:129` | folded pocket map in the bicycle basket (`pocketMap`, 17 × 32 cm): five coloured lines with station dots and 15 ruled grid bars | Subway Map | LABEL (a subway map titled Subway Map; no station is named, the lines carry dots only) |
| `src/curios.js:159` | shop sticker on the bicycle’s seat tube (10.6 × 3.5 cm) | WEST VILLAGE CYCLES ⏎ BLEECKER ST | – |
| `src/curios.js:236` | brass survey disc set in the sidewalk beside the west hydrant (`benchmark()`, 9.5 cm across; the east hydrant gets a blank disc) | NYC TOPOGRAPHICAL BUREAU  •  DO NOT DISTURB  •  (round the rim) ⏎ ELEV ⏎ 14.2 FT | GOOD |
| `src/sweepings.js:127` | hopscotch grid chalked on the east sidewalk outside 45 (`chalk()`, 1 × 2.5 m) | 1 2 3 4 5 6 7 8 9 (one per square) ⏎ L + R (in the arc at the top) | TWEE (initials joined by a plus sign; the second such pair on the block, see D + N) |
| `src/sweepings.js:171` | engraved silver cuff link in the east gutter outside 47, readable only when tiny (`link()`, 12 × 6 mm) | S.B. | GOOD |
| `src/sweepings.js:251` | crown cap in the west gutter outside 46 (2.4 cm) | UPTOWN ⏎ ROOT BEER | – |
| `src/street-secrets.js:55` | clasp tag on the broken string of pearls in the gutter beside the red coupé (`pearls()`, 4 × 2 mm) | D   +   N | TWEE (initials joined by a plus sign again) |
| `src/street-secrets.js:71` | paper tape on the film can under the location unit’s wagon at the Charles Street end (`offcut()`, 2.7 × 1.4 cm); 21 frames of unwound workprint show a hand passing a red glove through a cab window, no words | NIGHT FARE ⏎ B 37 / 6 | SAL (the film) |
| `src/change.js:45` | coins: three dies used for the loose change in the newsstand tray (`src/kiosk.js:484`) and the payphone coin return (`src/payphone.js:85`), each about 1.8 cm | LIBERTY ⏎ 1986 ⏎ IN GOD ⏎ WE TRUST / UNITED STATES OF AMERICA ⏎ ONE DIME ⏎ E  PLURIBUS   UNUM / E PLURIBUS UNUM ⏎ ONE ⏎ CENT ⏎ UNITED STATES ⏎ OF AMERICA | – |
| `src/trim.js:79` | three stickers on the left pier of the Hudson Market shopfront at 46 (13 × 15 cm each) | WEST SIDE ⏎ Jazz Night ⏎ 8 PM / Taxi ⏎ 8G47 / LOST ⏎ KEYS | SAL, GENERIC (a sticker that says only Taxi and Sal’s medallion; LOST KEYS with no number to call) |
| `src/clockpost.js:34` | dial of the sidewalk clock, both faces, east sidewalk outside 51 (`sidewalkClock()`) | AUERBACH ⏎ NEW YORK ⏎ No.  0764 ⏎ 1 … 12 | – |
| `src/clockpost.js:69` | cast plate on both sides of the clock’s base | BRASS & BELL ⏎ HUDSON  ST. | – |

## Shopfronts, building fronts and side walls

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/shopfronts.js:635` | fascia sign over 44, on a blue awning box (`fascia()`) | SIDE B RECORDS | – |
| `src/shopfronts.js:600` | projecting blade sign at 44: a black disc with a red label (`blade()`) | B | – |
| `src/shopfronts.js:655` | fascia sign over 45 | TINY  TOWN ⏎ Toys | TWEE (shop name) |
| `src/block.js:376` | striped awning valance over 46 (`awning()`) | H U D S O N   M A R K E T | – |
| `src/shopfronts.js:564` | vertical neon blade sign at 46, one letter per panel, the R on a flickering relay (each letter 57 × 53 cm) | M ⏎ A ⏎ R ⏎ K ⏎ E ⏎ T | – |
| `src/block.js:330` | gilt panel in the window of 46, street side (`retail()`, 106 × 73 cm) | HUDSON  •  46 ⏎ Provisions since 1958 ⏎ Daily   7 am – 10 pm | – |
| `src/block.js:348` | the back of the same panel, read from inside the shop | For neighborhood delivery ⏎ ask for Benny | GOOD |
| `src/block.js:364` | number plate on the left pier of 46, above the MISSING flyer (39 × 25 cm) | 46 | – |
| `src/block.js:94` | chalkboard A-frame outside 46 (`menu` texture, placed at `src/shops.js:134`, 61 × 87 cm) | HUDSON ⏎ MARKET ⏎ —  ✦  — ⏎ FALL PRODUCE ⏎ Macouns   $2 / lb ⏎ Sugar pumpkins ⏎ Cider • hot or cold ⏎ Mums   2 for $9 ⏎ ~ From Red Hook ~ | GENERIC (the shop’s name fills the top third of its own board; “FALL PRODUCE”; tildes round “From Red Hook”) |
| `src/shopfronts.js:701` | fascia sign over 47, drawn twice for a drop shadow | Luca’s ⏎ P I Z Z A | – |
| `src/shopfronts.js:734` | gold lettering on the red awning valance at 47 | L U C A ’ S    •    E S T.  1 9 6 7 | – |
| `src/shopfronts.js:743` | red neon box sign in the window of 47 (1.4 m wide) | P I Z Z A | – |
| `src/shopfronts.js:751` | fascia sign over 48 | Village Coffee Co. | GENERIC (shop name) |
| `src/shopfronts.js:802` | neon fascia letters over 49; the blade sign beside it is a neon owl with blinking eyes and no words | T H E   N I G H T   O W L | – |
| `src/shopfronts.js:822` | fascia sign over 50 | L E N O X   B O O K S | – |
| `src/shopfronts.js:583` | hanging blade sign at 50 | LENOX ⏎ B O O K S | – |
| `src/shopfronts.js:820` | small stone tablet at the left end of 50’s fascia, naming the building (1 m wide) | THE PERRY | – |
| `src/shopfronts.js:835` | fascia sign over 51 | BRASS  &  BELL | – |
| `src/shopfronts.js:858` | gilt-framed card hung in the window of 51 (87 × 49 cm) | CLOCKS GO BACK ⏎ SUNDAY   2 AM ⏎ We’ll set yours free | GOOD |
| `src/shopfronts.js:37` | mosaic threshold in each shop doorway naming an earlier tenant (`threshold()`, one per address 44–51) | O’SHEA  DRY  GOODS / RUGGIERO  •  PANE  •  1921 / H M    1 9 5 8 / F. FERRARA  ·  BARBER  1899 / A. SCHULTE   TOBACCO / THE  NIGHT  OWL   •   1933 (+2: DRUGS    ✦    SODA / J. AUERBACH  •  WATCHES  •  DIAMONDS) | GOOD |
| `src/shopfronts.js:107` | older tile showing through a broken corner of the terrazzo threshold at 46 | H. LUTZ · GROCER | GOOD |
| `src/shopfronts.js:212` | cast foundry plate at the foot of both iron piers at 44 (`pier()`, 28 × 15 cm) | J.B. & W.W. CORNELL ⏎ IRON WORKS ⏎ N.Y. | GOOD |
| `src/facades.js:304` | name and date frieze under the cornice of the two tall fronts, 44 and 47 (3 m wide, 13 m up) | THE CARMODY   •   1888 / THE FERRARA   •   1899 | – |
| `src/returns.js:142` | faded painted wall signs high on the side walls of the four corner buildings (`returns()`, 5.2 m wide, about 9–10 m up): 44 and 45 face Charles Street, 50 and 51 face Perry Street | O’SHEA’S ⏎ D R Y   G O O D S / RUGGIERO ⏎ BREAD   •   CAKES / DRUGS ⏎ S O D A   —   C I G A R S / A. AUERBACH ⏎ WATCHES   •   CLOCKS | GOOD (but the doorstep at 51 says J. Auerbach and this wall says A. Auerbach) |
| `src/returns.js:100` | strip over the side service door of the four corner buildings (`service()`, 134 × 16 cm) | RECEIVING     •     44 / RECEIVING     •     45 / RECEIVING     •     50 / RECEIVING     •     51 | – |

## 44 Hudson, shop: Side B Records (`records()` in `src/interiors.js`, `sideB()` in `src/side-b.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/interiors.js:513` | painted board high on the back wall (3.3 × 0.44 m) | S I D E   B   •   S T E R E O | – |
| `src/sleeves.js:5` | record sleeves (`pressings()`/`sleeve()`, texture `LPjackets`): 141 covers in 11 layouts, each pairing one of 44 artist names with one of 33 titles, shown face-out on both wall racks, at the front of every bin, on the counter, in the dollar crate and pasted on the notice board (32 cm square) | artists: June Lee Trio / Santos & Grey / The Crossings / V. Roche / Ruby Briggs / Asha Sen (+38: NEW SUNS, Carl Wright, Katsuo, FIFTH STOP, The Crowd, DANIEL HART, Bocas, Cecilia Moss, Those on Foot, The Loose Ends, Jim West, Joan L., His Orchestra, Elsa Porter, Victor Cruz, BLEED, Inside Stoop, Archie Paine, Cecil Coe, Ben & Francis, Leroy Eck, THE SIXTH, DELIA, The Grey Skies, Lloyd Davis, Mighty Lark, LUANNE, Lee Hyde, Clara Hughes, Wednesday Club, Nat Pinto, VERA V, Red Weather, Elias Shaw, THREE DOTS, DARLING!, Nana Wood, DIANA MCNEILL) | GENERIC (a phone book of plausible names; “His Orchestra” with no leader is the only joke) |
| `src/sleeves.js:51` | the 33 album titles on those sleeves | Night Owl / CANAL / Tomorrow / HERE NOW / Daybreak / Where? (+27: LIMITS, LIFE, Still Water, POLAR, PEARL, CITY SONG, LUNCH, Horizon, Echoes, A. TRAIN, MIDTOWN, Quiet, ECHO BAY, BOTH WAYS, Cielo, LOVESICK, UNDER, OCTOBER, Sing!, KING RIVER, SWIM, GIRL, OCEAN, SEVEN, TAPES, Globe, UNITY) | GENERIC (one-word mood titles: LIFE, Quiet, OCEAN, Horizon) |
| `src/sleeves.js:265` | price sticker in the corner of every sleeve | 33 (sleeve 0, June Lee Trio “Night Owl”) / 4.99 … 20.99 on the rest | – |
| `src/side-b.js:74` | divider tabs standing in the record bins (`bin()`, 17.5 × 4 cm), 22 genres | LATIN / SOUL • R&B / JAZZ  A–H / JAZZ  I–Z / DUB / BLUEGRASS (+16: BLUES, NEW WAVE, 60s / 70s, VOCAL, HOUSE, CLASSICAL, ROCK  A–L, ROCK  M–Z, HIP HOP, FOLK, PUNK, IMPORTS, GOSPEL, FILM, COUNTRY, LOCAL) | – |
| `src/side-b.js:209` | strip sign on the front of each of the four bin units | NEW ARRIVALS / LPs    /    SOUL    /    BLUES / 7″   SINGLES / STAFF PICKS     /     $5 | – |
| `src/side-b.js:220` | six yellow staff-pick cards clipped to the centre-aisle bins (26 × 11 cm) | A dance floor filler ⏎ Ask for the B side / MINT MONO ⏎ no holds / June Lee Trio ⏎ Track 3 — Night Owl / Sal played this song ⏎ at his wedding / Local pressing ⏎ only 200 copies / Sounds better loud ⏎ ask us for headphones | SAL, TWEE (the wedding card; “Sounds better loud” is filler; “MINT MONO / no holds” is the only one that sounds like a record shop) |
| `src/side-b.js:172` | yellow shelf-talkers on the wall racks (one in seven slots) | USED  •  VG+ | – |
| `src/side-b.js:194` | sign on the cabinet under the right-hand wall rack | C A S S E T T E S    /    D A T    /    D U B S | – |
| `src/side-b.js:236` | orange sign hung from the ceiling over the centre aisle (94 × 25 cm); its back (`:648`) carries the second text | JUST IN   $5 / 45s  •  B SIDES | – |
| `src/side-b.js:259` | fascia of the hi-fi stack by the back wall (`hiFi()`, 73 × 13 cm): two meters and a tuner band | VU ⏎ VU ⏎ Hudson ⏎ STEREO  830 | – |
| `src/side-b.js:368` | strip on the dollar crate on the floor (`dollarCrate()`, 49 × 5 cm) | $1    ALL SALES FINAL | – |
| `src/side-b.js:385` | four price stickers stuck one over another on a sleeve in that crate (8 × 4 cm) | $28 / $12 / $4 / $1.99 | – |
| `src/side-b.js:409` | ticket stub on the floor inside the dollar crate, readable when small (10 × 5 cm) | FILLMORE EAST ⏎ APR  5   1968   •   $3.50 | GOOD |
| `src/side-b.js:440` | service label on the back of the valve amplifier on the repair stool (`amplifier()`, 33 × 5 cm) | LEFT CHANNEL   /   TEST 2 | – |
| `src/side-b.js:492` | guitar pick lying on the repair stool (1.9 cm) | B-SIDE ⏎ ’79 | – |
| `src/side-b.js:505` | yellow poster on the notice board on the back wall (`tickets()`, 70 × 42 cm) | JUNE LEE   /   TRIO ⏎ Night Owl    •    SAT  31 | – |
| `src/side-b.js:519` | tear-off notice on the same board (37 × 47 cm; four blank tabs left) | WANTED ⏎ Bass player ⏎ for nights ⏎ 212 555 0124 | – |
| `src/side-b.js:566` | brass tag on the striped umbrella in the stand by the door (`rainCheck()`) | C. L.   •   48 ⏎ HUDSON    4F | – |
| `src/side-b.js:597` | sign across the front of the counter | WE BUY RECORDS   •   ASK FOR JUNE | – |
| `src/side-b.js:630` | card on a brass stand on the counter (55 × 25 cm) | TRADE  /  CASH ⏎ No returns on cutouts | GOOD |
| `src/side-b.js:655` | strip on the edge of the listening desk with the two turntables (80 × 6 cm) | PLEASE   /   ONE SIDE AT A TIME | GOOD |
| `src/printshop.js:80` | two shipping cartons, behind the counter and by the left wall (`shipping()`) | HANDLE WITH CARE ⏎ MERCER DISTRIBUTION ⏎ NY   10014 / L O T    1 4 ⏎ CAREFUL   ↑   ↑ | GENERIC |
| `src/printshop.js:134` | green display on the cash register (`till()`); the same figure shows on the tills at 45, 46 and 50 | 15.25 | GENERIC (four shops, one sale) |
| `src/shop-life.js:46` | label on the green DJ crate on the floor near the door and on the cassette lying beside it (`records()` in shop-life.js; 37 × 14 cm and 5 × 2 cm) | Night shift ⏎ S A L   •   C 9 0 | SAL |
| `src/interiors.js:348` | front sleeve in that DJ crate (texture `press6`, the only one of eight `press` posters that is placed anywhere; 31 cm) | ECHOES ⏎ THE VILLAGE SESSIONS    •    VOL. 07 | GENERIC (unused siblings: BLUE HOUR, SEPTEMBER, THE SIXTH, MIDNIGHT, TANGERINE, FAR WEST, AUTUMN) |
| `src/interiors.js:1374` | newspaper on the lounge chair at the listening station (`newspaper()`, texture `gazette`, 31 cm wide); the same sheet lies on the floor at Lenox Books, on the banquette at Luca’s and on the door table at the Night Owl | Village Gazette ⏎ MISSING CABBY SPOTTED AGAIN | SAL, GENERIC |
| `src/interiors.js:1381` | everything below that headline: a grey block with 12 upright bars for a photograph and four columns of up to 48 thin ruled bars for the story | (no words: `fillRect` rows) | PLACEHOLDER |

## 45 Hudson, shop: Tiny Town Toys (`toys()` in `src/interiors.js`, `tinyTown()` in `src/toyroom.js`, the doll’s-house copy of 45 in `src/number45.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/interiors.js:1424` | framed sign on the wall | T I N Y    T O W N    •    T O Y S | LABEL (the shop’s name and trade again, inside the shop) |
| `src/interiors.js:816` | hub of the big toy Ferris wheel (23 × 19 cm) | NY | – |
| `src/toyroom.js:32` | game and puzzle boxes on three walls of shelving (`play()`/`stock()`, texture `games`, 112 covers, 40 titles) | Cross Town / SKYLARK / TIDE POOL / Monarch / BOING! / THAT WAY (+34: THE JETTY, CIRCUIT, Bird Watch, GO WEST, MILES, Zoo Train, JUMP, ORBIT, STARSHIPS, HUBCAP, ICE AGE, HARBOR, Dino Dash, SAVE THE PIE, Cats!, THE BRIDGE, FROG LAKE, Town Hall, JAM, Barn Dance, Coyote, UP & AWAY, OCEANS, TAG, SUNDAY, Radio, PICKET, HIGH RISE, TIGER, Snow Day, LIFT, MIXTAPE, MYSTERY, After Five) | GENERIC (as a set; SAVE THE PIE, PICKET and After Five are the ones with an idea in them) |
| `src/toyroom.js:163` | line of small type under the title on every box | FAMILY   2 – 4 / 500 PIECE PUZZLE / 6+    PLAY TOGETHER / WOODEN SET    3+ | – |
| `src/toyroom.js:108` | letters on the tumbling blocks drawn on one box layout in seven | A B C D | – |
| `src/toyroom.js:170` | price sticker on every box | 6.95 … 34.95 | – |
| `src/toyroom.js:369` | price tickets on the shelf edges (9 × 4 cm) | $8.95 / $12.95 / $16.95 / $20.95 / $24.95 | – |
| `src/toyroom.js:392` | six alphabet blocks across the front of the counter (`letters()`, 17 cm each) | H U D S O N | TWEE |
| `src/toyroom.js:410` | red strip on the counter front (66 × 9 cm) | FREE GIFT WRAP | – |
| `src/toyroom.js:527` | switch panel on the side of the train table (`electrics()`) | OUTER  /  RETURN  /  LIGHTS | – |
| `src/shop-life.js:228` | both sides of the red pull-along wagon on the floor (`toys()` in shop-life.js, 43 × 16 cm) | Comet ⏎ Nº 9   •   EXPRESS | – |
| `src/number45.js:142` | fascia of the 1.5 m doll’s-house copy of the building (`stairs()`) | TINY TOWN    /    No. 45 | – |
| `src/number45.js:111` | sign on the stair screen at each level of the doll’s house | STORE / 2 / 3 / 4 | LABEL |
| `src/number45.js:59` | tailor’s tape used as the stair runner in the doll’s house, numbered every inch | 0 1 2 … 16 | – |
| `src/number45.js:196` | slip on the bench beside the toy boat in the doll’s-house shop | MONDAY  /  F.B. | – |
| `src/number45.js:278` | the copy inside the copy: fascia and cornice of the 16 cm model of 45 that stands in the doll’s-house shop (8 cm wide), and its own six counter blocks (5 mm each) | TINY TOWN  /  45 ⏎ 45 HUDSON ⏎ H U D S O N | – |
| `src/number45.js:354` | name board over the bunk beds on the doll’s-house third level (19 × 3 cm) | LOU    /    ROBIN | TWEE |
| `src/number45.js:375` | paper label on the curtain offcut on the doll’s-house top level | 45    /    ⅝ in | – |

## 46 Hudson, shop: Hudson Market (`produce()` and `market()` in `src/shops.js`, `src/groceries.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/shops.js:97` | card on the side of each produce crate: three stacks and one loose crate on the sidewalk at the south end of the frontage, three crates inside by the door, one on the dolly (`crate()`, 32 × 14 cm) | MACOUN $2 / PEARS  $1 / PUMPKINS | LABEL (the pumpkin card has no price; it only says what is in the crate) |
| `src/shops.js:150` | gilt header over each of the seven shelving units (`shelf()`, about 2.2 m × 15 cm) | P A N T R Y / P R E S E R V E S / T E A   &   C O F F E E / C E R E A L S / O I L   &   V I N E G A R / T I N N E D   G O O D S / C O R D I A L S | LABEL (true to a grocer’s, but it is seven signs naming seven shelves) |
| `src/groceries.js:98` | brand name on every packet, jar, tin and bottle on those shelves (`artwork()`, texture `grocer`, one brand per aisle) | MOLINO / SHADY LANE / RAVEN / DAYLIGHT / FIORINO / Bella Casa / PIER 5 | – |
| `src/groceries.js:36` | product name on each packet, ten per aisle, 70 in all | Rigatoni / Farfalle / Sea Salt / Panko / Couscous / Arborio (+64: Polenta, Cannellini, Fusilli, Fine Flour; Quince, Raspberry, Bitter Orange, Wild Plum, Fig, Apricot, Concord, Sour Cherry, Pear, Peach; Dark Roast, Assam, Espresso, Ginger, Café, Jasmine, Chai, Tea, Cocoa, Chicory; Oat Bran, Rice Crisps, Toasted Corn, Rye, Grits, Oatmeal, Granola, Cinnamon, Wheat, Maple; Oliva, Balsamico, Cider, Aceto, Chili Oil, Rice Vinegar, Peanut, Olive Oil, Sesame, Vino Rosso; Pelati, San Marzano, Pears, Sweet Corn, Tuna, Peas, Anchovies, Chickpeas, Black Beans, Hearts; Ginger Ale, Birch, Cola, Fizz, Arancia, Soda, Coffee, Lime, Sour, Lemon) | GENERIC (a tin labelled “Tea”, a bottle labelled “Soda”, another labelled “Coffee”) |
| `src/groceries.js:179` | small line under the product name | IMPORTED / 12 OZ / FAMILY RECIPE / NEW YORK | GENERIC |
| `src/groceries.js:254` | price ticket on the shelf edge under each product | $2.29 … $10.99 (endings .29 / .99 / .49 / .25) | – |
| `src/shops.js:255` | sticker on each of three loose apples by the dolly (2 × 1 cm) | 4045 | – |
| `src/shops.js:269` | delivery note on the floor by the dolly (23 × 39 cm) | DELIVERY   0046 ⏎ BARD FARM ⏎ Red Hook, NY ⏎ 2   Macoun ⏎ 3   Seckel ⏎ 5   Fresh cider ⏎ Paid   •   Benny | GOOD |
| `src/shops.js:367` | twelve price cards in the deli case (22 × 10 cm) | EDAM ⏎ $7.99 / lb (and CHEDDAR, BRIE, GOUDA, ASIAGO, FONTINA, SALAMI, TURKEY, CAPICOLA, ROAST, GENOA, HAM at $7.99–$11.99 / lb) | – |
| `src/shops.js:399` | brass-framed sign over the deli counter, customer side (1.56 × 0.31 m) | DELICATESSEN | LABEL |
| `src/shops.js:409` | the back of that sign, read from behind the counter | ORDERS   •   Ring twice for Benny ⏎ 46 HUDSON    /    WE DELIVER | – |
| `src/shops.js:428` | four order tickets clipped to the rail on the clerk’s side of the deli case (35 × 31 cm) | A. North   /   50 ⏎ Pastrami on rye ⏎ No pickle this time / Unit truck   /   south end ⏎ 12 egg sandwiches ⏎ 3 extra coffees / Ellison   /   44 ⏎ 2 turkey on rolls ⏎ Mustard on the side / Sal   /   cab stand ⏎ Half a pound of Swiss ⏎ Save the crumbs | SAL, GOOD (the first three; “Save the crumbs” on Sal’s is the cute one) |
| `src/groceries.js:417` | red-on-black display hung over the deli (46 × 22 cm) | NOW SERVING ⏎ 42 | – |
| `src/groceries.js:432` | next ticket showing in the red dispenser on the deli counter | 43 | – |
| `src/groceries.js:296` | paper band on each of nine hanging salami | FELINO ⏎ CASA | – |
| `src/groceries.js:329` | label on the four hanging cheeses | PROVOLONE ⏎ affumicato | – |
| `src/groceries.js:538` | printed label on the two potato sacks at the back | POTATOES ⏎ 5 LB   3.99 | – |
| `src/groceries.js:560` | chalkboard hung over the refrigerators at the back (1.3 × 1 m) | Soup today ⏎ LENTIL & THYME ⏎ CUP  4    /   BOWL  6 ⏎ HEROES ON SEEDS ⏎ ASK FOR A PICKLE | GOOD |
| `src/printshop.js:134` | display on the cash register (`src/groceries.js:521`) | 15.25 | – |
| `src/shops.js:547` | the mouse room behind the gnawed notch in the pantry baseboard at the back wall (`burrow()`, readable only when tiny): bookshop slip pinned to a board | LENOX BOOKS   •   ON HOLD ⏎ Mrs. Frisby and the Rats of NIMH ⏎ For Min   /   collect after closing | TWEE (a mouse with a book on hold about rats; the whole room is in storybook register) |
| `src/shops.js:583` | matchbox bed in the mouse room | ♦  SAFETY MATCHES  ♦ | – |
| `src/groceries.js:697` | postage stamp hung as a picture in the mouse room (`readingRoom()`) | BROOKLYN BRIDGE   •   1883 – 1983 ⏎ UNITED STATES POSTAGE ⏎ 20¢  20¢ | – |
| `src/groceries.js:733` | coin on the mouse-room floor beside a subway token (token lettering as at the payphone) | LIBERTY ⏎ 1979 ⏎ IN GOD WE TRUST | – |
| `src/groceries.js:757` | strip of paper under the token | ONE FARE  •  CHANGE | – |
| `src/groceries.js:797` | pencil line on the lath at the back of the mouse room (62 × 4 cm) | Wm. Doyle   •   Oct 1871   /   Whoever reads this, good luck | TWEE (a plasterer’s signature is good; the greeting to the future reader is not) |
| `src/groceries.js:832` | six strips of till roll woven into the mouse’s nest (7 × 1.4 cm) | 46 HUDSON / PICKLE   .50 / TOTAL  7.62 / RECEIPT / OCT 28 / NO CHANGE | GOOD |
| `src/groceries.js:846` | scrap of old newspaper under the nest (21 × 9 cm) | THE MORNING PAPER    /   NOV 12 1918 ⏎ ARMISTICE  —  CROWDS IN THE STREETS | GENERIC (no paper was called The Morning Paper; the headline is a caption) |
| `src/shops.js:746` | dial of the pocket watch used as the mouse-room clock (`cozy()`) | 1 … 12 | – |

## 47 Hudson, shop: Luca’s Pizza (`pizza()` in `src/interiors.js`, `src/luca.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/luca.js:670` | head of the slate behind the counter (`pizzaBoard()`, 3.3 × 2 m, letters about 4 cm) | Luca’s ⏎ P I Z Z E R I A ⏎ wood fire since 1967  ·  47 Hudson Street ⏎ CASH ONLY ⏎ pies to go, allow fifteen minutes | GOOD |
| `src/luca.js:720` | slate, column 1 | PIES   14 in.      18 in. ⏎ Plain 14 18 ⏎ Margherita 16 21 ⏎ Pepperoni 17 22 ⏎ Sausage and onion 18 23 ⏎ Funghi e tartufo 19 24 ⏎ Bianca 16 21 ⏎ Clam and garlic 20 26 ⏎ SQUARES   the tray ⏎ Grandma 24 ⏎ Sicilian 25 ⏎ ON TOP   each ⏎ Any one 2 3 ⏎ mushroom · onion · peppers ⏎ olives · anchovy · more cheese | GOOD |
| `src/luca.js:739` | slate, column 2 | SLICES ⏎ Plain 3 ⏎ Sicilian 3.75 ⏎ Grandma 4 ⏎ Pepperoni 4 ⏎ White 4 ⏎ Two plain and a soda 7.50 ⏎ HEROES   on seeded bread ⏎ Meatball parm 11 ⏎ Chicken parm 12 ⏎ Eggplant parm 10 ⏎ Sausage and peppers 11 ⏎ Mara’s combo 12 ⏎ ham, provolone, hot cherry peppers | GOOD |
| `src/luca.js:760` | slate, column 3 | FROM THE OVEN ⏎ Garlic knots, six 4 ⏎ Calzone, ricotta 9 ⏎ Sausage roll 8 ⏎ Spinach roll 8 ⏎ Zeppole, five 4 ⏎ GREENS ⏎ House salad 7 ⏎ Antipasto 11 ⏎ SWEET ⏎ Cannoli 4 ⏎ Italian ice 2.50 ⏎ lemon or cherry | GOOD |
| `src/luca.js:777` | slate, column 4, with a chalk drawing of a slice | TO DRINK ⏎ Fountain soda 2 ⏎ Espresso soda 3 ⏎ Lemonade 3 ⏎ Coffee 1.50 ⏎ Beer, the bottle 5 ⏎ House red, the glass 6 ⏎ THIS WEEK ⏎ Softball Thursday at Pier 40. ⏎ Anybody in a Hudson jersey ⏎ eats for half. ⏎ No slices after ten on Friday. ⏎ We close when the dough is gone. ⏎ Telephone  CHelsea 2-0147 ⏎ Ask for Mara. | GOOD |
| `src/luca.js:448` | two cards on the glass slice case on the marble counter (`makeLine()`) | MARGHERITA   4 / PEPPERONI   5 | – |
| `src/luca.js:464` | printed edge of each of eight stacked pizza boxes on the counter | ★   LUCA’S    •    WEST VILLAGE   ★ | – |
| `src/luca.js:476` | lid of the top pizza box | L U C A ’ S ⏎ ★       ★       ★ ⏎ WEST VILLAGE ⏎ HOT • FRESH • 1967 | GENERIC (HOT • FRESH is every pizza box ever printed, which may be the point) |
| `src/luca.js:520` | tape label on the dough tray at the end of the counter | 47   /   MON      72 h | GOOD |
| `src/luca.js:411` | carbon copy of an order slip on the floor by the firewood (`woodbox()`) | LUCA’S   /   OCT 29 ⏎ 2 LRG   PLAIN ⏎ NIGHT SHIFT ⏎ by the old platform ⏎ PAID      36.00 | GOOD |
| `src/luca.js:425` | bottle cap on the floor by the firewood (2.4 cm) | RHEINGOLD | – |
| `src/luca.js:538` | caption strip under the large framed photograph on the back wall (`wallMemories()`, 83 × 9 cm) | LUCA  &  MARA      •      1967 | – |
| `src/luca.js:540` | handwritten line under each of six small signed photographs round it (24 × 5 cm, cursive) | Zio Carlo, ’69 / To you, Ma / Grazie! — Gio / One year today / Aldo ’76 / Don’t forget us! | TWEE (“To you, Ma”, “Don’t forget us!”; the two with a name and a year are fine) |
| `src/luca.js:572` | framed pennant over the booths, between two brass cups | H U D S O N     •     1 9 8 6 ⏎ W E S T   S I D E    S O F T B A L L | – |
| `src/luca.js:614` | old painted sign kept on the side wall | P I Z Z A ⏎ A TAGLIO ⏎ HOT     •     25¢ | GOOD |
| `src/luca.js:626` | health-grade placard in the window, facing the street (29 × 34 cm) | NYC    HEALTH    •    GRADE ⏎ A | – |
| `src/interiors.js:1110` | framed travel poster on the back wall (`travel5`, 1.4 × 1.8 m): sun, sea, a sail and houses on a slope | NAPOLI | GENERIC |
| `src/shop-life.js:378` | both sides of the tomato crate on the floor (`pizza()` in shop-life.js, 39 × 15 cm) | POMODORI ⏎ NAPOLI   •   EXTRA | – |
| `src/interiors.js:1374` | the `gazette` newspaper on the banquette (see 44) | Village Gazette ⏎ MISSING CABBY SPOTTED AGAIN ⏎ (ruled bars) | SAL, PLACEHOLDER (same texture as at 44; counted once there) |

## 48 Hudson, shop: Village Coffee Co. (`coffee()` in `src/interiors.js`, `src/espresso.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/interiors.js:241` | house block at the left of the menu board over the back bar (`coffeeMenu()`, 3.3 × 1 m, letters about 3 cm) | VILLAGE ⏎ COFFEE CO. ⏎ roasted round the corner ⏎ on Perry Street ⏎ since 1981 ⏎ oat or almond  +.75 ⏎ decaf, just ask ⏎ Night Owl ticket stub? ⏎ Drip is on us after the late set. | GOOD |
| `src/interiors.js:255` | menu board, list 1 | ESPRESSO ⏎ Espresso 3 ⏎ Macchiato 3.50 ⏎ Cortado 4.25 ⏎ Cappuccino 5 ⏎ Flat white 5 ⏎ Latte 5.50 ⏎ Mocha 6 ⏎ Extra shot 1 | – |
| `src/interiors.js:256` | menu board, list 2 | FILTER ⏎ Drip, bottomless 3 ⏎ Pour over 5 ⏎ Ethiopia Guji ⏎ Colombia Huila ⏎ Sumatra, dark ⏎ Cold brew 4.50 ⏎ Café au lait 4 ⏎ Beans, the pound 16 | GOOD |
| `src/interiors.js:257` | menu board, list 3 | NOT COFFEE ⏎ Masala chai 5 ⏎ Hot cider 4 ⏎ Hot chocolate 4.50 ⏎ Steamed milk, honey 3 ⏎ Pot of tea 4 ⏎ Assam · Earl Grey ⏎ Mint · Chamomile ⏎ Seltzer 2 | GOOD |
| `src/interiors.js:258` | menu board, list 4 | FROM THE CASE ⏎ Cardamom bun 5 ⏎ Butter croissant 4 ⏎ Pear danish 5.50 ⏎ Rye toast, plum jam 3.50 ⏎ Olive oil cake 4.50 ⏎ Soft egg, toast 6 ⏎ Day-olds, after 4 2 ⏎ Biscotti 1.50 | GOOD |
| `src/interiors.js:1110` | three framed travel posters on the banquette wall (`travel0`–`travel2`, 1 × 1.3 m): a bridge and skyline, hills with a sail, hills with a sail | BROOKLYN / CATSKILLS / HUDSON | GENERIC (a place name under a sunset, three times; the Catskills poster shows a sailing boat) |
| `src/espresso.js:267` | fifteen notices pinned to the cork board on the back wall (`board()`, board 3.4 × 1.9 m, notices 42–55 cm wide), 1–5 | TEACHING ⏎ CELLO   &   PIANO ⏎ Beginners welcome ⏎ 48 HUDSON     3F / BIJOU ⏎ NIGHT FARE ⏎ SATURDAY ⏎ last show 11 pm / SEEKING A ROOM? ⏎ Ask Manny ⏎ at the pier. / LOST   /   SILVER ⏎ oval cufflink ⏎ two initials ⏎ Reward at no. 51 / FRESH NO. 1 ⏎ O A X A C A ⏎ cupping     nov. 3 | SAL (the film), GOOD (the cufflink, the cupping) (“SEEKING A ROOM? Ask Manny” reads backwards: Manny is the one looking, see his bookmark at `src/pier-match.js:283`) |
| `src/espresso.js:272` | notices 6–10 | VILLAGE OPEN ⏎ Saturdays ⏎ 3 pm   /   Chess ⏎ Bring a clock / FOR SALE ⏎ Upright piano ⏎ you move it ⏎ Ask at the Owl / THURSDAY ⏎ Guess the move ⏎ black to play ⏎ Lenox Books / JUNE  LEE ⏎ T R I O ⏎ TONIGHT   •   9 ⏎ 49 Hudson / Saturday only ⏎ ALTERATIONS ⏎ 48   •   4th floor | GOOD (piano, alterations) |
| `src/espresso.js:277` | notices 11–15 | Returning gloves? ⏎ Leave with Lou ⏎ 45 Hudson / VILLAGE GAZETTE ⏎ press tours ⏎ Friday       4 pm / What grows in ⏎ your tree pit? ⏎ Meet Ruth 10AM / WANTED ⏎ used slide projector ⏎ Ask at Side B / HAVE YOU SEEN ⏎ a red scarf? ⏎ I left it outside. | TWEE (“What grows in your tree pit?”, the red scarf, “Returning gloves?”) |
| `src/espresso.js:302` | tear-off tabs under three of those notices (cufflink, piano, projector); two cufflink tabs are gone | 212 • 0147 | GENERIC (three unrelated notices share one number, and it is Luca’s: CHelsea 2-0147) |
| `src/espresso.js:329` | caption strip under the largest framed photograph beside the board (85 × 7 cm) | WASHINGTON SQUARE    •    1972 | – |
| `src/espresso.js:337` | dial of the pressure gauge on the espresso machine (`gauge()`) | BAR | – |
| `src/espresso.js:393` | maker’s badge on the espresso machine (`machine()`, 21 × 6 cm) | V  I  L  L  A  G  E | – |
| `src/espresso.js:468` | card in the pastry case on the counter (`pastry()`, cursive) | CARDAMOM     5.00 ⏎ CROISSANT     4.00 | – |
| `src/espresso.js:486` | stencil on the burlap coffee sack by the counter | YIRGACHEFFE ⏎ E T H I O P I A ⏎ washed     22 kg | – |
| `src/shop-life.js:143` | stencil on the spilled burlap sack on the floor (`cafe()` in shop-life.js) | OAXACA ⏎ FINCA SOL  /  22 kg | – |
| `src/espresso.js:220` | score slip on the third marble table, beside a chess position (`clubTable()`) | PIER    46 ⏎ Oct 24   /    1–0 ⏎ Gita  v.  Manny ⏎ He’d saved the ⏎ wrong rook. | GOOD |
| `src/espresso.js:240` | the Village Gazette (`eveningPaper`, listed under the Gazette) open on the first marble table | (see Village Gazette) | – |
| `src/espresso.js:129` | loyalty card on the floor behind the torn banquette panel (`seam()`, 9 × 5 cm, nine of ten rings stamped) | VILLAGE COFFEE     /    ONE MORE ⏎ 29 OCT    2026 | – |
| `src/espresso.js:153` | two coins in the same hollow | ONE ⏎ CENT ⏎ 1944 / LIBERTY ⏎ 1964 | – |
| `src/espresso.js:182` | barrel of the ballpoint pen in the same hollow (6 cm) | HUDSON SAVINGS  •  1983 | – |

## 49 Hudson, shop: The Night Owl (`jazz()` in `src/interiors.js`, `club()` and `traps()` in `src/owl.js`, the upright in `src/ivories.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/owl.js:442` | amber sign hung in the window, facing the street (1.9 × 0.43 m, cursive); the side facing the room (`:445`) carries the second text | LIVE  JAZZ / LATE   SET   •   11 | – |
| `src/interiors.js:917` | framed sign on the wall behind the bandstand | THE NIGHT OWL ⏎ Live jazz   •   every night | LABEL (the club’s name, framed inside the club; “Live jazz every night” is the stock phrase) |
| `src/interiors.js:1450` | framed bill by the door | T O N I G H T ⏎ June Lee Trio    •    9 ⏎ No cover till eight ⏎ The Late Set   •   11 ⏎ Sundays   Jam  6–9 | – |
| `src/owl.js:252` | labels on the bottles along the mirrored back bar (`rack()`, texture `cellar`): a year in an oval, a brand, a city | 1864 … (one year per bottle) ⏎ FERRY / Moore / EL CAPITÁN / PARK ROW / ARGOS / R O S E (+4: N. SEAS, Baron, FONTANA, KING) ⏎ HUDSON / TRENTON / LONDON / PARIS / LEÓN / ROMA | GENERIC |
| `src/owl.js:376` | strip on the tip jar on the bar (12 × 6 cm) | BAND   FUND | – |
| `src/owl.js:221` | handwritten cocktail napkin under a glass on the bar (`cocktail()`, 11 cm square, cursive) | Watched you walk ⏎ out at 9:15. ⏎ Tell him I ⏎ already knew. ⏎ — A | TWEE (the worst kind of planted clue: soap-opera dialogue on a napkin, signed with an initial) |
| `src/owl.js:161` | badge on the microphone on the bandstand (3 × 2 cm) | OWL | – |
| `src/owl.js:529` | front head of the bass drum (`traps()`, 35 × 8 cm) | NIGHT  OWL | – |
| `src/owl.js:629` | set list taped to the floor by the drum stool | PARK ROW   /   TWO SETS ⏎ 1     SUNDAY COAT    Bb ⏎ 2    THE NEXT TRAIN   F ⏎ 3     BLUE HOUR    Ab ⏎ 4     THREE DOWN   C ⏎        June on piano | GOOD (but the band is the June Lee Trio on the wall and the Park Row Trio here) |
| `src/ivories.js:39` | lead sheet on the music desk of the upright piano (`chart()`, texture `juneChart`, 49 × 35 cm): eight staves with drawn note heads under the chord symbols, notes in red pencil | Autumn on Hudson ⏎ J. Lee ⏎ Swing    ♩ = 111 ⏎ Dm9  G¹³  Cmaj9  Bø  Am⁷  D7  Gm  C7 (repeating) ⏎ let it ring here! ⏎ two seats   /   reprise | TWEE (“Autumn on Hudson”; “let it ring here!”) |
| `src/ivories.js:125` | gilt decal on the piano fallboard (43 × 6 cm) | C  A  R  N  E  G  I  E | – |
| `src/ivories.js:109` | tuners’ pencilled dates on the iron frame inside the piano (60 × 5 cm, cursive) | A. Rossi   3 / 14 / 31    •    6 / 58    •    Alvarez  1987    •    Sol, 2019 | GOOD |
| `src/ivories.js:225` | set list fallen inside the piano, on the bottom board by the bass strings (12 × 13 cm, cursive) | OCT 29     /     SET I ⏎ 1. Two seats at the back ⏎ 2. Autumn on Hudson ⏎ 3. Red door   (in F) ⏎ M. on bass at nine | – |
| `src/ivories.js:238` | token and plectrum on the same bottom board | NYC ⏎ 1983 / J.B. | – |
| `src/interiors.js:1374` | the `gazette` newspaper on the table by the door (see 44) | Village Gazette ⏎ MISSING CABBY SPOTTED AGAIN ⏎ (ruled bars) | SAL, PLACEHOLDER (same texture as at 44; counted once there) |

## 50 Hudson, shop: Lenox Books (`books()` in `src/interiors.js`, `src/lenox.js`, spines in `src/reading.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/lenox.js:189` | painted header over each of the four shelf walls (`topLights()`, 1.6 × 0.2 m) | ESSAYS      /      FICTION / ART   •   NEW YORK / POETRY / SMALL PRESS | LABEL (true to a bookshop) |
| `src/lenox.js:192` | handwritten shelf-talker card under each header (cursive) | Ask me about the last line.   — Gita / This is what the river used to look like. / June reads here on Wednesdays at six. / A new printing, sewn by hand on 11th. | TWEE (the first two; the second pair say something) |
| `src/reading.js:5` | 36 real books: front jackets (`jackets()`, texture `bookshop`, 21 × 30 cm) shown face-out on the shelves and in piles on the tables, and gilt spines (`volume()`) for 22 of them in the first bay of the left wall | The Power Broker ⏎ Robert Caro / Just Kids ⏎ Patti Smith / Invisible Cities ⏎ Italo Calvino / Here Is New York ⏎ E. B. White / The Street ⏎ Ann Petry / The Mezzanine ⏎ Nicholson Baker (+30: The Borrowers, A Tree Grows in Brooklyn, Gödel Escher Bach, Stuart Little, M Train, The Lonely City, From the Mixed-Up Files of Mrs. Basil E. Frankweiler, The City We Became, Jazz, The House of Mirth, A Moveable Feast, The Age of Innocence, Brown Girl Brownstones, The New York Trilogy, Passing, Washington Square, Another Country, The Bell Jar, Austerlitz, The Group, My Ántonia, The Assistant, The Transit of Venus, Netherland, Open City, A Visit from the Goon Squad, The Flamethrowers, The Best of Everything, The Custom of the Country, The Beautiful and Damned) | GOOD |
| `src/lenox.js:29` | 16 invented local titles mixed into the same jackets, each credited to someone on the block | Autumn on Hudson ⏎ June Lee / The Light on Perry ⏎ Iris Mora / The Fare ⏎ A. Levin / Tenement ⏎ Lenox Editions / The Eighth Avenue Local ⏎ M. Ortiz / Watches in Winter ⏎ Sol Bell (+10: Seven Cheap Seats ⏎ R. Ellison / Tide Tables ⏎ L. Byrne / The Flowers of 48 ⏎ Ruth Ellison / A History of Buttons ⏎ C. Lee / The Night Set ⏎ V. Moon / Field Notes ⏎ Rose Young / Two Seats at the Back ⏎ The Night Owl / Opening Night ⏎ Park Row / The Last Customer ⏎ E. Vega / Birds of the Piers ⏎ Lee & Park) | SAL (The Fare), TWEE (everybody on the street has a book out, and the titles are greeting-card: Autumn on Hudson, The Light on Perry, Watches in Winter) |
| `src/lenox.js:563` | sign on the front of the centre table (`newYork()`, 76 × 15 cm) | S T A F F    P I C K S | – |
| `src/lenox.js:369` | sign on the front of the desk (`checkout()`, 1.2 m wide) | O R D E R S     •     H O L D S | – |
| `src/lenox.js:282` | slip on the wrapped parcel on the desk, and the label on its end (`parcel()`) | HOLD FOR MIN ⏎ M Train    •   Patti Smith ⏎ PAID ⏎ slide under pantry after six / HOLD    •    MIN   /   46 | TWEE (the bookshop delivers to the mouse at 46) |
| `src/lenox.js:302` | handwritten note on blue paper under a ginkgo leaf on the desk (cursive) | C — You left your striped ⏎ umbrella at Side B after the ⏎ late set. I didn’t want to hand ⏎ it over in front of A. ⏎ Meet me on the 50 roof ⏎ at sunset? Bring the thermos. ⏎ — M | TWEE (a secret-admirer note with three initials and a rooftop at sunset) |
| `src/lenox.js:324` | open ring-bound order ledger on the desk: two ivory pages, each with 17 uniform black hairlines and nothing else | (no words: 3D ruled lines) | PLACEHOLDER |
| `src/lenox.js:340` | date-stamped slip beside the stamp on the desk | OCT   29   2026 | – |
| `src/lenox.js:345` | stack of red bookmarks on the desk | L E N O X ⏎ BOOKS ⏎ West Village ⏎ since 1971 | – |
| `src/lenox.js:356` | chess score slip on the desk | SAT   /   24 OCT ⏎ GITA   1    MANNY   0 ⏎ …             28.  Re8# ⏎ Time left   0:04 ⏎ Knight never moved. ⏎ Buy him a coffee. | GOOD |
| `src/printshop.js:134` | display on the cash register (`src/lenox.js:319`) | 15.25 | – |
| `src/lenox.js:395` | plate of the old atlas propped in the shoebox by the reading corner (`atlas()`, 40 × 22 cm): a tilted grid of coloured blocks with a green park | M  A  N  H  A  T  T  A  N ⏎ BOROUGH   ATLAS ⏎ M D C C C X C V I I I | – |
| `src/lenox.js:409` | spine and cover of the atlas standing beside the box | 1898 ⏎ ★ ⏎ N Y C / 1898 ⏎ Manhattan | – |
| `src/lenox.js:429` | hand-lettered card on the lid of the shoebox | FOUND IN BOOKS | – |
| `src/lenox.js:440` | index tab inside the shoebox | LETTERS ⏎ &   SUCH | – |
| `src/lenox.js:444` | library date slip lying in the shoebox | 50   HUDSON ⏎ DUE   DATE ⏎ 6   NOV   1954 ⏎ 8   JUN    1955 ⏎ 8   JUL    1955 ⏎ 21  SEP    1958 ⏎ 2   JAN    1961 | GOOD |
| `src/lenox.js:457` | maker’s label on the end of the shoebox | VELMA     •     NEW YORK ⏎ 307   CALF     8 ½  B ⏎ CORDOVAN    2471 | GOOD |
| `src/lenox.js:495` | paper transfer in the shoebox, beside a curled strip of four photographs | THIRD AVE.  EL ⏎ TRANSFER ⏎ MAY   1955 | GOOD |
| `src/lenox.js:516` | cinema ticket in the shoebox | THE BIJOU ⏎ NIGHT  FARE ⏎ 29 OCT    2026 ⏎ RUTH   /   7 PM ⏎ CIRCLE    A  6 | SAL (the film) |
| `src/interiors.js:1374` | the `gazette` newspaper on the floor by the book stacks (see 44) | Village Gazette ⏎ MISSING CABBY SPOTTED AGAIN ⏎ (ruled bars) | SAL, PLACEHOLDER (same texture as at 44; counted once there) |

## 51 Hudson, shop: Brass & Bell (`clocks()` in `src/interiors.js`, `src/timepieces.js`, `src/horology.js`, `src/workbench.js`, `src/movement.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/interiors.js:1095` | framed sign on the wall | BRASS & BELL ⏎ Fine watches    ·    Repairs | LABEL (shop name and trade again, inside the shop) |
| `src/interiors.js:1033` | maker’s name on the dials of the wall and mantel clocks, six dial designs with numerals (`clocks()`) | IND • 1932 / Solar / Minute Maidens / NORTH RIVER / MERCURY / Wald | GOOD (Minute Maidens, IND • 1932) |
| `src/interiors.js:1085` | the house dial used on the regulator, the tall-case clock and several others (`romanDial`) | XII I II III IV V VI VII VIII IX X XI ⏎ BRASS & BELL | – |
| `src/timepieces.js:519` | string price tags hanging from three of the wall clocks (`walnutWall()`) | $69 … $426 (one random figure each) | – |
| `src/timepieces.js:131` | plaque inside the lid of the boxed chronometer in the counter case (`chronometer()`) | HARRIS    &    CO. ⏎ MARINE ⏎ CHRONOMETERS ⏎ No. 421  •  1937 | – |
| `src/timepieces.js:139` | brass strip on the front of the chronometer box (23 × 3 cm) | S. S.    A L B A N Y | – |
| `src/timepieces.js:227` | plaque on the base of each of three pocket watches under glass domes in the counter case (`domes()`) | Elgin • 1885 / Schaffhausen / Bolton • 1917 | – |
| `src/timepieces.js:373` | bronze plaque under the open skeleton clock (`skeleton()`, 89 × 7 cm) | WEIGHT  &  ESCAPE     •     DEMONSTRATION | LABEL (a museum caption on a clock in a shop) |
| `src/timepieces.js:403` | plaque on the front of the counter (52 × 9 cm) | APPRAISALS     •     ESTATES | GOOD |
| `src/timepieces.js:445` | folded card beside the counter bell (21 × 11 cm) | If I’m in back ⏎ ring twice, please | GOOD |
| `src/horology.js:69` | day scale round the painted moon arch over the dial of the tall-case clock (`halfMoon()`, texture `lunette`) | 1  2  3 … 29 | – |
| `src/horology.js:178` | repairers’ marks scratched inside the trunk door of the tall-case clock, readable when tiny (`dates()`, 21 × 7 cm) | cl’d   J.A.   1908 ⏎ M.K.    3/71 ⏎ S.B.   10/26 | GOOD |
| `src/horology.js:207` | pencilled note taped inside the same door (14 × 8 cm), underlined twice | Set back 1 hr ⏎ Sun.  Nov  1 | GOOD |
| `src/workbench.js:48` | printed corner of the green cutting mat on the workbench (`mat()`, 54 × 37 cm), with grid numbers 0–50 | No. 46      /      CUTTING MAT | LABEL (true to life) |
| `src/movement.js:58` | engraving on the bridges of the open pocket-watch movement on the mat (`engine()`, 5 cm) | 992 B ⏎ 21 JEWELS ⏎ 5 POSITIONS ⏎ C 412 373 | GOOD |
| `src/movement.js:189` | printed head and foot of every repair ticket (`repairTicket()`, 15 × 9.5 cm) | BRASS   &   BELL ⏎ No. … ⏎ 51 HUDSON ST.      NEW YORK CITY | – |
| `src/workbench.js:84` | repair ticket No. 352 on the cutting mat | Ed Vega ⏎ Railroad   •   992 B ⏎ Esc. wheel lost on bench ⏎ Tue 27th. Reordered. | GOOD |
| `src/workbench.js:227` | repair ticket No. 314 in the velvet tray, beside the empty circle where a watch lay (`velvet()`); last two lines in red, ringed | Mrs. Hall ⏎ 1922  •  Gold repeater locket ⏎ STOLEN   OCT 14 ⏎ case 26–104 | GOOD |
| `src/workbench.js:239` | repair ticket No. 289 at the left of the bench | Sal   •   Cab  8G47 ⏎ Waltham 1938 ⏎ Regulated ⏎ Ready for pickup | SAL |
| `src/workbench.js:180` | labels on three small parts drawers (`tools()`, 10 × 3 cm) | HAIRSPRINGS / RUBY JEWELS / BALANCE STAFFS | – |
| `src/workbench.js:276` | stencil at the end of the canvas tool roll hanging from the drawer to the floor (`canvasTail()`) | B & B ⏎ Nº 4 | – |
| `src/workbench.js:388` | label on the bench drawer (`drawer()`, 10 × 4 cm) | A   –   D | – |

## Street doors, lobbies, stair halls and landings (all eight buildings; `src/landings.js`, `src/headhouse.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/landings.js:643` | intercom panel beside each street door (`callPanel()`, 15 × 24 cm): three paper name slips, each under a printed word | TENANT (×3) ⏎ 2  R. Ellison ⏎ 3  Clara  /  Theo ⏎ 4  Zoe  /  Ken (44; the other seven panels use the directory in the next row) | – |
| `src/landings.js:23` | the directory behind those slips, also used for the mailbox plates and flat door plates | 44: R. Ellison / Clara  /  Theo / Zoe  /  Ken • 45: L. Byrne / J. & S. Park / Mrs. Park • 46: I. Mora / Jules  /  Imani / Fern Dalton • 47: S. Bell / O. & B. West / V. Low • 48: M. Adler / Ari & Luis / C. Lewis • 49: J. Lee / Kay  /  Rosie / Hal  /  Mel • 50: A. North / Gia & Gita / D. Ruiz • 51: E. Vega / N. Evans  /  D. Cole / A. Rao | – |
| `src/landings.js:685` | red-lettered sticker under the intercom at 46 | NO MENUS | GOOD |
| `src/landings.js:85` | brass-framed sign over the separate apartment door at 44, 45, 49 and 50 (`lobby()`, 82 × 32 cm) | 44 ⏎ APARTMENTS (and 45, 49, 50) | – |
| `src/landings.js:148` | brass-framed sign over the door in each shop’s back wall (`shopBack()`): the four shops whose flats have their own street door, then the four that are entered through the shop | STAIRS  ↑ / 46    •    APARTMENTS (and 47, 48, 51) | LABEL (the arrow sign; true to life) |
| `src/landings.js:70` | plate on each of three brass mailboxes in every lobby or shop back (`mail()`, 54 × 9 cm) | 2   R. Ellison ⏎ 3   Clara  /  Theo ⏎ 4   Zoe  /  Ken (and so on for each building) | – |
| `src/landings.js:182` | pale rectangle with two screw anchors on the back wall of Side B (44), the scar of a removed sign (`oldScrews`, 85 × 50 cm): 18 hairline scratches and two typed lines | 27 May 94 ⏎ JACK + R. | TWEE (third pair of initials joined by a plus on this block) |
| `src/landings.js:450` | brass-framed sign on the stair screen at every level of every building (`landing()`; five per building) | 44 HUDSON   /   LOBBY ⏎ 44 HUDSON   /   FLOOR 2 ⏎ 44 HUDSON   /   FLOOR 3 ⏎ 44 HUDSON   /   FLOOR 4 ⏎ 44 HUDSON   /   ROOF (and the same for 45–51) | LABEL (forty signs telling you which floor of which house you are standing on) |
| `src/landings.js:461` | brass-framed direction sign at each stair opening on every landing | UP  → / ←  UP / ←  DOWN / DOWN  → / ROOF  → / ←  ROOF | LABEL (a staircase marked UP and DOWN) |
| `src/landings.js:520` | plaque on the wall of each flight | 1  →  2 / 2  →  3 / 3  →  4 / 4  →  R (or mirrored: 2  ←  1 … R  ←  4) | LABEL |
| `src/landings.js:368` | brass-framed sign over the alcove beside the return stair on each landing of 45, 47, 48 and 50 (`nook()`, 75 × 12 cm): parcel shelves at 45, coat pegs and hangers at 47, a rack of radiators at 48, shelves of books at 50 | Parcel shelf / Coat check / Steam heat / Book exchange | LABEL (the owner’s own example; “Steam heat” over a radiator is the purest case) |
| `src/landings.js:215` | brass plate over every flat door (`flatDoor()`, 78 × 13 cm) | 2    •    R. Ellison / 3A    •    Clara / 3B    •    Theo / 4A    •    Zoe / 4B    •    Ken (44; 30 plates in all, from the directory above) | – |
| `src/landings.js:221` | pencil height marks on a strip of the door frame at 45, third floor (`growth`, 8 × 69 cm): eight marks, the two names alternating | Lou ⏎ Oct 23 / Robin ⏎ Oct 23 / Lou ⏎ Oct 24 / Robin ⏎ Oct 24 / Lou ⏎ Oct 25 / Robin ⏎ Oct 25 (+2, Oct 26) | TWEE (two children measured every day for four days) |
| `src/landings.js:336` | brass-framed sign in the shared vestibule of the two fourth-floor studios at 49 (89 × 34 cm) | THE NEWSROOM ⏎ ←  Mel       Hal  → | TWEE |
| `src/headhouse.js:87` | enamel plate on the outside of each roof bulkhead door (`headhouse()`) | 44   HUDSON ⏎ STAIR W (west side) / 45   HUDSON ⏎ STAIR E (east side), and so on | – |
| `src/headhouse.js:106` | handwritten notice on the bulkhead door at 46 | LATCH BULKHEAD ⏎ HEAT ESCAPES! ⏎ — SUPER | GOOD |
| `src/headhouse.js:123` | red strip over the inside of each bulkhead door | ROOF   EXIT | LABEL (true to life) |

## Apartments: text that repeats from flat to flat (`src/upstairs.js`, `src/dwelling.js`, `src/flats.js`, `src/homes/editions.js`, `src/homes/interiors.js`, `src/homes/post.js`)

Second-floor flats are numbered 0–7 in the code (44 Ruth Ellison, 45 Lou Byrne, 46 Iris Mora, 47 Sol Bell, 48 Mina Adler, 49 June Lee, 50 Artie North, 51 Ed Vega). Third and fourth floors are households 0–15 (`src/suites.js:43`). Notes are drawn by `sheet()` in `src/homes/post.js:8`: a bold or italic heading and up to six lines of real handwriting or typing on a 720 × 564 canvas; most notes lie flat and measure 20–30 cm across.

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/dwelling.js:21` | postcard from Sal, one to each second-floor tenant (`letter()`, 28 × 18 cm, drawn at `:33`): printed head, stamp, “Dear NAME,”, two handwritten lines, large signature. Lying on the window desk in seven flats (`homeDesk()`, `src/homes/afterwork.js:324`); propped beside the typewriter at Artie’s (`src/homes/royal.js:199`) | NEW YORK    •    CITY CAB     /     8G47 ⏎ Dear Ruth, ⏎ Keep me two seats in the back. ⏎ I finally got Saturday off. ⏎ Sal / Dear Lou, ⏎ There’s a little sailboat in my trunk. ⏎ Can you fix her mast again? / Dear Iris, ⏎ I sat for you all summer. ⏎ How come you only painted the cab? / Dear Sol, ⏎ Your old watch keeps perfect time. ⏎ My fares keep asking to buy it. / Dear Mina, ⏎ Found the spare button. ⏎ It was in the meter all along. / Dear June, ⏎ The tune you played last night ⏎ was our wedding song. Thank you. (+2: Dear Artie, ⏎ You left chapter seven on the seat. ⏎ Please let the cabbie live. / Dear Ed, ⏎ Took the train for once. ⏎ You were right about the view.) | SAL, TWEE (eight neighbours, eight winsome postcards from the same cab driver, each with a wry kicker; the centre of the “everything orbits Sal” problem) |
| `src/dwelling.js:190` | green board with cream lettering in the entry recess of every second-floor flat (`entry()`, texture `schedule` + id, 1.16 × 0.86 m): a heading and three bulleted lines | BIJOU CINEMA ⏎ Matinée    2 PM ⏎ Evening    7 PM ⏎ Last show 10 PM / WHARF 46 ⏎ Fenders ⏎ Dock lines ⏎ Check the tide / WINTER SALON ⏎ Hang on Friday ⏎ Sketch new cover ⏎ Pick up ochre / REPAIR LOG ⏎ Slipping chain ⏎ Wind by hand ⏎ Call Mrs Hall / ALTERATIONS ⏎ Hem, two inches ⏎ Stitch pockets ⏎ Sal’s buttons / BLUE HOUR ⏎ Sound check ⏎ One last dance ⏎ Home before dawn (+2: SUBMISSIONS ⏎ City Pages ⏎ The Hudson Post ⏎ Try again / TRACKS 12–18 ⏎ Albany ⏎ New Haven ⏎ Poughkeepsie) | GENERIC (a job title and three props for each tenant, the same board in all eight flats), SAL (Sal’s buttons), TWEE (One last dance ⏎ Home before dawn; Try again) |
| `src/upstairs.js:31` | eight two-colour posters, one per second-floor trade (`apartmentArt()`, textures `print0`–`print7`, drawn at `:101`): a big word above the picture and a second below. Framed 1.06 × 1.34 m on the bedroom partition at Sol’s, June’s and Artie’s (`src/flats.js:198`); two small frames in Ruth’s entry (`src/dwelling.js:229`) and two over her bed (`src/homes/supper.js:212`); three under magnets on every second-floor fridge (`src/flats.js:105`, 10 × 12 cm); on pinboards and coffee tables on floors 3 and 4 (`src/suites.js:1056`, `:1150`, `:1199`) | LAST SHOW ⏎ BIJOU / NORTH RIVER ⏎ PIER 46 / SOHO ⏎ ART CLUB / STARS ⏎ 23:15 / GARMENT ⏎ DISTRICT / BLUE HOUR ⏎ LIVE (+2: LETTERS ⏎ NEW YORK / GRAND ⏎ CENTRAL) | GENERIC (souvenir-shop pairs; “LETTERS / NEW YORK” and “STARS / 23:15” mean nothing) |
| `src/homes/prints.js:47` | pencilled margin under the five matted proofs of those posters pegged to a line across Iris’s studio at 46 (`edition()`, strip 44 × 9 cm) | 2 / 5 ⏎ Last Show ⏎ I. Mora (then North River, Soho, Stars, Garment) | – |
| `src/homes/interiors.js:30` | the 100 book spines used on every shelf, sill and floor pile in the flats (`spine()`, atlas `homeSpines`; spines 3–6 cm wide, title only, no author, with a ♦ or ✽ at the foot) | Ginger & Garlic / The Sound of the City / 1955 / A Month in Rome / The Orchard / Jazz on 52nd (+94: about a third are real titles — The Joy of Cooking, Dubliners, Three Lives, To the Lighthouse, Middlemarch, Moby-Dick, Hamlet; the rest are invented: Local Calls, City Atlas, Theater District, Village Lives, Lighthouse Hill, Jackson Heights • RECIPES, The House on the Hill, The Ninth Inning, Swimming Lessons, The Garden Club, The City in Winter, Botany for Beginners, The Met • 1978, Anatomy of a Song, Ghost Signs, The New Apartment, Midtown, The Velvet Rope, 31 One-Act Plays, Chess Openings, South Brooklyn, Marching Band, East of the River, The Neighbor, Canals, Dance in America, Elementary French, Olive Oil, The Knife Grinder, Sailing Lessons, Handmade Houses, Selected Poems, Uncommon Weather, Thirty Seven, After the Ball, Loose Leaves, A City of Strangers, The Morning Paper, Persimmons, The Fire Next Door, Fire Escapes, New York in the 30s, A History of Film, Shadows, How to Read a Score, Beekeeping, Cooking for Two, Spring Training, Riverside, Filigree, An American Album, Piers 1 to 63, New York by Bus, East River Winds, The Landlord, Climbing Roses, Short Stories, Objects in Motion …) | GENERIC (the invented two-thirds: Short Stories, Selected Poems, Midtown, Shadows; and the same hundred spines in a watchmaker’s flat and a seamstress’s) |
| `src/reading.js:145` | cloth-bound notebooks on the half wall by the bed at Iris’s (46) and Mina’s (48) (`volume()`, placed at `src/flats.js:207`; 19 each, title with the owner’s name in small capitals below) | I R I S   •   F I E L D   B O O K S: Alizarin / Cadmium / Ochres / Soapstone / Ultramarine / Shell white (+13: Lake red, Broken colour, North windows, Sunday sittings, Still life, The Hudson, Painted steel, Gold leaf, Oil grounds, Brushwork, The figure, Self portraits, Wet pavements) • A D L E R   •   S W A T C H E S: Harris tweed / Velvet / Shantung / Moire / Flannel / Lace (+13: Grosgrain, Seersucker, Linen, Crepe, Chambray, Duck, Organdy, Taffeta, Velour, Twill, Corduroy, Chiffon, Damask) | (Iris’s are plain working titles; Mina’s list is a fabric glossary) |
| `src/reading.js:46` | NOT DRAWN: nine notebook titles for each of the eight second-floor desks are defined and added to the library, but nothing calls `volume()` for those indexes (36–107) | Ellison • Bijou: Cue sheets / Matinées / Nitrate stock / Night exteriors / Music rights / Lost & found (+3) • Byrne • Pier 46 • Iris Mora • Bell • workshop • Adler • patterns • June Lee • A. North • drafts • Vega • Rail (72 titles in all, e.g. A day on Mars, Unclaimed watches, Two left hands, Chapter seven, Old Penn Station) | (dead text; some of it better than what is on show) |
| `src/homes/post.js:136` | printed and stamped part of every addressed envelope in the flats (`envelope()`, 22 × 11 cm): the name is handwritten, the rest is the same on all nine | NEW YORK  •  NY  10014 ⏎ ✶ ⏎ U.S.  POST ⏎ OCT 26 | – |
| `src/homes/editions.js:354` | keepsake card beside an object on the desk of every resident except Ruth (`keepsake()`, 19 × 10 cm; bold title over a rule, two handwritten lines): the 35 records are listed under “Keepsakes” below | (see Keepsakes) | – |
| `src/homes/editions.js:272` | caption under every framed “edition” print in the flats (`artFor()`, 360 × 480 canvas; several dozen frames on walls, desks and pantry shelves, 17 cm to 1.26 m across): the resident’s keepsake title, or a roman numeral on the second and later prints of the same set | THE MONDAY WASH / ONE LIGHT ON / AROUND THE BLOCK … (the 35 keepsake titles) • I / II / III / IV / V / VI / VII / VIII / IX | LABEL (a title printed under an abstract picture that has no other subject), GENERIC (the numerals) |
| `src/suites.js:225` | caption under the study sketch on a third- or fourth-floor desk, on three loose sheets beside it, and framed over the archive shelves and in the hall (`sketch()`, sheets 15–88 cm): the name of the project the tenant is working on, over a ruled line and a short ink bar where a signature would be (`:226`) | Canal Street model / Tide pool / String recital / Type specimens / Our house / Block castle (+18: Patchwork, Night shift, Birthday cake, Herbarium, Schooner, Signal flags, North Atlantic, Opening night, Swan costume, Letterpress, Picket signs, Press pass, Late edition, Endgame, Contact sheet, Little stage, Spotlights, Night sky) | LABEL (a drawing of the swan costume captioned “Swan costume”, next to the swan costume), GENERIC |
| `src/homes/plumbing.js:643` | raised foundry stamp cast on the underside of each claw-foot bath (`bathtub()`, 24 × 9 cm, face down; readable only from the floor at mouse size) | ALBION  •   USA ⏎ 1902    No. 1808 (brand one of ALBION / EMPIRE / LAKE / WICK / HURON / UNION; year 1902–1948; number 1808 upward) | – |

## 44 Hudson, apartments (over Side B Records)

### 44, second floor: Ruth Ellison, projectionist (`ruth()` in `src/homes/ruth.js`, `bijou()` in `src/homes/bijou.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/ruth.js:83` | two-colour film poster framed on the right-hand wall (`poster()`, 1.04 × 1.51 m): yellow cab, bird and skyline | NIGHT FARE ⏎ A   P I C T U R E   B Y   R U T H   E L L I S O N | SAL (the film; this poster names Ruth as its maker) |
| `src/homes/bijou.js:72` | maker’s plate on the 16 mm projector on the cart (`machine()`, 20 × 6 cm) | BIJOU    •    16 | – |
| `src/homes/bijou.js:168` | grease-pencil labels on the lids of five film cans: four stacked on the floor by the wall, one on the cart (`can()`, 22 × 9 cm) | BIJOU   •   1967 ⏎ LUCA    21  /  7 / REEL TWO ⏎ NORTH PIER     1958 / MARA   •   6.24.67 ⏎ SAFETY / HUDSON    1978 ⏎ SNOW     /    4 / FERRY   •   12 MAY ⏎ KODAK   7222 | GOOD |
| `src/homes/bijou.js:199` | paper tag on the reel leaning against the cans (`film()`, 24 × 8 cm) | A-D  •  10 / 29 ⏎ return to cold storage | – |
| `src/homes/bijou.js:239` | edge printing on the strip of outtakes standing on the floor (3.5 cm high; mouse scale), above a drawn optical soundtrack | EASTMAN        35   △  ○ | – |
| `src/homes/bijou.js:406` | typed note on the walnut coffee table (20 cm) | BIJOU   •   Oct 29 ⏎ Matinee    26 + 2 ⏎ The turnstile sticks. ⏎ Ask Dot about the reel. ⏎ Call the boy on Perry. | GOOD (a list that sounds like a job) |
| `src/homes/bijou.js:417` | handwritten note beside it (21 cm) | Tonight   •   7 pm ⏎ 16 mm     The other end ⏎ R. Ellison, at the booth. ⏎ Two seats held.  DOT + SAL ⏎ Let them in after the titles. | SAL |
| `src/homes/afterwork.js:357` | handwritten note on the light table at the window (`homeDesk(0)`, 28 cm), beside four rows of film frames | Rough cut  /  2:10 ⏎ The pianist’s hand comes down. ⏎ Cut to the boy making the move. ⏎ Stay on the mother’s face. | – |
| `src/keepsakes.js:240` | old programme with a pressed leaf, on the floor behind the window radiator (`keepsakes()`, 11 × 17 cm); the same card is behind the radiator at 47 (Sol) and 50 (Artie) | BIJOU ⏎ NIGHT FARE ⏎ Row M   •   16 ⏎ 12 October | SAL (the film) |

### 44, third floor: Clara and Theo (household 0, “Greenwich House”; `survey()` in `src/homes/river.js`, `canalStreet()` in `src/homes/dining.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/dining.js:51` | five black panels on the dining wall, one letter on each in gold rod (`canalStreet()`, panels 39 × 77 cm, board 2.25 m wide), three tangerines on the ledge below | R A D I O | – |
| `src/homes/river.js:443` | linen survey sheet lying on the floor (`survey()`, texture `surveyWest`, 71 × 50 cm): street names in the block grid | W. 15 ST. / W. 14 ST. / W. 13 ST. / W. 12 ST. / W. 11 ST. / W. 10 ST. ⏎ W. 4 ST. / BLEECKER / HUDSON | – |
| `src/homes/river.js:476` | the same sheet: north arrow and title block | TRUE N ⏎ GRID ⏎ 29° east of north ⏎ GREENWICH VILLAGE ⏎ Lot lines   •   West of Sixth ⏎ C. Lin      /       Sheet 14       1  :  2500 | GOOD |
| `src/homes/river.js:531` | stencil on the canvas carry-all holding the map rolls (28 × 11 cm) | C. LIN ⏎ LAND   SURVEY | – |
| `src/homes/river.js:773` | printed form with pencil sums on Clara’s window desk (`riverMail(0)`, 24 cm) | 44 HUDSON   •   3F ⏎ RTP-8    LEASE RENEWAL ⏎ One year    $2,416 per month ⏎ Sign both copies. ⏎                    2416 ÷ 2 = 1208 ⏎ can I still keep the studio? | GOOD (the sum does the talking; the last line then says it again) |
| `src/homes/river.js:779` | handwritten note on Theo’s window desk (24 cm) | THE BATTERY ⏎ THU, OCT 29     /     ebb tide ⏎ Shells by the old ferry steps. ⏎ One oyster can filter a bathtub. ⏎ Clara, come down with me ⏎ before you sign anything. | TWEE (the oyster fact, then the plea) |

### 44, fourth floor: Zoe and Ken (household 1, “Grad Row”; `specimen()`, `caseDesk()` in `src/homes/hall.js`). Ken’s side holds the stolen Hall watch

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/hall.js:95` | dial of the gold repeater hidden in the boxed type specimen on Ken’s shelf (`locket()`, dial 3.7 cm; mouse scale) | 12 1 2 … 11 ⏎ BRASS & BELL ⏎ NEW YORK ⏎ SWISS | – |
| `src/homes/hall.js:173` | engraving inside the open case back, ringed by nine watchmakers’ scratch marks (4.6 cm) | E. H. ⏎ For all our ⏎ Sundays ⏎ MAY  •  1922 ⏎ JR 7/28 / 36 / D-49 / 511B / JM 5/70 / 814 / SB 94 / K 7/11 / S 14 X | GOOD (the service marks), TWEE (For all our Sundays) |
| `src/homes/hall.js:228` | folded note standing in the box beside the watch (11 × 9 cm) | Mr Bell, ⏎ I lost my nerve at the door. ⏎ I never meant to keep it. ⏎ Check your mail slot Friday. ⏎ I am sorry. | TWEE (the thief explains himself in five tidy lines) |
| `src/homes/hall.js:244` | repair tag lying in the box (8 × 3 cm); matches ticket No. 314 at Brass & Bell | 314   •   E. H. | – |
| `src/homes/hall.js:258` | spine of the pulled slipcase and the three boxed volumes above it | TYPE ⏎ ✦ ⏎ IV / CASLON  •  VOL.  III / OLD STYLE   •   II / BODONI   •   I | – |
| `src/homes/hall.js:287` | typed notice on Ken’s window desk (`caseDesk(1)`, 25 cm) | FINAL NOTICE   •   RENT ⏎ 44 HUDSON,  APT 4B    /    K. SATO ⏎ Balance $1,450     DUE OCT 15 ⏎ Extension declined ⏎ 650 checking + 220 = 870 ⏎ short 580 | GOOD |
| `src/homes/hall.js:298` | pawn slip beside it (22 cm) | BOWERY LOAN & PAWN ⏎ 15 OCT   /   APPRAISAL ONLY ⏎ 18K repeater, “E.H. 1922” ⏎ DECLINED ⏎ Known piece, reported missing. ⏎ Return to owner. | GOOD |
| `src/homes/hall.js:309` | type proof on the same desk (23 cm); one e is printed upside down and ringed in red (`proof()`, `:52`) | OLD STYLE   /   36 pt ⏎ The quick brown fox jumps ⏎ over the lazy dog. ⏎ abcdefghijklmnopqrstuvwxyz ⏎ RECAST   e   e   e   e   e | GOOD |
| `src/homes/hall.js:317` | five wood-type blocks standing on the desk (6 cm each) | B E A N S | – |
| `src/homes/hall.js:620` | envelope on the worktop by Ken’s bed | Evelyn / for Beans | – |
| `src/homes/hall.js:335` | handwritten note on Zoe’s window desk (28 cm) | Zoe, ⏎ Watch the rubato at 42. ⏎ You rush when the radiator ⏎ starts knocking. ⏎ Try it after midnight.  N. | GOOD |

## 45 Hudson, apartments (over Tiny Town Toys)

### 45, second floor: Lou Byrne, boatbuilder (`schooner()`, `lou()`, `cordage()` in `src/homes/river.js`; `teaTable(1)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/river.js:139` | 1939 chart spread on the boat bench under the model yacht (`oldChart()`, texture `northRiver`, 1.12 × 0.69 m): title block, two pier names, a field of depth figures | NORTH RIVER ⏎ 1 ... 4800     •     1939 ⏎ Soundings in feet ⏎ PIER 46  Charles St ⏎ PIER 45  Christopher St ⏎ 3–38 (154 soundings, random) | – |
| `src/homes/river.js:173` | mainsail of the model yacht on the bench (sail about 50 cm) | NY ⏎ 146 | – |
| `src/homes/river.js:280` | typed card on the chart beside the hull (20 × 11 cm) | PIER 46     •     JUNIOR   CLASS ⏎ NY 146     /     FRANCES   P. | – |
| `src/homes/river.js:366` | typed tag lying in the coil of rope on the floor (`cordage()`, 21 × 11 cm) | HUDSON    •    NO 45 ⏎ DUMBWAITER ROPE ⏎ REPLACED    MAY 1987 | GOOD |
| `src/homes/afterwork.js:105` | handwritten note on the low tea table (`teaTable(1)`, texture `short1`, 24 cm), lying on an envelope addressed “F. Perez” (`:202`) | Frances, ⏎ No white gloves on the boat. ⏎ Bring the wool ones.   L. ⏎ PIER 46    •   DAY SAIL   06:10 | GOOD |

### 45, third floor: Sun and Joe Park and the twins, Little Lou and Robin (household 2, “The Parks”; `twins()` in `src/homes/family.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/family.js:68` | mould mark on every toy brick on the play mat (6 mm; mouse scale) | A  •  537 | – |
| `src/homes/family.js:110` | sign on the twins’ brick station (15 × 2 cm) | GRANDMA’S | TWEE |
| `src/homes/family.js:121` | paper strip at the head of the pencil marks on the door jamb (11 × 5 cm), over 27 alternating yellow and grey ticks | L ⏎ R | – |
| `src/homes/family.js:132` | printed school form on the twins’ table (22 cm) | P.S. 3    /    GROUP   B ⏎ Class outing    Pier 46 ⏎ I can chaperone   ✓ ⏎ Two children.   No allergies. ⏎ Signed    Sun Park | GOOD |
| `src/homes/family.js:143` | home-made card on the same table (38 cm): crayon triangles of a quilt (`card()`, `:74`) and a signature in a child’s hand (`:92`) | HAPPY BIRTHDAY HALMONI ⏎ WE DREW YOUR QUILT ⏎ LOU   +    ROBIN | TWEE |
| `src/homes/family.js:174` | card pinned to the wall at child height (23 cm) | MEMBERS ONLY ⏎ Robin   /    roof ⏎ Lou    /    subway ⏎ Grandma    /    both | TWEE |
| `src/homes/linen.js:59` | lying on the lower bunk of the twins’ bed (`bunkFort()`): a long window envelope (24 × 11 cm) with a red stamp and a single blue bar behind the window, and beside it a cream page (18.5 × 23.6 cm) with six blue bars, the last one short like a signature. The comment at `:58` calls it “Frances’s window envelope, airmail stamp and blue ballpoint address” | (no words: one blue bar for the address, six for the letter) | PLACEHOLDER (the story at `docs/people/robin.md:37` gives the words behind the window, ROBIN PARK in blue ballpoint, and Robin’s keepsake card quotes the letter; the object itself is bars) |

### 45, fourth floor: Mrs Park (household 3, “The Sewing Room”; `sewing()`, `dayMail(3)` in `src/homes/family.js`; `tv()`, `parkTea()` in `src/homes/channel.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/family.js:211` | selvedge printed along the edge of every red check swatch on the cutting pile (texture `madder`, 31 × 12 cm) | DAEGU    •    LOT  53     /    COTTON    POPLIN | – |
| `src/homes/family.js:305` | handwritten note pinned beside the half-pieced quilt on the design wall (24 cm) | Lot 53 ⏎ The red from Daegu. ⏎ For Robin when she’s 18. ⏎ If I give it to her now ⏎ she’ll make a tent. | GOOD (a person talking, and a joke that is hers) |
| `src/homes/family.js:336` | handwritten note on her window desk (`dayMail(3)`, 23 cm) | To my good Mrs Park ⏎ If you are still missing a cup ⏎ there is a man at the grate. ⏎ I saw him fishing there ⏎ with a bent spoon.   Lou | TWEE (“To my good Mrs Park”, and one more pointer to the man at the grate; it does not say which Lou, her grandson or Lou Byrne downstairs) |
| `src/homes/channel.js:189` | live television in the corner (`tv()`, screen 56 × 42 cm, texture `hudson1`, redrawn 18 times a second): masthead, clock, channel bug | HUDSON   /   EVENING NEWS ⏎ 4:12  PM (the game clock) ⏎ 1 | – |
| `src/homes/channel.js:28` | the four stories it cycles through, eight seconds each: red strap, headline, subhead | NEW YORK  /  THE WEST SIDE ⏎ WATER MAIN REPAIRS AT PERRY ⏎ Hudson Street detour through Friday / CULTURE  /  ON LOCATION ⏎ NIGHT FARE FILMS DOWNTOWN ⏎ A real New York cab in the final shot / THE VILLAGE  /  PRECINCT 6 ⏎ GOLD WATCH STILL MISSING ⏎ Family hopes for return of 1922 heirloom / THE WEST SIDE  /  LOCAL ⏎ METER RUNNING, DRIVER MISSING? ⏎ Neighbors on the lookout for cabbie Sal | SAL (two of four), GENERIC (a city news channel whose every story is this one block) |
| `src/homes/channel.js:65` | graphics behind the newsreader for stories 1, 2 and 4 (`card()`): street map, clapperboard, a photograph of Sal with a yellow plate | PERRY ST ⏎ HUDSON ST / NIGHT FARE ⏎ 37B   /   TAKE 6 / 8G47 | SAL |
| `src/homes/channel.js:34` | ticker crawling along the foot of the screen | HUDSON ST   •   Crews repair water main at Perry    /    6TH PRECINCT   •   Engraved gold repeater last seen October 14 at Brass & Bell    /    TRANSIT   •   No plans to reopen old Perry St platform    /    ON LOCATION   •   Night Fare wraps tonight    /    WEATHER   •   58° and clear after showers   ·   Good conditions for viewing Saturn    /    COMMUNITY   •   Piano and cello at 48 Hudson, Saturday at six | SAL (the film, one item of six), GENERIC (every item is a clue to something on the block; the weather line is the only one a station would run) |
| `src/homes/channel.js:267` | badge under the tuning dials of the set (12 × 2 cm) | NORTH STAR | – |
| `src/homes/channel.js:280` | typed labels on four video cassettes piled on the cabinet (18 × 3 cm) | PARKS   •   1991 / TAP CLASS / WEDDING / FIRST STEPS | GENERIC |
| `src/homes/channel.js:321` | handwritten recipe on the coffee table beside the tea tray (`parkTea()`, 23 cm) | 수정과     Persimmon tea ⏎ Ginger in a second pot. ⏎ Steep cinnamon 20 minutes. ⏎ Bring the sugar down a bit. ⏎ A pine nut for each of you. | GOOD |

## 46 Hudson, apartments (over Hudson Market)

### 46, second floor: Iris Mora, painter (`iris()` in `src/homes/prints.js`; `portrait()` in `src/dwelling.js`; `teaTable(2)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/dwelling.js:182` | signature in the corner of the unfinished painting on the easel (`portrait()`, texture `iriscab`, 0.9 × 1.08 m): a yellow cab under a low sun, nobody in it | Iris | SAL (the picture is of his cab; his postcard asks why he is not in it) |
| `src/homes/prints.js:91` | pencilled strips on the backs of two stretched canvases leaning face to the wall (`back()`, cursive, 47–55 cm × 3 cm) | Taxi at 3:55     /     Eighth Ave.         I. M.     26 / WAITING FOR EVA      •     LIGHT STUDY    2 | SAL (the first) |
| `src/homes/prints.js:193` | carved block lying on the print chest: the SOHO ⏎ ART CLUB poster, mirror-reversed as a block would be | SOHO ⏎ ART CLUB (reversed) | – |
| `src/homes/afterwork.js:107` | handwritten note on the round tea table (`teaTable(2)`, 24 cm) | Please return the tray ⏎ Bring the cards on Sunday. ⏎ Your father cheats and I’m ⏎ tired of losing to him.    Eva | – |
| `src/homes/afterwork.js:225` | six playing cards fanned on the same table (6 × 8 cm each), and the pack | A ♥ / 7 ♦ / K ♣ / J ♠ / 9 ♥ / 2 ♦ ⏎ FIFTH ⏎ AVE. | – |

### 46, third floor: Jules and Imani (household 4, “The Corner Flats”; `kitchenPost()`, `caseDesk(4)`, `ovenGap()` in `src/homes/hall.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/hall.js:389` | printed summons on Jules’s side of the kitchen counter (28 cm), with a bar code drawn in the corner, on an envelope addressed “Jules   /   46 Hudson 3A” (`:381`) | NEW YORK COUNTY   •   JURY ⏎ SUMMONS FOR JURY SERVICE ⏎ 60 Centre Street   •   Room 452 ⏎ MONDAY   NOV  2     9 AM ⏎ Juror 0473   /   Group 19 ⏎ Bring this notice. | – |
| `src/homes/hall.js:404` | handwritten slip beside the summons (19 cm) | Mel’s court list ⏎ 26–104    K. Sato ⏎ Petty larceny. The watch? ⏎ Ken from 44?  Ask Mel ⏎ before you say a word. | TWEE (a clue written out as a clue; nobody notes their own suspicions with question marks for a reader) |
| `src/homes/hall.js:417` | handwritten order on Imani’s side of the counter (23 cm), beside three birthday candles | Honey cake ⏎ Sift flour twice. ⏎ Walnuts separate, no nuts ⏎ in the cake this time. ⏎ 48 Hudson   •   paid | GOOD |
| `src/homes/hall.js:347` | typed order on Imani’s window desk (`caseDesk(4)`, 20 cm) | IMANI   •   SAT  5 pm ⏎ Ari & Luis     48 Hudson  3F ⏎ 3 tiers, buckwheat honey ⏎ 2 years   •   Lemon flowers ⏎ Three candles for home | – |
| `src/homes/hall.js:464` | rating plate on the back panel under Imani’s gas range, visible with the kick plate off (`ovenGap()`, 15 × 5 cm; mouse scale) | EMPIRE RANGE   •   No. 930116D ⏎ R 430     NAT. GAS   4" W.C. ⏎ TOP   8500 BTU/h     NOV 1993 | – |
| `src/saddles.js:170` | takeaway menu that blew under the same range in 1999 (`menuSheet(true)`, placed at `src/homes/hall.js:503`; 13 × 19 cm, curled) | LUCKY  STAR ⏎ HANDMADE DUMPLINGS ⏎ WEST VILLAGE  /  212 555 0173 ⏎ Pork + chive   4.25 ⏎ Mushroom   3.75 ⏎ Shrimp + ginger   4.50 ⏎ Scallion pancake   1.00 ⏎ AUTUMN 1999 ⏎ Delivery by bicycle | GOOD |
| `src/saddles.js:175` | this autumn’s copy of the same menu, pushed half under each of the three flat doors at 46 (`saddle()`, `:324`): the building whose intercom says NO MENUS | LUCKY  STAR ⏎ HANDMADE DUMPLINGS ⏎ WEST VILLAGE  /  212 555 0173 ⏎ Pork + chive   12.95 ⏎ Mushroom   11.95 ⏎ Shrimp + ginger   13.50 ⏎ Scallion pancake   3.50 ⏎ AUTUMN 2026 ⏎ Open until midnight | GOOD (best joke in the building, and it is made with prices) |

### 46, fourth floor: Fern Dalton (household 5, “The Winter Garden”; `fern()`, `proofMail(5)` in `src/homes/prints.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/prints.js:290` | typed plant label standing in each of three seedling pots on the floor (`seedling()`, 7 × 4 cm) | A   /   17 / B   /   17 / C   /   17 | – |
| `src/homes/prints.js:350` | handwritten field note on the planting bench (30 cm), with her drawing of a park bench and pigeons under the words | Anthony  /   week 8 ⏎ The old man came back today. ⏎ He feeds one pigeon by name. | TWEE |
| `src/homes/prints.js:481` | handwritten note on her window desk (`proofMail(5)`, 24 cm), with a painted ginkgo leaf | FIELD NOTES   /    41 ⏎ Hudson, north pit. Ginkgo. ⏎ Also a small brass boat ⏎ down in the gutter. | – |

## 47 Hudson, apartments (over Luca’s Pizza)

### 47, second floor: Sol Bell, watchmaker (`repair()`, `weights()`, `teaTable(3)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/afterwork.js:519` | typed brass strip in front of the six-wheel demonstration train on the repair bench (`repair()`, 71 × 7 cm): the tooth count of each wheel | 32   19   37   16   24   18   /   LUCY + SOL | TWEE (one more “name + name”) |
| `src/homes/afterwork.js:536` | handwritten shop note at the end of the bench (23 cm) | B & B   //   bench 2 ⏎ Quarter train, bush third arbor. ⏎ 8 lb shell with Sol. ⏎ Will strike but won’t chime ⏎ till Friday. | GOOD |
| `src/homes/afterwork.js:621` | paper label on the end of the brass clock weight lying on the floor (`weights()`, 6 × 4 cm) | 8  LB ⏎ CHIME | – |
| `src/homes/afterwork.js:654` | shop docket on the floor under the weights (36 cm) | BRASS & BELL    /    51 ⏎ Tall case    •   Hudson showroom ⏎ Three weights, only two to wind. ⏎ Return chime weight to Eli. ⏎ No oil on the new carpet. | GOOD |
| `src/homes/afterwork.js:683` | handwritten note pinned between two photographs under the wall shelf (25 cm) | Lucy — ⏎ You know your dad’s silver links? ⏎ One fell out hailing a taxi. ⏎ I heard it hit the curb. ⏎ Don’t tell him yet.    S. | TWEE (a clue that announces itself; “S.” on this block reads as Sal) |
| `src/homes/afterwork.js:111` | handwritten note on the low tea table (`teaTable(3)`, 24 cm), on an envelope addressed “Lucy” (`:202`), beside three painted toy cabs and three blocks still in primer | Lucille, ⏎ The first cab is too long. ⏎ Can you get a hacksaw up here? ⏎ Don’t let Mr. Bell see.   S. | SAL (toy cabs; the signature could be either man) |
| `src/keepsakes.js:240` | the Bijou programme behind the radiator (see 44, second floor) | BIJOU ⏎ NIGHT FARE ⏎ Row M   •   16 ⏎ 12 October | SAL (the film) |

### 47, third floor: Otis and Bea (household 6, “Pier Nine”; `sailmaker()`, `riverMail(6)` in `src/homes/river.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/river.js:599` | stencilled patch on the folded sailcloth on the floor (`sailmaker()`, 28 × 12 cm) | NY    •    146 ⏎ CONSERVATORY   WATER | – |
| `src/homes/river.js:788` | handwritten note on Otis’s window desk (24 cm) | Pier 46    10/31 ⏎ O. — patch the seam at the clew. ⏎ Lou wants the boat by Friday. ⏎ I got Frances in on a wild card! ⏎ Can you take her up on the bus? | – |
| `src/homes/river.js:794` | handwritten recipe card on Bea’s window desk (24 cm) | 8 butters, 2 molasses ⏎ Cut when cool. ⏎ Blue, white, red. Snaps are done. ⏎ Leave the kitchen door ajar. ⏎ She’ll smell them on the stairs. | TWEE (biscuits signalled by flag) |

### 47, fourth floor: Vera, retired ferry deckhand (household 7, “The Chart Room”; `vera()`, `riverMail(7)` in `src/homes/river.js`; `feature(7)` in `src/suites.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/river.js:718` | handwritten card pinned to the inside back of the sea chest, under a photograph (29 cm) | THE  7  O’CLOCK ⏎ I got to take the wheel ⏎ between the Statue and the fort. ⏎ Bea didn’t believe me. ⏎ Here’s the picture.   O. | – |
| `src/homes/river.js:739` | typed citation fixed inside the open lid of the chest (34 cm) | Staten Island Ferry ⏎ PRESENTED TO VERA ⏎ For 32 years at the rail ⏎ and 76,104 safe crossings. ⏎ WHITEHALL  •  2014 | GOOD (the number) |
| `src/homes/river.js:756` | handwritten page of her signal book, lying at table height near the chest (24 cm) | Bea’s code ⏎ Blue, white, red in her window ⏎ means ginger snaps. Go down. ⏎ Red, white, blue in mine ⏎ means I kept the tin. Come up. | TWEE |
| `src/homes/river.js:801` | unfinished letter on her window desk (24 cm) | Dear Whitehall, ⏎ I dream about the turnstiles. ⏎ Still have my striped wool hat. ⏎ I’m going to teach my niece ⏎ the names of the gulls. ⏎ Yours, Vera | TWEE (the names of the gulls) |
| `src/suites.js:1242` | framed sounding sheet on the back wall (`feature(7)`, texture `soundings`, 1.94 × 1.28 m; a small copy lies under the dividers on her desk, `:745`): a 16-point rose over columns of depth figures, no place names | 11 … 99 (135 figures) | GENERIC (a chart of nowhere) |

## 48 Hudson, apartments (over Village Coffee Co.)

### 48, second floor: Mina Adler, tailor (`mina()` in `src/homes/fortyeight.js`; `teaTable(4)`, `homeDesk(4)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/fortyeight.js:360` | three brown-paper pattern pieces hanging from a strip of pine behind the sewing machine (texture `sloper` + n, 57 × 110 cm each): piece letter, name, cutting note, grain arrow | A ⏎ BODICE ⏎ CUT 2  /  5⁄8 ⏎ ↑ / B ⏎ SKIRT ⏎ CUT 2  /  5⁄8 ⏎ ↑ / C ⏎ SLEEVE ⏎ CUT 2  /  5⁄8 ⏎ ↑ | – |
| `src/homes/fortyeight.js:381` | handwritten note on the pattern table (30 cm) | Mina — ⏎ I lost my grandmother’s pearls ⏎ getting out of 8G47, at 3.55. ⏎ I left my number with you. ⏎ The clasp has our initials.    D. | SAL (his cab, his minute), TWEE (a clue with a medallion number in it) |
| `src/homes/fortyeight.js:392` | typed work ticket beside it (20 cm) | M. ADLER     /   355 ⏎ D + N   •   shorten navy coat ⏎ Pick up by 4 on the 29th ⏎ Return spare pearl button. | GOOD |
| `src/homes/fortyeight.js:401` | engraving on half a gold clasp caught in a cuff on the table (4 mm; mouse scale) | D + N | TWEE (the same pair of initials scratched in the cement outside) |
| `src/homes/fortyeight.js:433` | woven name tape on the pile of folded cloth by the door (22 × 5 cm) | LEO  •  JANE  •  ROSE ⏎ JOE  •  ROBIN  •  LOU | – |
| `src/homes/afterwork.js:113` | handwritten note on the low tea table (`teaTable(4)`, 24 cm), beside a red purse and a ring of 18 pearls | The little red purse ⏎ Check the lining. Sometimes the ⏎ pearls roll through a hole in it. ⏎ I’ll bring a torch.    D. | – |
| `src/homes/afterwork.js:424` | handwritten note in the baize-lined tray on her window desk (`homeDesk(4)`, texture `missingPearl`, 31 cm) | D — ⏎ The clasp let go in the cab. ⏎ I have counted 48 pearls. ⏎ Can you put them back the ⏎ way they were?    M. | SAL (the cab), TWEE (third note about the same necklace in one flat) |

### 48, third floor: Ari and Luis (household 8, “The Duet”; `duet()`, `firstRecital()` in `src/homes/fortyeight.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/fortyeight.js:522` | luggage label on the cello case in the chimney recess (18 × 8 cm) | L. G.   •   NYC ⏎ BAY RIDGE | – |
| `src/homes/fortyeight.js:545` | typed programme on the coffee table (32 cm) | SATURDAY   /   6 pm ⏎ Ari & Luis   •   Piano and cello ⏎ 48 Hudson, third floor ⏎ A song our mothers sang ⏎ The Blue Danube ⏎ Repeat until the cake comes. | TWEE |
| `src/homes/fortyeight.js:557` | handwritten card on the same table (19 cm), lying on an envelope addressed “Sal   /   8G47” (`:549`) | Sal, ⏎ Thank you for driving us ⏎ to City Hall in the rain. ⏎ Two years this Saturday. ⏎ Ari & Luis | SAL, TWEE (he drove them to their wedding as well) |
| `src/homes/fortyeight.js:568` | unfinished note on the same table (17 cm): the last line stops mid-sentence | C — ⏎ I heard the last song. ⏎ I was still there when ⏎ you left with M. ⏎ ⏎ I can’t ask you to | TWEE (teen-novel heartbreak, initials only, trailing off) |
| `src/suites.js:630` | sheet on the little music stand on their window desk (`project('Opening night')`, 39 × 30 cm): ten ruled lines with one dot on each | (no notes, no title) | PLACEHOLDER |
| `src/homes/linen.js:227` | on Ari and Luis’s bedspread (`onSpread('ari')`): two ivory sheets side by side (20 × 28 cm each), each ruled with ten evenly spaced dark lines, and a red pencil | (no notes, no words) | PLACEHOLDER (two pages of something being marked up; could pass for blank ruled paper) |

### 48, fourth floor: Celeste, costume maker (household 9, “The Costume Shop”; `celeste()` in `src/homes/fortyeight.js`; `dayMail(9)` in `src/homes/family.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/fortyeight.js:236` | typed cleaner’s ticket on the cutting-room floor among the bolts (22 cm) | HARBOR CLEANERS ⏎ 812    •   C. Lewis ⏎ Ivory silk bodice ⏎ Pick up Friday. No steam. ⏎ Paid     $14.00 | GOOD |
| `src/homes/fortyeight.js:247` | handwritten note beside it (22 cm) | Navy silk    •    18 in ⏎ Mina sent it up this way. ⏎ Where did the gold corner go? ⏎ Look down through the grate ⏎ after the rain. | TWEE (a riddle left on the floor for the player) |
| `src/homes/fortyeight.js:258` | unfinished letter on the floor (24 cm) | A — ⏎ I thought I’d have time ⏎ to tell you before Thursday. ⏎ We didn’t mean for you to sit ⏎ through that set alone.    C. | TWEE (the other half of the heartbreak downstairs) |
| `src/homes/fortyeight.js:269` | second unfinished letter (24 cm): the last line is struck through with one stroke of the pen | M — ⏎ I’ll bring the thermos. ⏎ What if A comes too? ⏎ ⏎ I won’t go up there unless | TWEE |
| `src/homes/family.js:350` | typed ticket on her window desk (`dayMail(9)`, 22 cm) | HARBOR CLEANERS ⏎ No. 812    /    IVORY BODICE ⏎ Picked up  10/28 ⏎ Sleeves released    x  2 ⏎ Two loose seed pearls | GOOD |

## 49 Hudson, apartments (over The Night Owl)

### 49, second floor: June Lee, pianist (`june()`, `pedals()`, `teaTable(5)` in `src/homes/afterwork.js`; piano in `src/dwelling.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/dwelling.js:388` | sheet music open on the upright (`studio()` case 5, cream sheet 62 × 41 cm): four staves of five iron lines, 84 black blocks placed on a sine wave | (no title, no tune) | PLACEHOLDER |
| `src/homes/afterwork.js:753` | gilt lettering on the fallboard of the piano (`pedals()`, 28 × 4 cm) | H  A  M  B  U  R  G | – |
| `src/homes/afterwork.js:764` | brass tag on the floor by the pedals (2 × 1 cm; mouse scale) | NO.    4 | – |
| `src/homes/afterwork.js:118` | typed door list on the round tea table (`teaTable(5)`, 24 cm), beside a wrapped sandwich | THE NIGHT OWL ⏎ Guest list   /   THU 29 ⏎ June Lee Trio   •   S. + 1 ⏎ No charge for a driver in uniform | SAL |

### 49, third floor: Kay and Rosie (household 10, “The Union Flat”; `posterBoards()`, `nightMail(10)` in `src/homes/afterwork.js`; `chair()` in `src/homes/dining.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/dining.js:134` | red placard on a stick on the dining wall, beside a folding chair with a duck on the seat (`chair()`, placard 97 × 68 cm, letters 39 cm, built from cream rods) | SIT | GOOD |
| `src/homes/afterwork.js:953` | handwritten card pinned to the partition at desk height (27 cm) | ONE VOTE EACH ⏎ No more standing all day. ⏎ Put a chair at every till. ⏎ Let the night boys sit, too. | GOOD |
| `src/homes/afterwork.js:931` | four poster boards leaning in a stack against the wall (63–89 cm wide): Kay’s “edition” prints, captioned as in the shared row | THE OTHER SEVEN / I / II / III | LABEL |
| `src/homes/afterwork.js:1101` | handwritten note on Kay’s window desk (`nightMail(10)`, 24 cm) | Meeting at 7 ⏎ Resolution to follow. ⏎ Good for one vote. Please bring ⏎ your own folding chair. ⏎ Kay, the other seven are coming. | – |
| `src/homes/afterwork.js:1107` | handwritten note on Rosie’s window desk (24 cm) | Yes, even on Sunday ⏎ The chair goes behind the hosiery ⏎ counter at once.   Rosie ⏎ P.S. Get Kay to write it up. | – |
| `src/homes/linen.js:243` | on Kay’s bedspread (`onSpread('kay')`): two gold tickets (12.6 × 6.9 cm each) with a cross line near one end for the stub and three short dark bars for the print. The same pair lies on Dario’s bed at 51, third floor, in pink | (no words: three bars a ticket) | PLACEHOLDER |

### 49, fourth floor: Hal and Mel, Village Gazette (household 11, “The Newsroom”; `proofWall()`, `caseDesk(11)`, `halls(11)` in `src/homes/hall.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/hall.js:530` | galley proof pinned to the cork board over Mel’s bench (62 cm) | VILLAGE GAZETTE    /    PROOF ⏎ GOLD REPEATER GONE ⏎ West Village family seeks heirloom ⏎ Missing October 14 after delivery ⏎ through rear of 51 Hudson. Police ⏎ ask pawn shops to hold the piece. ⏎ Mel    •    Thursday edition | GOOD |
| `src/homes/hall.js:542` | editor’s slip pinned under it (35 cm) | CROP  6B ⏎ Keep his face out. ⏎ Nobody is convicted. ⏎ Call E. Hall once more. ⏎ — H | GOOD (the best note in the buildings: an instruction with a conscience in it) |
| `src/homes/hall.js:571` | caption strip under the enlarged negative on the same board (texture `contact6b`, 43 × 46 cm) | 06 B    14 OCT    16.53    ALLEY | GOOD |
| `src/homes/hall.js:372` | handwritten note on Mel’s window desk (`caseDesk(11)`, 18 cm), on an envelope addressed “Mel   /   49 Hudson, 4F” (`:364`) | Three down ⏎ If you got GREEN, ⏎ I still have it. ⏎ ⏎ 5 across, at the pool. | TWEE (a crossword romance) |
| `src/homes/hall.js:645` | this evening’s Village Gazette on top of seven bundles of back issues on the floor by Mel’s shelves (`halls(11)`, 42 × 29 cm; the front page inventoried under “Village Gazette” above) | (see Village Gazette) | – |
| `src/homes/hall.js:594` | typed sheet pinned to the cork board on Hal’s side (75 cm) | Last nights on the desk ⏎ NEWS   •   2 a.m. Oct 30 ⏎ West Side water main, update ⏎ Hold page one until 11. ⏎ Do not run train rumor. ⏎ Keep the puzzle. | GOOD |
| `src/homes/hall.js:607` | handwritten slip pinned beside a photograph (36 cm) | 6th Precinct ⏎ Case 26–104 ⏎ Court list on Mel’s wall. ⏎ Did he come back? | – |
| `src/homes/hall.js:359` | old clipping on Hal’s window desk (`caseDesk(11)`, 28 cm) | Village Gazette   •   1984 ⏎ CLASSIFIEDS     OCTOBER 17 ⏎ LOST   /   Hudson at Perry ⏎ Silver St. Christopher medal ⏎ fell through the curb grate. ⏎ Chain broken. Sentimental value. ⏎ Ask for Hal at this paper. | GOOD |

## 50 Hudson, apartments (over Lenox Books)

### 50, second floor: Artie North, novelist (`artiesDesk()`, `wastebasket()` in `src/homes/royal.js`; `artie()`, `teaTable(6)`, `homeDesk(6)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/royal.js:19` | typed manuscript page standing in the Royal on his writing desk (`manuscript()`, texture `page114`, 24 × 23 cm; every character struck separately in Courier) | NORTH   /   THE OTHER SHIFT                    114 ⏎ SEVEN    THE LONG BLOCK ⏎ At four-thirty the shadow of the water tower ⏎ crossed Hudson like a closing curtain. Sal left ⏎ the meter at $4.80 and got out. He did not even ⏎ bother to lock the door. ⏎ “Nobody walks away from a warm cab,” Vic said. ⏎ “Unless they spot something smaller than a dime ⏎ shining by the grate.” ⏎ The two of us got down on all fours to look. | SAL, TWEE (the game’s premise retold as a tenant’s novel, “like a closing curtain” and all) |
| `src/homes/royal.js:53` | red-pencil corrections on that page: a word written in under the last paragraph and a query at the foot | glittering ⏎ Why just the two? | – |
| `src/homes/royal.js:178` | gilt badge on the typewriter (7 × 2 cm) | R O Y A L | – |
| `src/homes/royal.js:76` | the 43 key tops (1.4 cm each) | 2 3 4 5 6 7 8 9 0 - = ⏎ Q W E R T Y U I O P ½ ⏎ A S D F G H J K L ; ’ ⏎ Z X C V B N M , . / | – |
| `src/homes/royal.js:214` | typed sheet on the pile of paper left of the typewriter (26 cm) | VII   •   extra innings ⏎ Queensboro Plaza. Wind. ⏎ Vic, on the platform, ⏎ tries to comb his last seven ⏎ hairs across his head. | GOOD |
| `src/homes/royal.js:272` | typed rejection slip on the floor among the crumpled sheets by the wastebasket (`wastebasket()`, 22 cm) | FRONT STREET   /   Books ⏎ Dear Mr. North, ⏎ Thank you for sending Chapter Six. ⏎ We are looking for fiction. ⏎ We know who drove that cab. ⏎ Cordially,   R. Clay | SAL, GOOD (the one Sal joke that lands) |
| `src/homes/afterwork.js:453` | handwritten draft on the other desk at the window (`homeDesk(6)`, 32 cm), on two envelopes addressed “M. Russell,  7 Grove Street” and “EDITOR  /   The Gazette” (`:444`) | Draft  /  for Lenox ⏎ Dear Manny, ⏎ I owe you two books and my life. ⏎ Tell your mother the man in ⏎ chapter seven is nobody she knows. | SAL (chapter seven again) |
| `src/homes/afterwork.js:823` | newspaper clipping pinned under the wall shelf (`artie()`, 39 cm) | HERE COMES THE 7 ⏎ Every evening the apartment ⏎ goes dark for a moment. ⏎ Then seven hundred people ⏎ go past in a yellow light. ⏎ One always has a book open. | GOOD (until the last line) |
| `src/homes/afterwork.js:123` | handwritten note on the low table (`teaTable(6)`, 24 cm), on an envelope addressed “Artie” (`:202`) | READER’S REPORT ⏎ I can tell when he’s lying. ⏎ Listen to the sentence with ⏎ the kitchen clock.  It’s too long. ⏎ Please send seven again.   M. | – |
| `src/keepsakes.js:240` | the Bijou programme behind the radiator (see 44, second floor) | BIJOU ⏎ NIGHT FARE ⏎ Row M   •   16 ⏎ 12 October | SAL (the film) |

### 50, third floor: Gia and Gita (household 12, “The Gambit”; `gambit()` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/afterwork.js:996` | carbon copy on the coffee table beside the chess clock (24 cm) | POSTCARD    /    COPY ⏎ Manny Ortiz ⏎ 34. Rd8+     Your move, old friend. ⏎ Come up for soup when it’s cold. ⏎ G.  +  G. | TWEE (Your move, old friend) |

### 50, fourth floor: Dee Ruiz, photographer (household 13, “Gallery West”; `darkroom()`, `proofMail(13)` in `src/homes/prints.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/prints.js:383` | typed figures under the six bands of a test strip on the darkroom floor (4 × 1 cm each; mouse scale) | 5 / 10 / 15 / 20 / 25 / 30 | – |
| `src/homes/prints.js:440` | maker’s plate on the head of the enlarger (14 × 9 cm) | OMEGA ⏎ D-II | – |
| `src/homes/prints.js:455` | handwritten note on the enlarger table (23 cm) | DARKROOM   /   27 ⏎ Before frame one. ⏎ Enlarge the elbow in 7. ⏎ Sunday   10 am ⏎ Two soft pencils for Gia. ⏎ One roll of film for me. | – |
| `src/homes/prints.js:508` | handwritten note on her window desk (`proofMail(13)`, 23 cm) | Sunday at the river ⏎ Dee, can you make two prints? ⏎ I want to send his mother one. ⏎ And the photographer will be ⏎ in the picture this time.   Gia | TWEE |

## 51 Hudson, apartments (over Brass & Bell)

### 51, second floor: Ed Vega, railway dispatcher (`edDesk()`, `ed()`, `teaTable(7)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/afterwork.js:554` | two copies of a baseball scorecard open on the score table at the window (`edDesk()`, texture `hittingCard`, 36 × 43 cm): ruled grid, nine batters, plays pencilled in at random | FLUSHING    •    9/26 ⏎ VISITOR   1  2  3  4  5  6  7  8  9 ⏎ Soto / Lindor / Nimmo / Thomas / McNeil / Alvarez / Acuna / Mendoza / Núñez ⏎ R  H  E ⏎ K / F8 / 6–4 / 1B / P3 / BB ⏎ Dad calls it a hit.      I have it down E4. | GOOD (the footnote is a whole family in nine words) |
| `src/homes/afterwork.js:869` | typed strip on the leather dispatch bag on the floor (`ed()`, 29 × 6 cm) | E.  ROONEY     /    EASTERN   DIV. | (the mailbox, the intercom and the neighbours call him Ed Vega) |
| `src/homes/afterwork.js:889` | carbon form on the floor in front of the bag (26 cm), with carbon smudges and a boxed lower half | TRAIN ORDER  •  19 ⏎ No. 23    /   MOTT HAVEN ⏎ Extra 201 east has right over ⏎ No. 17 Hudson to Spuyten Duyvil. ⏎ Complete   3.24 pm    SGT ⏎ Copied   E. R. | GOOD |
| `src/homes/afterwork.js:127` | handwritten note on the low table (`teaTable(7)`, 24 cm), beside a photograph and a baseball | From Dad ⏎ Ed, I’ve marked the seat. ⏎ You take the aisle. ⏎ I won’t be getting up this time. | GOOD |

### 51, third floor: Dario and Nina (household 14, “Barre House”; `barre()`, `nightMail(14)` in `src/homes/afterwork.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/afterwork.js:1053` | label on the end of the rosin box on the floor by the mirror (`barre()`, 21 × 3 cm) | P I N E     R O S I N | LABEL (true to life) |
| `src/homes/afterwork.js:1116` | handwritten note on Nina’s window desk (`nightMail(14)`, 24 cm) | Nina, ⏎ I can see her feet from the aisle. ⏎ Watch the peas slide across ⏎ the floor on the turn. ⏎ Dolly cheats.   D. | – |
| `src/homes/afterwork.js:1122` | handwritten note on Dario’s window desk (24 cm), beside six gel swatches | UPSTAIRS   /   5 pm ⏎ Bring blue and red gels. ⏎ Tell Asha I’m sorry about ⏎ the jumping during Saturn. ⏎ Row K, seats 5 & 7    •    Late | – |
| `src/homes/linen.js:243` | on Dario’s bedspread (`onSpread('lights')`): the same pair of tickets as on Kay’s bed at 49, here in pink; his desk note in the row above mentions “Row K, seats 5 & 7” | (no words: three bars a ticket) | PLACEHOLDER (same model as at 49; counted once there) |

### 51, fourth floor: Asha (household 15, “Asha’s place”; `friday()`, `tea()` in `src/homes/friday.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/homes/friday.js:64` | label under the paint pot beside the bird mobile on the window seat (`birthday()`, 5 × 4 cm) | NO. 14 ⏎ AZURE | – |
| `src/homes/friday.js:136` | auction slip on the kitchen worktop (`tea()`, 22 cm), with Saturn drawn in pen | P.S. 3   •   Spring auction ⏎ LOT  16    One hour at the telescope ⏎ Admit two   •   A. Sen ⏎ Veal   12.95 × 3 = 38.85 ! ⏎ Good for dinner Friday. ⏎ In any weather.    A. | GOOD |
| `src/homes/friday.js:160` | handwritten shopping note beside a plate on the same worktop (18 cm) | From Connie’s box ⏎ 14 littlenecks • 2 lemons ⏎ Half a loaf, yesterday’s ⏎ A splash of white ⏎ Ask for extra ice | GOOD |

## Keepsake cards (one on each resident’s desk; 35 records in `docs/people/*.md`)

Each record is the last line of a resident’s short story, in the form `<!-- keepsake ["TITLE","line one","line two","object","#colour"] -->`; `tools/claude/build-review.mjs` collects them into the build constant `RESIDENTS`, and `keepsake()` (`src/homes/editions.js:350`) draws each as a cream card, 19 × 10 cm (17 × 9 cm on the upper floors), with the title in bold coloured capitals over a rule and the two lines in italic underneath, lying beside a small object (radio, bundle of letters, ticket stack, pencils, spools, film cans, teapot, candle, plant, spectacles). Placed on the window writing desk of each second-floor flat except Ruth’s (`homeDesk()`, `src/homes/afterwork.js:321`) and on every window desk on the third and fourth floors (`workshop()`, `src/suites.js:861`); Asha’s is on her window seat as well (`src/homes/friday.js:188`). The title is also the caption under that resident’s framed prints (see “artFor captions” above). Ruth has no record.

Read as a set: thirty-five cards of one shape, each the fond last line of a story the player cannot read anywhere in the world. Without the story they are riddles; with it they are punchlines. Six repeat a note that is already lying in the same flat (Asha, Dee, Mel, Nina, Dario, Kay).

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `docs/people/architect.md:62` | Clara’s desk, 44 third floor; beside a radio | THE O IN RADIO ⏎ Save the last window ⏎ for me, please. | TWEE |
| `docs/people/theo.md:58` | Theo’s desk, 44 third floor; radio | THE PELHAM BAY HOUR ⏎ Sunday. Meet me upstairs. ⏎ I know which exit. | GENERIC |
| `docs/people/zoe.md:48` | Zoe’s desk, 44 fourth floor; ticket stack | THE REST OF IT ⏎ Start at the pencil line. ⏎ Give me a little nod. | TWEE |
| `docs/people/ken.md:52` | Ken’s desk, 44 fourth floor; letters | SIX O’CLOCK PEOPLE ⏎ Bring your coffee. ⏎ We still go at six. | GENERIC |
| `docs/people/lou.md:54` | Lou’s desk, 45 second floor; pencils | THE MONDAY WASH ⏎ Bigger loop works fine ⏎ Come uptown Monday. | SAL (in the story this is written on the back of Sal’s postcard) |
| `docs/people/sun.md:64` | Sun’s desk, 45 third floor; ticket stack | ACROSS THE WAY ⏎ For sitting on the car. ⏎ One picture of me. | – |
| `docs/people/joe.md:66` | Joe’s desk, 45 third floor; radio | THE LATE GAME ⏎ Visiting announcer ⏎ Please do the voices | TWEE |
| `docs/people/littlelou.md:66` | Little Lou’s desk, 45 third floor; letters | A JOB FOR LOU ⏎ Dear Lou, ⏎ Can you come down to play? | TWEE |
| `docs/people/robin.md:62` | Robin’s desk, 45 third floor; pencils | DEAR ROBIN ⏎ He did his own bangs. ⏎ Yours truly, Frances | – |
| `docs/people/park.md:62` | Mrs Park’s desk, 45 fourth floor; spools | TWO-MINUTE VACATION ⏎ Roll up your pants. ⏎ Have a nice trip. | TWEE |
| `docs/people/iris.md:54` | Iris’s desk, 46 second floor; pencils | ONE LIGHT ON ⏎ Bulb went. I’m home. ⏎ Love, Eva | GOOD |
| `docs/people/jules.md:61` | Jules’s desk, 46 third floor; radio | HUDSON STREET NIGHTS ⏎ Send the score. ⏎ I fell asleep. | – |
| `docs/people/imani.md:52` | Imani’s desk, 46 third floor; candle | THREE TIMES THROUGH ⏎ Sunday. Come hungry. ⏎ Learn the words. | TWEE |
| `docs/people/fern.md:63` | Fern’s desk, 46 fourth floor; plant | BROADLEAF PLANTAIN ⏎ Miss Fern from above. ⏎ Also seen this way. | – |
| `docs/people/sol.md:50` | Sol’s desk, 47 second floor; spectacles | AROUND THE BLOCK ⏎ Six cabs by Christmas ⏎ Windows extra. Love, Lu | TWEE (cabs again, though these are painted on watch hands) |
| `docs/people/otis.md:54` | Otis’s desk, 47 third floor; letters | BY PARCEL POST ⏎ Next piece is heavy. ⏎ Meet the five ten. | GOOD |
| `docs/people/bea.md:58` | Bea’s desk, 47 third floor; pencils | TWO FISH IN A TANK ⏎ Do you know how to ⏎ drive this thing? | TWEE |
| `docs/people/vera.md:65` | Vera’s desk, 47 fourth floor; teapot | THE FIVE TEN ⏎ Supper for four. ⏎ Bring the good teapot. | TWEE |
| `docs/people/mina.md:60` | Mina’s desk, 48 second floor; spools | THE GREEN COAT ⏎ Hudson to Coney Island ⏎ Return fare, both cuffs | SAL, GOOD (the fare is Sal’s, paid in tailoring; he is not named) |
| `docs/people/ari.md:59` | Ari’s desk, 48 third floor; letters | SIDE B ⏎ Anyone going to Bay Ridge? ⏎ I am. Wait by the piano. | TWEE |
| `docs/people/luis.md:58` | Luis’s desk, 48 third floor; ticket stack | SECOND CELLO ⏎ Grand Central Oyster Bar ⏎ Good for two | GOOD |
| `docs/people/celeste.md:55` | Celeste’s desk, 48 fourth floor; spools | THE OTHER SWAN ⏎ Save me a seat. ⏎ Love, Celeste | TWEE, GENERIC |
| `docs/people/june.md:56` | June’s desk, 49 second floor; radio | EVERYBODY HOME ⏎ Bring the slippers. ⏎ We’ll move the tables. | SAL, TWEE (in the story the invitation is to “Mrs. Sal”) |
| `docs/people/kay.md:46` | Kay’s desk, 49 third floor; ticket stack | THE OTHER SEVEN ⏎ Good for one vote ⏎ Admit the chair | TWEE (repeats her desk note) |
| `docs/people/rosie.md:55` | Rosie’s desk, 49 third floor; pencils | HOSIERY ⏎ Thanks from the night boy ⏎ I’m sitting down to write | TWEE |
| `docs/people/hal.md:51` | Hal’s desk, 49 fourth floor; pencils | PENCIL CUP ⏎ Dad, roll up the rug. ⏎ I told him about Soup. | TWEE |
| `docs/people/mel.md:53` | Mel’s desk, 49 fourth floor; letters | THURSDAY NIGHT ⏎ If you got green, ⏎ I still have it. | TWEE (repeats the note 20 cm away) |
| `docs/people/artie.md:66` | Artie’s desk, 50 second floor; letters | THE OTHER SHIFT ⏎ He lives to eighty. ⏎ Kindly advise. | – |
| `docs/people/gia.md:53` | Gia’s desk, 50 third floor; pencils | THE SECOND ROOK ⏎ Bring two soft pencils. ⏎ I want him to show me. | – |
| `docs/people/gita.md:59` | Gita’s desk, 50 third floor; teapot | ADVICE IN WRITING ⏎ Let her help this once. ⏎ It’s her birthday. | TWEE |
| `docs/people/dee.md:51` | Dee’s desk, 50 fourth floor; film cans | BEFORE FRAME ONE ⏎ Two soft pencils for Gia. ⏎ One roll of film for me. | (repeats the darkroom note) |
| `docs/people/ed.md:52` | Ed’s desk, 51 second floor; radio | THE OFFICIAL SCORER ⏎ Visitors on the left ⏎ Mets up by one | – |
| `docs/people/nina.md:61` | Nina’s desk, 51 third floor; film cans | THE PEAS ⏎ Dolly cheats. ⏎ Watch her feet. | (repeats her desk note) |
| `docs/people/lights.md:57` | Dario’s desk, 51 third floor; ticket stack | LATE SEATING ⏎ Row K, seats 5 and 7 ⏎ Wait for the chain | (repeats his desk note) |
| `docs/people/asha.md:62` | Asha’s desk and window seat, 51 fourth floor (two copies); ticket stack | LOT 16 ⏎ Good for dinner Friday. ⏎ In any weather. | (repeats the auction slip on her worktop) |
| `src/homes/editions.js:346` | the “ticket” object beside six of those cards (Zoe, Sun, Luis, Kay, Dario, Asha): a stack of five cream slips, the top one printed with five ink bars | (no text) | PLACEHOLDER (small: 16 × 9 cm; the bars run across the short side, so they may be meant as a printed pattern rather than as lines of words) |

## Back yards (behind each building; `backyard()` in `src/yards.js`, `courtyard()` in `src/court-life.js`, `patio()` in `src/patio.js`)

### All yards

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/yards.js:76` | iron plate with cream capitals on the hall side of the back door of six buildings (`rearExit()`, 60 × 17 cm, at eye height); the doors at 45 and 48 stand open and have none | KEEP LATCHED (44) / SORT GLASS (46) / BACK YARD (47) / STILL HOT (49) / NO SMOKING (50) / MIND THE CAT (51) | LABEL (BACK YARD: the owner’s own example), TWEE (MIND THE CAT) |
| `src/yards.js:165` | faded paint on the rear brick wall of two buildings, facing the yard (`back()`, 2.4 × 0.9 m, 2.2 m up) | NO BALL ⏎ PLAYING (45) / PLEASE ⏎ CLOSE GATE (50) | GOOD (the first one) |
| `src/street-furniture.js:564` | lid labels on the two wheeled bins in each yard’s slatted enclosure (`binBay()`, 21 × 8 cm) | NYC Bin / FOOD SCRAPS | LABEL (true to life) |
| `src/street-furniture.js:566` | typed address tag stuck on each of those bins (13 × 4 cm) | 44 HUDSON (and 45 … 51) | – |

### Yard of 44 (Side B Records): a dig in the paving

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/archaeology.js:131` | raised lettering in the glass of a green chemist’s bottle standing in the old privy layer (`flasks()`, bottle 17 cm, letters 1 cm) | H.STERN ⏎ N.Y. | – |
| `src/archaeology.js:231` | stencil on the burlap sack of sieved soil under the garden screen (`wash()`, 55 × 38 cm) | CATSKILL GRAIN ⏎ 50 LB   •   FEED | – |

### Yard of 45 (Tiny Town Toys): the children’s yard

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/court-life.js:82` | pink chalk on the paving beside a child’s bicycle (`firstLap()`): a start line a metre long, one word in capitals 16 cm high, an arrow, and a yellow sun with a smile and two blue eyes | START | TWEE (the smiling sun; the word is fine) |
| `src/patio.js:244` | hand-lettered board on the front of a launch pad made from a pallet and fence boards (`play()`, 71 × 39 cm) | MISSION  3 ⏎ O T I S    TO   MARS ⏎ Crew needed! | TWEE |

### Yard of 46 (Hudson Market): raised beds

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/court-life.js:629` | white marker on a stake at the foot of each of five tomato cages (`marketBeds()`, 5 × 4 cm) | BLACK ⏎ KRIM / TINY ⏎ TIM / LEMON ⏎ BOY / COSTO ⏎ LUTO / RED ⏎ PEAR | GOOD (LABEL only in the sense that any plant marker is) |

### Yard of 47 (Luca’s Pizza): the fig tree and the air shaft

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/court-life.js:409` | wooden tag on a stake at the foot of the fig tree wrapped for winter (`wrappedFig()`, 43 × 15 cm) | FICO NERO   •   AVELLINO ⏎ Ferrara   1899   /   third cutting | GOOD |
| `src/shaft.js:61` | airmail letter lying on the floor of the air shaft, held by a brass washer (`figLetter()`, 23 × 15 cm; blue and red chevron border, a ring left by a cup) | A E R O G R A M M E    •    P A R   A V I O N ⏎ 18 April 1971 ⏎ Luigi — the figs took! ⏎ Both cuttings. I have them in ⏎ the blue pot near the stove. ⏎ Save two slips for me. ⏎ Love, Ida | GOOD |
| `src/shaft.js:164` | lithographed sides of a wind-up tin milk van on the shaft floor (`tinVan()`, 13 cm long; lettering 7 cm) | LUTZ’S   DAIRY ⏎ MILK ⏎ BUTTER ⏎ CREAM ⏎ 46 | GOOD (and it agrees with the old tile at 46: H. LUTZ · GROCER) |
| `src/court-life.js:739` | dial of a small wooden radio on a window sill in the shaft (26 × 16 cm) | 89     92     97   104 ⏎ T U N E   •   F M | GENERIC |

### Yard of 49 (The Night Owl): the back bar

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/patio.js:279` | painted board under the canopy of the outdoor bar (`backBar()`, 1.6 × 0.4 m) | STAFF   MEAL   •   4:15 | GOOD |

### Yard of 51 (Brass & Bell): the cat’s shelter

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/court-life.js:560` | handwritten card under a pebble on the roof of the cat shelter, over two bowls (`shelter()`, 34 × 19 cm) | THURS   /   4:30 ⏎ Otis ate. Water changed. ⏎ Back at 8.   — A. | (Otis is the cat; the name is also on the children’s launch pad at 45, and a tenant at 47 is called Otis as well) |

Yards of 48 and 50 have no writing beyond the bins (48: an ailanthus and stacked chairs; 50: a birch, a bed and a chair).

## Roofs (up the stairs of each building; `rooftopWorks()` in `src/towers.js`, `roofLife()` in `src/high-life.js`)

The bulkhead door signs (44 HUDSON ⏎ STAIR W, LATCH BULKHEAD, ROOF EXIT) are listed with the stair halls above.

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/drains.js:114` | maker’s plate bolted to the staves of the three cedar water tanks, on 44, 47 and 51 (`certificate()`, 45 × 24 cm) | S. KAPLAN & SONS ⏎ CEDAR TANK CO.   •   NY ⏎ NO. 519     1976 (44) / NO. 630     1981 (47) / NO. 778     2007 (51) | – |
| `src/high-life.js:183` | liner of an old red bottle cap on the roof of 44, beside a tennis ball (`ballGame()`, 2 × 1 cm; mouse scale) | 2¢ | – |
| `src/high-life.js:73` | red stitching in the hem of a towel on top of the laundry basket on the roof of 45 (`washday()`, letters 1 cm) | F. Byrne | – |
| `src/loft.js:209` | painted board over the pigeon loft on the roof of 46 (`loft()`, 1.6 × 0.2 m) | WEST VILLAGE  •  HOMING CLUB | – |
| `src/high-life.js:225` | tally card lying on the crate beside a portable radio on the roof of 49 (`receiver()`, 24 × 20 cm, pencil beside it) | 1969    WORLD   SERIES ⏎ BATTER     1   2   3   4   5 ⏎ H.   ///   x    o    /    x ⏎ R.    o   o    //   x    / | (a 1969 game scored by ear today; unexplained) |
| `src/roof-night.js:66` | spiral sketchbook left on a folding chair on the roof of 50 (`sketch()`, 39 × 25 cm): four handwritten lines beside a watercolour of the water tank at sunset | Oct 29 ⏎ Two hours earlier, ⏎ the tank shadow ⏎ hit the cornice. | GOOD (the same tank shadow that opens Artie’s chapter) |
| `src/roof-night.js:160` | dial strip of the small radio on the upturned crate between the two chairs (12 × 3 cm) | 88  90  93  97  104 | GENERIC |
| `src/roof-night.js:196` | stencil on both long sides of that crate (`meeting()`, 62 × 7 cm) | HUDSON MARKET   /   NY | – |
| `src/lint.js:223` | ticket stub woven into the sparrow’s nest under the bench on the roof of 51 (`winterNest()`, 9 × 5 cm; mouse scale) | BIJOU   1948 ⏎ BALC   B 12 ⏎ 25¢     00184 | GOOD |

## Below ground (reached only when small: through a broken vault light, a slot in each shop floor, or the three kerb grates)

### Bakery vault under the east sidewalk at 45 (`bakehouse()` in `src/bakeshop.js`, `ashPit()` and `storeFloor()` in `src/cinders.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/bakeshop.js:87` | cast lettering in the iron frame of the glass vault lights in the sidewalk outside 45; this one is at street level (`vaultLights()`, 52 × 5 cm) | RUGGIERO   •   BAKERY      1921 | – |
| `src/bakeshop.js:144` | painted plate on the wooden coal-chute door in the vault wall (45 × 19 cm) | 45    •    COAL ⏎ CLOSE AFTER USE | – |
| `src/bakeshop.js:168` | stencils on the fronts of four wooden store bins (42 × 19 cm each) | HIGH GLUTEN ⏎ 50 LB / SEMOLINA ⏎ 10  X  5 LB / BREAD TINS ⏎ LONG / LINERS • NO. 8 ⏎ 11/34 | LABEL (true to life: a storeroom labels its bins) |
| `src/bakeshop.js:233` | founder’s plate over the oven mouth (85 × 13 cm) | M. BIANCHI  •  N.Y.    1921 | – |
| `src/cinders.js:51` | plate on the ash-pit damper under the firebox (23 × 4 cm) | DRAFT    •    2 | – |
| `src/cinders.js:232` | chalk on the side of the flour bin (11 × 7 cm) | SCRUB ⏎ FRIDAYS | GOOD |

### The pneumatic post: a brass tube system in the cellar ceiling with a stop under each shop (`underways()` in `src/underways.js`; everything here is centimetres across and read at 8 mm tall)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/underways.js:41` | card beside the slot in the floor at the back of each shop (`chute()`, 16 × 7 mm, red-edged), and again as the banner across the back wall of the room below (6 × 3 cm): the stop’s name over one line of italic | 44   SIDE B ⏎ Cut the wax on the B side / 45   TOYS ⏎ Kites dry by morning / 46   MARKET ⏎ No more sugar. Bring rice. / 47   LUCA’S ⏎ Two pies for the night shift / 48   COFFEE ⏎ Save grounds for the roots / 49   OWL ⏎ Tune to WNYC at nine (+2: 50   LENOX ⏎ The last page is in the post; 51   BELL ⏎ Count the ticks between trains) | TWEE (eight fortune-cookie lines from the little people under the floor) |
| `src/underways.js:148` | enamel sign at the foot of each chute (5 × 1 cm) | ↑  44   SIDE B (and ↑  45   TOYS … ↑  51   BELL) | LABEL (true to life for a transit system) |
| `src/underways.js:185` | signs over the two tube mouths in each stop’s chamber (`chamber()`, 4 × 1 cm), naming the next stop each way; relay signs on the slope repeat them with an arrow (`:207`) | 46   MARKET / →  46   MARKET / ←  44   SIDE B / END OF LINE (at 44, 45, 50 and 51) | – |
| `src/underways.js:328` | signs at the two junctions where the east and west lines cross under the street (`exchange()`, 4 × 1 cm) | EAST  •  CROSS POST → / ← WEST  •  CROSS POST / EVEN    44 — 50 / ODD    45 — 51 | – |
| `src/underways.js:369` | sign on both sides of the inspection hatch in the middle of the cross tube (4 × 1 cm) | ↓   TO  THE  LOCAL | – |
| `src/station.js:140` | sign on the miniature brass ladder that comes down from that hatch to the platform (4 × 1 cm) | POST   ↑ | – |

### The eight post houses, one behind each stop (`stalls()` in `src/post-houses.js`; rooms 23 cm wide furnished from the shop overhead)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/post-houses.js:62` | label of a 45 rpm record used as a turntable floor under Side B (`shopDisc()`, 9 × 1 mm) | NIGHT FARE | SAL (the film) |
| `src/post-houses.js:91` | strip under five salvaged radio valves (6 cm × 4 mm), and a pennant beside the record (`:101`, 18 × 5 mm) | V6      V5      V4      V3      V2 ⏎ 45 ONLY | – |
| `src/post-houses.js:144` | two parcels on a sled under Tiny Town Toys (`kites()`, 11 × 5 mm each) | A. PARK / TAILS ↑ | – |
| `src/post-houses.js:202` | plate on a balance under Hudson Market (`groceries()`, 11 × 4 mm); two store jars (`:226`, 13 × 6 mm) | 10  G ⏎ CLOVE / CANELA | LABEL (the jars; true to life) |
| `src/post-houses.js:281` | two crates under Luca’s (`hearth()`, 26 × 5 mm) and a slip on the table (`:295`, 16 × 6 mm) | LUCA’S / NO  SALT ⏎ BACK DOOR  •  5:15 | – |
| `src/post-houses.js:364` | dial of the boiler gauge under Village Coffee (`cafe()`, 12 × 2 mm) | LB  /  SQ IN | – |
| `src/post-houses.js:421` | pennant in the room under The Night Owl (`night()`, 30 × 8 mm) | SET  II   •   9:30 | – |
| `src/post-houses.js:436` | sheets of four woodcut stamps tiling the back wall of the sorting room under Lenox Books, and loose stamps in the pigeonholes (`sorting()`, each stamp 11 × 9 mm): a value over nine bars and a sun | 3¢ / 5¢ / 7¢ / 9¢ ⏎ HUDSON  POST | – |
| `src/post-houses.js:478` | three addressed parcels on the sorting counter (15 × 7 mm), under a red sign (`:489`, 5 cm × 4 mm) | M. ADLER ⏎ 48 – 2F / L. VEGA ⏎ 47 – 3F / MRS HALL ⏎ 314 ⏎ RETURN  TO  SENDER | (Vega is at 51, second floor; 47 third floor is the Wests) |
| `src/post-houses.js:518` | dispatch sheet on the desk in the clock room under Brass & Bell (`timekeeper()`, 44 × 21 mm), under a sign (`:527`, 46 × 5 mm) | 5:04    50   —   HALL ⏎ 5:05    45   —   KITES ⏎ 5:06    47   —   TWO PIES ⏎ LOCAL  REGISTER | – |

### The kerb grates and the way down (`catchBasin()`, `descent()`, `channel()` in `src/station.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/station.js:72` | brass number plate set in the frame of each of the three kerb grates, at street level (22 × 3 cm); the payphone slip sends the player to the third | DEP   •   01 / DEP   •   02 / DEP   •   03 | – |
| `src/station.js:144` | green plate on both sides of each iron ladder under a grate (15 × 4 cm) | ↑  HUDSON | – |
| `src/station.js:251` | cast tablet over the brick arch at each end of the storm channel (1.4 × 0.5 m) | CROTON  SEWER  DIST.  4 ⏎ •    1 8 8 8    • | – |

### The closed station, Hudson – Perry (`platformWorks()` in `src/perry.js`)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/perry.js:332` | mosaic name tablet on the platform wall, twice (`mosaic()`, 2.4 × 0.7 m; green and gold tesserae, some missing) | HUDSON – PERRY | – |
| `src/perry.js:138` | enamel plate on both faces of five platform columns (24 × 23 cm) | PERRY ⏎ ST | – |
| `src/perry.js:108` | enamel plate on the far tunnel wall at every other bay (82 × 41 cm) | H – P ⏎ LOCAL | – |
| `src/perry.js:527` | two double-sided signs hanging over the platform (1.9 × 0.3 m) | DOWNTOWN    •    LOCAL | – |
| `src/perry.js:276` | board across the south end of the platform (3.5 × 0.4 m) | STATION CLOSED  •  TRAINS DO NOT STOP | GOOD |
| `src/perry.js:506` | sign on the green gate across the old stair at the north end (1.8 × 0.4 m) | ↑  EXIT  ·  PERRY ST ⏎ SEALED   1962 | GOOD |
| `src/perry.js:563` | fascia of the token booth (`booth()`, 2 × 0.2 m), fare card in its window (43 × 31 cm) and a card hanging crooked behind the bars (64 × 19 cm) | TOKENS    •    CHANGE ⏎ 15¢ ⏎ EXACT  FARE ⏎ CLOSED | GOOD |
| `src/perry.js:390` | pasted poster in the middle wall panel (`poster(1)`, 87 × 151 cm; a horse and rider against a red sun, the foot torn away) | BIJOU ⏎ A  WEEK  OF  WESTERNS ⏎ O C T   1 6  –  2 2 ⏎ INDEPENDENT DISPLAY  /  61  –  07 | GOOD |
| `src/perry.js:390` | pasted poster on the end wall by the south stair (`poster(2)`, 83 × 115 cm; skyline against a red sun) | HUDSON ⏎ THE  FERRY  IS  BACK ⏎ No change of trains ⏎ INDEPENDENT DISPLAY  /  61  –  06 | – |
| `src/perry.js:390` | a third poster in the same function that is never pasted up (`poster(0)`) | LAKE GEORGE ⏎ The early boat leaves at eight ⏎ Go by rail • $4.60 ⏎ INDEPENDENT DISPLAY  /  61  –  08 | (not drawn) |
| `src/perry.js:79` | maker’s roll on the web of the running rail (`way()`, 1 m × 6 cm) | 100 ARA-B   BETHLEHEM   1931   IIIIII | GOOD |
| `src/perry.js:243` | tag on the grille at the platform edge, over the gap that leads down to the signal shelf (16 × 5 cm) | SIG   12   ↓ | – |
| `src/perry.js:201` | typed tag on a blown fuse in the signal recess under the platform edge (`signalShelf()`, 11 × 5 cm) | R. DAVIS   /   1958 ⏎ TRIP   4B | GOOD |

### The shrine on the slate shelf in the rain gallery (`vigil()` in `src/vigil.js`; the interface names the place “The order of lost things”)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/vigil.js:192` | handwritten card propped at the back of the shelf among votive candles (`card()`, 48 × 26 cm) | For everything that slips ⏎ through the grates — ⏎ keys, coins, promises, ⏎ last trains. | TWEE (the purest greeting-card sentence in the game: “promises”) |
| `src/vigil.js:258` | three paper cranes folded from printed slips (`cranes()`), each with a coloured band, two words and six fine rules | MetroCard ⏎ $1.50 / 8G47     FARE ⏎ 16:12 / B I J O U ⏎ ROW M   16 | SAL (the middle one is his 16:12 fare; the third is the seat from the Bijou programme) |
| `src/vigil.js:300` | lettering round a tarnished medal on a broken chain (`christopher()`, 2 cm) | SAINT CHRISTOPHER • PROTECT US • | GOOD (it is the medal in Hal’s 1984 classified) |
| `src/vigil.js:345` | six pennies laid out on the slate (1 cm each) | ONE ⏎ 1968 / ONE ⏎ 1984 / ONE ⏎ 1986 / ONE ⏎ 1997 / ONE ⏎ 2001 / ONE ⏎ 2024 | – |

### The express that passes without stopping (`localTrain()` in `src/express.js`, `riders()` in `src/riders.js`; five cars, once a minute)

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/express.js:69` | roll signs on the front and rear of the train (76 × 20 cm each) beside a blue route disc (`:209`, 34 cm) | A ⏎ FULTON ST ⏎ 8 AV EXP | – |
| `src/express.js:113` | side sign by the middle door of each car (1.2 m × 17 cm), and the car number low on the other panels (`:125`, 52 × 19 cm) | A ⏎ 8 AV   EXPRESS ⏎ 3552 (to 3556) | – |
| `src/express.js:180` | car cards above the windows inside each car (2.4 m × 22 cm) | BIJOU CINEMA   •   LATE SHOW / GO BY TRAIN   /   8 AVENUE / MISSING A GLOVE?    LOST + FOUND | GENERIC |
| `src/riders.js:79` | covers of the books and papers the riders are reading, glimpsed through the windows (`printRun()`, 15 × 21 cm): a title in capitals and one italic word at the foot | POWER BROKER ⏎ CARO / AUSTERLITZ ⏎ GALLEY / OGGI ⏎ AMERICA / HERE IS NEW YORK ⏎ E. B. WHITE / NIGHT FARE ⏎ REV. 4 / NOTES ⏎ 8 pm (+9: THE LONELY CITY ⏎ Olivia Laing; BREVIARY ⏎ Roma; METAMORPHOSIS ⏎ Kafka; PLAYBILL ⏎ MATINEE; LUNCH POEMS ⏎ FRANK O’HARA; THE MEZZANINE ⏎ N. Baker; AGE OF INNOCENCE ⏎ Wharton; PRODUCE ⏎ HUNTS POINT; BRASS & BELL ⏎ WATCHES) | GOOD (real books, well chosen), SAL (the film: NIGHT FARE, the shooting script) |
| `src/riders.js:156` | the middle of those fifteen covers: thirteen bars of random length between the title and the author | (no text) | PLACEHOLDER |
| `src/riders.js:138` | cover of the score one rider reads: three staves with eleven square notes each under the title | NOCTURNES | PLACEHOLDER (fake notation, third instance) |
| `src/riders.js:133` | folded newspaper puzzle, a street map and a drawing, held by three riders: a random grid, coloured rectangles, outlined rectangles under the title | CROSSWORD / MAP / CORNICE | LABEL (a map titled MAP) |
| `src/riders.js:141` | paper bag on one rider’s lap (a red roundel with the letter) | SIDE B ⏎ B | – |
| `src/riders.js:340` | paperback held by the rider wearing a headset (16 × 20 cm) | GÖDEL ⏎ ESCHER ⏎ BACH | – |

## Text the interface shows about the world (heading, note line, prompts)

None of this is drawn on an object. It appears in the page heading (`h1`), in the note line under it (`#note`, through `notify()` / `tell()`), or as the prompt beside the centre dot (`touch()` titles, ladder and climbing names). It is listed because it names places, speaks for the residents and describes the world in sentences. Control and tutorial lines (“Press E to grow”, “Follow the arrow to Sal…”) and the pause, help and win panels (`src/main.js:800–847`, HTML) are left out, and so is `src/report.js`, a developer tool.

### Place names in the heading

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/main.js:492` | heading at the top of the screen, rewritten as the player walks (`update()`); street level, halls, yards, roofs and the two cellars | Hudson Street / Newsstand / Stair hall / 44 Hudson · Roof (each number) / 47 Hudson · Back yard (each number) / 45 Hudson · The old bakery (+ 2: Pneumatic post, Pneumatic post · Cross line) | LABEL (interface: “Back yard”, “Stair hall”, “Roof” and “Newsstand” tell the player what they are standing in; this is the second candidate for the owner’s “BACK YARD”, see `src/yards.js:76`) |
| `src/survey.js:27` | heading in the closed station under the street (`platformName()`): below the platform, on the ledge with the shrine, in the drain passage, on the platform | Hudson – Perry · Signal recess / The order of lost things / Hudson · Rain gallery / Hudson – Perry · Closed platform | TWEE (“The order of lost things”, a chapter title where the other three are places) |
| `src/interiors.js:54` | heading inside a shop (`storeInfo().name`); the same eight names as the fascias | Side B Records / Hudson Market / Village Coffee Co. / Lenox Books / Tiny Town Toys / Luca’s Pizza (+ 2: The Night Owl, Brass & Bell) | – |
| `src/upstairs.js:31` | heading inside each second-floor flat (`apartmentName()`), 44 to 51 in order: Ruth, Lou, Iris, Sol, Mina, June, Artie, Ed | The Projectionist / The Navigator / The Painter / The Watchmaker / The Tailor / The Pianist (+ 2: The Writer, The Conductor) | TWEE (eight people reduced to “The + trade”; a cast list, and nobody’s door says this) |
| `src/suites.js:45` | heading inside the third- and fourth-floor households at 44, 45 and 46 (`suiteName()`), floor 3 then floor 4 | Greenwich House / Grad Row (44) / The Parks / The Sewing Room (45) / The Corner Flats / The Winter Garden (46) | TWEE |
| `src/suites.js:51` | the same at 47, 48 and 49 | Pier Nine / The Chart Room (47) / The Duet / The Costume Shop (48) / The Union Flat / The Newsroom (49) | TWEE |
| `src/suites.js:57` | the same at 50 and 51 | The Gambit / Gallery West (50) / Barre House / Asha’s place (51) | TWEE (“Asha’s place” is the one that sounds like a home) |
| `src/suites.js:66` | heading inside one tenant’s part of a shared household: “NAME’s room” in shared and family flats, “NAME’s studio” in studio pairs (name from the same table) | Clara’s room / Theo’s room / Zoe’s studio / Ken’s studio / Sun & Joe’s room / Little Lou & Robin’s room (+ 10: Jules, Imani, Otis, Bea, Kay, Rosie, Hal, Mel, Nina, Dario) | – |

### Round rules

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/main.js:71` | note line when a medium or hard round starts (`:285`); all three are also printed in the difficulty panel (`:821`) | Sal is life-size. Check the street, shops, yards and roofs. / Sal is 32 cm tall. Look around furniture, street corners and open apartments. / Sal is only 6 cm tall. Shrink to slip inside small spaces. | SAL |

### Hints: a neighbour’s tip, then the place

The first press of the Hint button shows a neighbour’s tip in quotation marks with the speaker’s name (`src/main.js:541`); the second shows the plain description of the hiding place, followed on medium by “ · Try 34 cm.” and on hard by “ · Try 7 cm.” (`:551`). There are 92 hiding places and 92 tips by 33 speakers, paired by position (`pairWithWitnesses()`, `src/witness.js:132`). Each row below gives the tips of one group in source order, each followed after → by the place description it belongs to. Every tip is a sighting of Sal, so every row carries SAL; the other flags name the tips they refer to. As a set: the neighbours all speak in the same coy riddle (“the place that sells fruit”, “the iron plug”, “those little umbrellas that come up in the dirt”), “little” turns up in 8 tips, and nearly every tip makes Sal the helpful guest in somebody’s home.

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/witness.js:6` | easy, street and market: tips 1–4 of eight (places at `src/main.js:82`) | Iris Mora: “He knows how I take my roll. Last I saw he was slicing the onions himself.” → Behind the deli counter / Fern Dalton: “Sent him in for salt. He called me from the far end to ask what kind.” → At the rear market shelves / Ari: “He was outside with half a cup left, saying he had to go. That was twenty minutes ago.” → Near the coffee tables / Ed Vega: “See the yellow car on the coffee side? He walked a little way past it.” → Past the yellow cab | SAL, GOOD (Fern’s salt), GENERIC (Ed Vega) |
| `src/witness.js:10` | easy, street: tips 5–8 (places at `src/main.js:86`) | Jules: “He crossed from the place that sells fruit. I could still see the bag from here.” → Across from the market / Mel: “He went for the late edition. I told him we’ve only put one out today.” → By the newsstand / Artie North: “From my window I saw him heading toward Perry, on this side of Hudson.” → Near the corner of Perry Street / Lou Byrne: “He was admiring that little red two-door. Think he’d take a trade?” → Beside the red coupe | SAL, GOOD (Mel’s late edition), GENERIC (Artie) |
| `src/witness.js:16` | medium, street and market: tips 1–4 of eight (places at `src/main.js:92`) | Iris Mora: “Follow the smell of coffee. He took his outside, down toward the grocer.” → By the café chairs on the market side / Imani: “He came in to see if anything was ripe enough to eat on the walk back.” → Inside the market, by the pears / Jules: “He’s in the grocery yet. Didn’t make it out of the aisle by the deli.” → Between the back shelves and the counter / Fern Dalton: “I saw his cap over the price of today’s special. Then it disappeared.” → Behind the chalkboard | SAL |
| `src/witness.js:20` | medium, street: tips 5–8 (places at `src/main.js:96`) | Ken: “Somebody was checking the spokes outside the grocer. Yellow cuffs, right?” → Beside a bicycle wheel / Ruth Ellison: “He went around the back of his cab. Something about a slow leak.” → By the rear wheel of the yellow cab / Kay: “I saw him on the magazine side when I went to see if my cover was out.” → Near the newsstand / Vera: “Dog stopped at the iron plug on our side, near the club. Sal was there first.” → Beside the fire hydrant across the road | SAL, GOOD (Vera’s dog at the hydrant) |
| `src/witness.js:26` | hard, street and market: six tips (places at `src/main.js:103`) | Iris Mora: “The slicer’s off. Why can I hear him whistling inside the wall?” → In the skirting behind the market’s deli case / Ari: “You know those little umbrellas that come up in the dirt after it rains? By the coffee.” → In the café planter, among mushrooms / Mel: “Try the street side of the papers. I heard him scolding a pigeon down there.” → Under the newspaper rack across the street / Manny: “He was after a rattle up front. Start low, on the cab by the coffee shop.” → Under the first taxi, near the engine / Dee Ruiz: “Follow the last of the outdoor seats toward Perry. One of them rocks.” → By the last café chair before the corner / Ed Vega: “Wrong medallion. He went under the other yellow car, over by my end.” → Under the taxi across the street | SAL, TWEE (Ari’s “little umbrellas”, Iris’s whistling in the wall, Mel’s scolded pigeon), GOOD (Ed Vega’s “Wrong medallion.”) |
| `src/witness.js:36` | easy, shops: tips 1–4 of seven, one per shop but the market (places at `src/interiors.js:82`) | Ruth Ellison: “He asked for a record he hasn’t heard since his wedding. They gave him headphones.” → By the listening station at Side B Records / Mina Adler: “He went round to the working side. Asked if he could try the milk wand.” → Behind the espresso bar at Village Coffee / Gia: “He took a first edition out of the window and went looking for a chair.” → In the reading corner at Lenox Books / Joe Park: “We sent him downstairs to see which toys they’d got in from the pier.” → Among the toys at Tiny Town | SAL, TWEE (Ruth’s wedding record) |
| `src/witness.js:40` | easy, shops: tips 5–7 (places at `src/interiors.js:143`) | Sol Bell: “I could see him from the door, standing where the pizza gets those black spots.” → Near the oven at Luca’s Pizza / June Lee: “He’s at the club trying to pick out a tune. All black keys so far.” → By the piano at The Night Owl / Ed Vega: “He had a pink claim check in his teeth. My watch is in there too.” → In the clockmaker’s workshop at Brass & Bell | SAL, GOOD (Ed Vega’s claim check in his teeth; the check itself is never drawn, see `src/parcels.js:83`) |
| `src/witness.js:45` | medium, shops: tips 1–4 of seven (places at `src/interiors.js:83`) | Theo: “He could spend all day flipping from A to Z in those old LPs.” → Beside the record bins / Ari: “Look in through the coffee shop glass. That’s his little cap by the window.” → By the front window seat at Village Coffee / Artie North: “Somebody slid the steps over to get a book from the top shelf.” → Beside the library ladder / Robin Park: “The little cars go round and round. He was waiting to ride the very top one.” → By the Ferris wheel at Tiny Town | SAL, TWEE (Robin’s “round and round”) |
| `src/witness.js:49` | medium, shops: tips 5–7 (places at `src/interiors.js:144`) | Otis: “He was helping fold the cardboard for the next six large pies.” → Next to the pizza boxes at Luca’s / Kay: “He’s at the club. The fellow in the middle seat nearly put a heel on him.” → By the bar stools at The Night Owl / Sol Bell: “Listen for a pair of brass weights in a narrow case. Look along the wall beside it.” → By the regulator at Brass & Bell | SAL |
| `src/witness.js:54` | hard, shops: tips 1–4 of seven (places at `src/interiors.js:85`) | Ken: “Asked me where the bargains were. Have you seen a man get lost in an LP sleeve?” → Between the sleeves in the dollar bin at Side B / Luis: “He followed a coin into the seam at the very back of the coffee shop.” → Through the torn panel behind the last café seat / Gia: “I told him where we put the things readers leave between pages.” → In the box of things readers left in books at Lenox / Lou Byrne: “They made a little copy of 45. He walked right into the ground floor.” → Through the awning at the little copy of 45 in Tiny Town | SAL, TWEE (Ken’s “lost in an LP sleeve”) |
| `src/witness.js:58` | hard, shops: tips 5–7 (places at `src/interiors.js:146`) | Bea: “He walked into the pizzeria in black shoes. I bet they’re white by now.” → In the spilled flour between the stacks of oak at Luca’s / June Lee: “One of those low notes at the club sounded exactly like a sneeze.” → Inside the upright at the Night Owl, by the bass strings / Sol Bell: “He said the biggest one was losing a minute a day. I left the latch open.” → Inside the tall-case clock at Brass & Bell | SAL, TWEE (June’s sneeze), GOOD (Bea’s black shoes) |
| `src/witness.js:64` | hard, tree pits and kerb: tips 1–5 of thirteen (places at `src/street.js:34`) | Mina Adler: “By the café tree, down where it still smells like the end of summer.” → With the little basil pot in the tree bed near the café / Ruth Ellison: “The tree outside the record shop. We were planting for spring.” → With the daffodil bulbs near the record shop / Mel: “Follow the straps they cut off the bundles of papers, all the way to the tree.” → Among the bundle straps at the tree by the newsstand / Ed Vega: “Something came down from the branches outside the clock shop. He went to look.” → By the fallen sparrow’s nest on the clock shop side / June Lee: “Try the little orange patch at the roots, across from the café.” → Beside the tiny pumpkins across from the coffee shop | SAL, TWEE (Mina’s “smells like the end of summer”, June’s “little orange patch”) |
| `src/witness.js:69` | hard, tree pits and kerb: tips 6–9 (places at `src/street.js:39`) | Sun Park: “The boat only sails when it rains. It’s over by the toys, out in the open.” → By the paper boat across from the record shop / Iris Mora: “At the tree north of the bike, he knelt down to examine a silver trail.” → By the snail garden at the tree past the bicycle / Manny: “Walk from Charles toward the pumpkins. He was there on the record shop side.” → Behind the loose slat on the pumpkin crate by the record shop / Lou Byrne: “The old bakery is right under the toys. He found the part of the pavement that lets the light in.” → On the violet vault lights by the toy shop | SAL, TWEE (Sun’s “The boat only sails when it rains.”, Iris’s “silver trail”) |
| `src/witness.js:76` | hard, under the parked cars and at the hydrant: tips 10–13 (places at `src/street.js:43`) | Bea: “Those little white beads rolled right under the red car. He went after them.” → By the broken string of pearls below the red coupe / Ruth Ellison: “A strip of film got caught under a car with bags up on the roof.” → By the loose film under the wagon with luggage on top / Mina Adler: “He went to see what was dripping from the dark car by his taxi.” → Beside the oil pan on the dark car ahead of the cab / Jules: “Somebody dropped half the mail at the plug down toward Charles.” → Next to the spilled letters by the southern hydrant | SAL |
| `src/witness.js:84` | medium, third-floor rooms at 44, 45, 47, 49 and 51: five tips (places at `src/upstairs.js:49`, with “ on floor 3 above SHOP” added at `:251` and `src/main.js:167`) | Clara at 44: “Up two flights over the LPs. He’s looking through Theo’s things from the shore.” → In Theo’s room near the tide pool on floor 3 above Side B Records / Mrs Park: “One floor down from me at 45. You’ll know it by the bunks.” → Near the Park twins’ bunk bed on floor 3 above Tiny Town Toys / Vera: “He and Bea are sorting flags again, two flights up from the pizza place.” → By the signal flags in Bea’s room on floor 3 above Luca’s Pizza / June Lee: “I heard Rosie upstairs asking him for a hand with her picket signs.” → By the picket signs in Rosie’s room on floor 3 above The Night Owl / Sol Bell: “Third floor over the clocks. His shoes squeak louder than either of the dancers’.” → In the dancers’ flat near the lighted mirror on floor 3 above Brass & Bell | SAL |
| `src/witness.js:91` | hard, flats at 44 and 45, floors 2 to 4: tips 1–6 of twenty-four (places at `src/homes/places.js:5`, with “Floor N • ” and “ above SHOP” added at `src/upstairs.js:241` and `src/main.js:167`) | Theo: “One flight up from the LP shop. Ruth says she’s got him on film.” → Floor 2 • past Ruth’s silver film cans above Side B Records / Zoe: “At 44 he stopped a flight below us to compare notes with the architect.” → Floor 3 • beside Clara’s survey rolls above Side B Records / Ruth Ellison: “Top floor over me. Is he helping Ken put the letters back in order?” → Floor 4 • at Ken’s specimen library above Side B Records / Mrs Park: “First landing over the toy store. Ask Lou if the knots are holding.” → Floor 2 • by Lou’s coil of rope above Tiny Town Toys / Joe Park: “Third floor over the toys. He and the twins keep disappearing in there.” → Floor 3 • at the end of the twins’ bunk above Tiny Town Toys / Sun Park: “Last flight at 45. Grandma asked him to find a certain bit of red cloth.” → Floor 4 • by the red remnants in Mrs Park’s room above Tiny Town Toys | SAL |
| `src/witness.js:97` | hard, flats at 46 and 47: tips 7–12 (places at `src/homes/places.js:11`) | Jules: “Down one floor from me, over the market. He’s getting paint on his cuffs.” → Floor 2 • behind the canvases in Iris’s studio above Hudson Market / Iris Mora: “Someone’s making a birthday wish on three at 46. Listen for a terrible tenor.” → Floor 3 • through the open kick plate on Imani’s oven above Hudson Market / Imani: “Top apartment over the fruit crates. He’s asking what to plant next year.” → Floor 4 • among Fern’s plant pots above Hudson Market / Vera: “Try the watchmaker’s place, one flight up from Luca. He brings his work home.” → Floor 2 • by Sol’s brass clock weights above Luca’s Pizza / Bea: “On three over the pizza place. My brother let him near the rigging.” → Floor 3 • by Otis’s spare sailcloth above Luca’s Pizza / Otis: “He went up to Vera’s, above Luca. There’s a view from the fourth floor.” → Floor 4 • by Vera’s sea chest above Luca’s Pizza | SAL, TWEE (Iris’s birthday wish and “terrible tenor”) |
| `src/witness.js:103` | hard, flats at 48 and 49: tips 13–18 (places at `src/homes/places.js:17`) | Ari: “One floor up from the coffee grinder, Mina’s got him doing a hem.” → Floor 2 • by Mina’s remnants of silk above Village Coffee Co. / Mina Adler: “He’s upstairs with both musicians. Third floor, same building as the café.” → Floor 3 • beside the instrument case in The Duet above Village Coffee Co. / Luis: “He went up to Celeste’s. Last apartment over the coffee shop. All that sparkle.” → Floor 4 • near Celeste’s dress forms above Village Coffee Co. / Rosie: “June let him sit in. One flight up from the club.” → Floor 2 • beside June’s piano pedals above The Night Owl / June Lee: “Two flights over the club. He went to see Kay about a poster.” → Floor 3 • behind Kay’s poster boards above The Night Owl / Kay: “Try the newsroom on the top floor above us. Mel saved him a copy.” → Floor 4 • at Mel’s back issues of the Gazette above The Night Owl | SAL, TWEE (Luis’s “All that sparkle.”) |
| `src/witness.js:109` | hard, flats at 50 and 51: tips 19–24 (places at `src/homes/places.js:23`) | Gita: “First landing at the bookstore. Artie’s trying to get a ribbon in.” → Floor 2 • by Artie’s wastebasket above Lenox Books / Artie North: “Go up two flights from the books. Someone in there is very short of time.” → Floor 3 • by the bookcase in the chess players’ flat above Lenox Books / Gia: “Dee was showing him a print on the fourth floor over Lenox. Mind the light.” → Floor 4 • in the red light of Dee’s darkroom above Lenox Books / Nina: “Ed invited him up to see his old tickets. First landing over the clock shop.” → Floor 2 • by Ed’s dispatch bag above Brass & Bell / Ed Vega: “One floor above me at 51. Nina had a part for him in the matinee.” → Floor 3 • by the dancers’ rehearsal mirror above Brass & Bell / Sol Bell: “He was heading for Asha’s at the top of 51. Best view of the evening sky.” → Floor 4 • by the foot of Asha’s telescope above Brass & Bell | SAL, GENERIC (Sol’s “Best view of the evening sky.”) |
| `src/witness.js:119` | easy and medium, roofs and yards: four tips (places at `src/beyond.js:6`) | Dee Ruiz: “Last I saw, the pigeons were circling him. Go past the last flat over Lenox.” → At the lookout above Lenox Books / Luis: “He went out the back way from the café. Look up through the vines.” → In the grape arbor behind Village Coffee / Fern Dalton: “My orange flowers are on the roof. Go all the way up from the market.” → Beside the marigolds on the market roof / Joe Park: “He heard a bike bell outside. Try the back door behind the toy shop.” → By the bicycle behind Tiny Town | SAL |
| `src/witness.js:127` | hard, roofs and the shaft behind 47: three tips (places at `src/beyond.js:10`) | Mrs Park: “He offered to help bring in the wash. All the stairs at 45.” → At the laundry basket on the roof at 45 / Asha: “I saw his cap between the boards up above the clock shop. The birds did too.” → By the sparrow’s nest on the watchmaker’s roof / Bea: “Look behind the pizzeria where the bricks get so close you can touch both sides.” → In the narrow brick shaft behind Luca’s | SAL, GOOD (Asha’s “The birds did too.”) |

### Answers at the street-door buzzers

Pressing a tenant’s button on the intercom panel by a street door (prompt “Buzz 2F / 3F / 4F”, `src/landings.js:662`) puts one line in the note line (`:667`). One row per building, floors 2, 3 and 4 in order. As a set, each tenant answers the door by announcing their trade, the same single-trait device as the flat names above.

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/landings.js:578` | 44: Ruth; Clara and Theo; Zoe and Ken | “Hold two seats in the middle, please. I’m running late.” / “Theo, that’s the third time you’ve forgotten your keys.” / A scale starts. Someone misses the same F twice. | GOOD (the missed F) |
| `src/landings.js:583` | 45: Lou; the Park family; Mrs Park | “Is it the varnish? Careful with the tin.” / “Robin, don’t let him in. He’s still counting!” / “If you’re going downstairs, give the kids their good scissors.” | TWEE (“He’s still counting!”) |
| `src/landings.js:588` | 46: Iris; Jules and Imani; Fern | “Turn your chin a little. No, sorry, I’m talking to the sitter.” / “Leave it at the door. The night nurse is asleep.” / “You found my sketchbook? Is the walnut still in it?” | GOOD (the first two) |
| `src/landings.js:593` | 47: Sol; Otis and Bea; Vera | “If it’s about the watch, I’ve already made a statement.” / “Hold on, she’s trying to signal you.” / The speaker crackles. Three short blasts of a ferry horn. | TWEE (one tenant answers the door by signal flag, another with a ferry horn), GOOD (the statement about the watch) |
| `src/landings.js:598` | 48: Mina; Ari and Luis; Celeste | “I can let that hem down another inch.” / Someone mutes the strings. “We start at eight.” / “Can you bend your knees in it? Good. Now try the wings.” | GOOD (the wings) |
| `src/landings.js:603` | 49: June; Kay and Rosie; Hal and Mel | “At the front table, please, if you’re saving places.” / A roller squeaks. “The black’s still wet!” / “You’ve reached the Gazette. Spell that for me?” | GOOD (the last two) |
| `src/landings.js:608` | 50: Artie; Gia and Gita; Dee | “I don’t have another copy of chapter seven.” / “It’s your move. I haven’t got all day.” / “I’m halfway through a print. Don’t open that door.” | GENERIC (“It’s your move.”) |
| `src/landings.js:613` | 51: Ed; Nina and Dario; Asha | A radio, then a voice. “Local. Coming in on the local.” / “Start again from the blackout.” / “Please leave the roof light off tonight.” | GOOD (the last two) |

### Manny’s chess puzzle and the counter bell

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/sidewalk.js:178` | note line when the player first walks up to Manny at the Charles Street end (`greetManny()`) | “White to move. Mate in one.” Manny nods at the board by his feet. | – |
| `src/pier-match.js:158` | note line for touching the wrong white piece on Manny’s board (`pierMatch()`; prompts “Move knight”, “Move king”) | “A fine knight,” Manny says. “Can’t get there in one, though.” / “Your king’s safe. Look for a line to mine.” | – |
| `src/pier-match.js:184` | note line for picking up the rook, putting it back, choosing a wrong square or standing in its path (prompts “Move rook”, “Rook to e8” and so on) | Pick a square for the rook. / Rook back on e2. / “e5? Then I get another move.” (any wrong square) / Step out of the rook’s way. | – |
| `src/pier-match.js:211` | note line when the puzzle is solved | “Mate. Took Sal two tries.” Manny grins. “We played down on Pier 46.” | SAL |
| `src/timepieces.js:63` | note line when the counter bell at Brass & Bell is rung twice (prompt “Ring bell”, `:54`); the card beside it says “ring twice, please” | A cuckoo answers above the bench. | – |

### Prompts beside the centre dot

| Source | Object and where | Text | Flags |
|---|---|---|---|
| `src/perches.js:179` | prompt for climbing onto a piece of furniture at small size: “Climb ” + the name given to `handhold()`, 37 names; “Climb down” on the way off, and the route-guide label “Back to the edge” (`:119`) | Climb projector cart / Climb boat bench / Climb sewing table / Climb Artie’s desk / Climb dispatch desk / Climb Marble café table (+ 31: Espresso bar, pedestal table, low table, editing table, Lou’s writing desk, Iris’s drafting table, repair bench, Mina’s writing desk, June’s writing desk, the other desk, Ed’s score table, walnut table, the twins’ table, pattern table, window seat, print drawer, developing trays, enlarger, newsstand, Lenox desk, New York table, Luca’s marble, The bar, table, phone shelf, repair stool, turntable desk, window desk, coffee table, cutting table, breakfast counter) | – |
| `src/climb.js:41` | prompt on ladders, fire escapes and stairs to the roofs (`ladderControl()`) | Climb ladder / Climb back up / Climb down / Reverse | – |
| `src/subgrade.js:23` | climb prompts and route-guide labels (the chip after the arrow when the route is shown, `src/main.js:576`) in the bakery vault under 45 | Ladder to the street / Climb off the flour bin / Along the peel / Climb the flour bin / Shrink and climb to the street / Back to the street (+ 1: Descend through glass) | – |
| `src/survey.js:79` | climb prompts and route-guide labels in the pneumatic post and the closed station | Shrink and climb to Hudson / Down to the local / Pneumatic post / Descend the grate / Climb to Hudson / Follow the cable (+ 7: Up the cable, Climb the slate, Return along the cable, Climb off the slate, Cross the channel, To the platform ladder, Ladder to Hudson Street) | – |
| `src/conduit.js:66` | route-guide labels inside the pneumatic post tubes | Post junction / Up to the shop | – |
| `src/pier-match.js:155` | prompts on things that can be used: Manny’s chess pieces, the payphone keys (`src/payphone.js:202`), the cab meter (`src/livery.js:330`), the club piano (`src/ivories.js:147`, `:217`), the bicycle bell (`src/curios.js:199`), the counter bell (`src/timepieces.js:54`), the door buzzers (`src/landings.js:662`) | Move knight / Move king / Move rook / Rook to e8 / Reset puzzle / Dial 5 (+ 7: Check meter, Play C4, Pluck string, Ring bike bell, Ring bell, Buzz 2F, Buzz 3F and 4F) | – |
| `src/landings.js:266` | prompt on the door of every flat (`flatDoor()`); the third is shown while the door is bolted | Open door / Close door / Try door | – |
| `src/landings.js:314` | note line when a bolted flat door is tried from the landing | Bolted on the inside. A line of light shows under the door. | – |
| `src/works.js:229` | prompt on every lamp (`wire()`) and on the switch plate on the back wall of each shop (`lightSwitch()`, `:171`) | Switch on / Switch off | – |
| `src/works.js:51` | defaults for anything else that is made to open (`mover()`), with the fallback prompt (`:259`) and note line (`:122`) for a locked one; nothing uses them at this commit | Open / Close / Try it / Locked. | (not shown yet) |

Not shown in play: the mesh names in `src/characters.js:866` (“Writer”, “Smoke break”, “Evening edition”, “Shopping”, “Commuter”, “Runner”, “Sal”, “Manny Ortiz”) and in `src/riders.js:612` (“Express · …”) are internal.

## Across the whole set

What the rows show when they are taken together. Every statement points at rows above.

### The owner’s four examples, located

- **“Coat check”** is one of four brass-framed signs over the alcoves on the stair landings: Parcel shelf (45), Coat check (47), Steam heat (48), Book exchange (50), `src/landings.js:368`.
- **“BACK YARD”** is the plate on the hall side of the back door at 47, `src/yards.js:76`. The interface says it a second time: the heading reads “47 Hudson · Back yard” whenever the player stands in a yard, `src/main.js:492`.
- **Labelled pumpkins**: the card on the crate at Hudson Market reads PUMPKINS and nothing else, `src/shops.js:97`; the card on the crate outside 44 reads PIE PUMPKINS over its price, `src/market-day.js:117`.
- **Bars for text**: the newspapers (`src/street.js:545`, `src/interiors.js:1381`) and the letter on the twins’ bunk (`src/homes/linen.js:59`) are three of the eleven objects in the first list at the end.

### Sal

`SAL` is on 94 of the 692 rows: 71 in the world and 23 in the interface. 17 of the world rows are about the film only. The main carriers:

- A postcard from Sal lies in every second-floor flat, eight in all, each two lines and a kicker (`src/dwelling.js:21`).
- Two people on the block are writing novels about him: the page on the café laptop (`src/sidewalk.js:17`) and page 114 in Artie’s typewriter (`src/homes/royal.js:19`).
- He is the front page of the Gazette (`src/gazette.js:45`), 4 down in its crossword (`src/gazette.js:121`) and two of the four stories on Mrs Park’s television (`src/homes/channel.js:28`).
- All 92 hints are neighbours saying where they last saw him (`src/witness.js:6` onwards), and upstairs he is nearly always somebody’s helpful guest: doing a hem at Mina’s, sorting flags with Bea, helping Ken put the letters back in order.
- Notes to him or about his cab: Ari and Luis’s thank-you for the drive to City Hall (`src/homes/fortyeight.js:557`), the pearls lost “getting out of 8G47, at 3.55” (`src/homes/fortyeight.js:381`), the staff pick at Side B (`src/side-b.js:220`), “Sal’s buttons” on Mina’s board (`src/dwelling.js:190`), “DOT + SAL” on Ruth’s note (`src/homes/bijou.js:417`), “No charge for a driver in uniform” on the Night Owl guest list (`src/homes/afterwork.js:118`).
- The film Night Fare is named on 21 rows: Ruth’s poster, the crew’s slate and barricade sign, camera tape on a car door, a film case and a film can, a magazine cover, the payphone sticker, a handbill for extras, a crew member’s phone, the Gazette, the café board, a programme behind three radiators, a ticket at Lenox, the television (three rows), a 45 under Side B and a script on the subway.

### Written but never drawn

- Seventy-two notebook titles, nine for each second-floor tenant, are defined and never placed (`src/reading.js:46`). Some are better than what is on show: “Unclaimed watches”, “Two left hands”, “Old Penn Station”.
- The Gazette crossword has clues and a numbered grid but its answers (WABASH, WATCH, GREEN, SAL, ASTORIA) are not drawn (`src/gazette.js:99`).
- Seven of the eight `press` record posters are never hung; only ECHOES is used (`src/interiors.js:348`).
- The LAKE GEORGE poster in the closed station is drawn into a texture and never pasted up (`src/perry.js:390`).
- The pink claim check, No. 289 from Brass & Bell, sits in a texture that no object uses, though Ed Vega’s tip has Sal holding it in his teeth (`src/parcels.js:83`, `src/witness.js:40`).

### Things that disagree

- **The Night Owl** is a jazz club in every other text. One newsstand paper runs “NIGHT OWL ⏎ Inside the diner that never sleeps” (`src/street.js:501`).
- **The band**: the club’s board bills the June Lee Trio at 9 (`src/interiors.js:1450`), and so do the guest list (`src/homes/afterwork.js:118`) and a sleeve at Side B (`src/sleeves.js:5`). The set list by the drums (`src/owl.js:629`), a newsstand paper (`src/street.js:500`), the invitations in the spilled mail (`src/market-day.js:320`) and the Gazette (`src/gazette.js:83`) call June’s band the Park Row Trio. If these are two bands, nothing says so.
- **Night Fare** is still shooting today (the slate says take 6, `src/ends.js:172`; the news ticker says it wraps tonight, `src/homes/channel.js:34`), yet a Bijou programme dated 12 October already lists it (`src/keepsakes.js:240`), a ticket for it tonight at 7 is in the shoebox at Lenox (`src/lenox.js:516`) and the café board gives Saturday’s last show (`src/espresso.js:267`).
- **Ed** is E. Vega on the tenant directory and Ed Vega in the neighbours’ tips; the bag on his floor is typed E. ROONEY (`src/homes/afterwork.js:869`) and his train order is copied by “E. R.” (`src/homes/afterwork.js:889`). A parcel in the pneumatic post is addressed L. VEGA, 47 – 3F, where the Wests live (`src/post-houses.js:478`).
- **Frances**: Lou’s mother is Frances Byrne in his story (`docs/people/lou.md:7`); the regatta card on his bench enters the boat for FRANCES P. (`src/homes/river.js:280`) and the envelope under his note to her is addressed F. Perez (`src/homes/afterwork.js:105`). One floor up, the letter on the bunk is from a second Frances, Robin’s correspondent Frances Ortiz (`src/homes/linen.js:59`).
- **Otis** is a tenant at 47, the cat fed in the yard at 51 (`src/court-life.js:560`) and the astronaut on the children’s launch pad (`src/patio.js:244`).
- **Auerbach**: J. AUERBACH in the doorstep at 51 (`src/shopfronts.js:37`), A. AUERBACH on the painted wall above it (`src/returns.js:142`).
- **Hydrants**: the barrel tags say 1934 (`src/street.js:254`); the bonnets are cast 1946 and 1933 (`src/street.js:194`).
- **One phone number**: three unrelated notices on the café board share the tear-off tab 212 • 0147 (`src/espresso.js:302`), and its last four digits are Luca’s, CHelsea 2-0147 on his slate (`src/luca.js:777`).
- **One sale**: the tills at 44, 45, 46 and 50 all show 15.25 (`src/printshop.js:134`).
- **Asha** is A. Rao on her mailbox and the auction slip in her kitchen admits “A. Sen” (`src/homes/friday.js:136`). This may be the name of the bidder; nothing says.
- **Manny’s room**: the café notice reads “SEEKING A ROOM? Ask Manny at the pier.” (`src/espresso.js:267`), which sends room-seekers to the man who is looking for one (`src/sidewalk.js:189`).
- **Jury mail**: the court envelope in the spilled mail is addressed to JULES, first name only (`src/market-day.js:290`).
- **Spelling** is American except for “colour” (`src/pavement-cafe.js:189`, `src/reading.js:145`) and “harbour” (`src/kiosk.js:77`).
- **A date with no explanation**: a tally card headed 1969 WORLD SERIES lies beside the radio on the roof of 49 (`src/high-life.js:225`).

### Pay-offs that work

These are the connections between two texts that a rewrite should keep, because the player has to notice them and nobody points.

- The intercom at 46 says NO MENUS (`src/landings.js:685`); a LUCKY STAR menu is pushed under each of its three flat doors (`src/saddles.js:175`).
- The tin milk van in the air shaft says LUTZ’S DAIRY 46 (`src/shaft.js:164`); the old tile under the doorstep at 46 says H. LUTZ · GROCER (`src/shopfronts.js:107`).
- Hal’s 1984 classified for a lost St. Christopher medal (`src/homes/hall.js:359`); the medal is in the shrine under the grate (`src/vigil.js:300`).
- The cuff link in the gutter engraved S.B. (`src/sweepings.js:171`); the LOST notice on the café board (`src/espresso.js:267`); the same initials scratched inside the tall clock, S.B. 10/26 (`src/horology.js:178`).
- The card by the counter bell says ring twice (`src/timepieces.js:445`); ring twice and a cuckoo answers (`src/timepieces.js:63`).
- The pawn slip that refused the watch (`src/homes/hall.js:298`) beside the rent notice that explains why Ken tried (`src/homes/hall.js:287`).

### What the GOOD rows have in common

The strongest are working documents with numbers in them, written for a reason that has nothing to do with the player: Luca’s slate (`src/luca.js:720`), Ken’s rent arithmetic (`src/homes/hall.js:287`), Hal’s crop slip (`src/homes/hall.js:542`), Ed’s train order (`src/homes/afterwork.js:889`), the dumpling menu (`src/saddles.js:175`), the repairers’ marks inside the clock (`src/horology.js:178`), the rope tag from 1987 (`src/homes/river.js:366`). None of these addresses the reader, explains itself or mentions Sal.

### Habits

- **Initials joined by a plus sign**: A + L ’21, L + R, D + N, JACK + R., DOT + SAL, LOU + ROBIN, LUCY + SOL, G. + G. Eight pairs on ten rows (`src/pavement-cafe.js:209`, `src/sweepings.js:127`, `src/street-secrets.js:55`, `src/landings.js:182`, `src/homes/bijou.js:417`, `src/homes/family.js:143`, `src/homes/afterwork.js:519`, `src/homes/afterwork.js:996`, `src/homes/fortyeight.js:392`, `src/homes/fortyeight.js:401`).
- **Notes that are clues first and notes second.** They state what the reader of the note already knows, give a time to the minute or a medallion number, and stop mid-sentence at the dramatic point. The broken string of pearls is told in seven rows, four of them in Mina’s flat (three notes and a work ticket); the missing watch in at least twelve, among them a front page, a Gazette story, a galley proof, a television story and its ticker.
- **Notes signed with one initial.** A, C, D, M and S write to each other at 47 and 48, on a napkin at the Night Owl and on a slip at Lenox. The player cannot tell who is who: there is an M in the pearl notes and an M in the love notes.
- **Every home has a title.** Sixteen household names and eight “The + trade” names appear in the heading (`src/suites.js:45`, `src/upstairs.js:31`). Only one of them, THE NEWSROOM, is written anywhere in the world (`src/landings.js:336`).
- **The keepsake cards.** Thirty-five cards of three lines, each the last line of a story the player cannot read in the world. Without the story they are greeting cards, and six of them repeat a note lying within reach.
- **Two storybook worlds** sit inside the realistic one: the pneumatic post with its eight furnished houses (`src/underways.js:41`, `src/post-houses.js:478`) and the mouse at 46 who has books on hold at Lenox (`src/shops.js:547`, `src/lenox.js:282`).
- **The block reports only on itself.** The Gazette, the television news and its ticker, the magazine covers and the newsstand papers carry no item from anywhere else.


## The three lists

### 1. Every PLACEHOLDER item

Eleven objects on fifteen rows. Each has marks where its words should be.

1. `src/street.js:545`: the three newspaper front pages at the newsstand (rack, counter stacks, side panel, bicycle basket). Real masthead and headline, then three columns of random bars.
2. `src/interiors.js:1381`: the Village Gazette sheet lying at Side B, Luca’s, the Night Owl and Lenox. A real headline over a grey block and four columns of bars. The rows for the three repeats cite `src/interiors.js:1374`.
3. `src/lenox.js:324`: the order ledger open on the desk at Lenox Books. Two pages of 17 identical hairlines.
4. `src/homes/linen.js:59`: the window envelope and letter on the twins’ bunk, 45 third floor. One blue bar for the address and six for the letter, where the story gives the words.
5. `src/suites.js:630`: the sheet on the music stand at Ari and Luis’s, 48 third floor. Ten ruled lines with a dot on each.
6. `src/homes/linen.js:227`: two ruled sheets and a red pencil on Ari and Luis’s bed, 48 third floor.
7. `src/dwelling.js:388`: the sheet music on June’s upright, 49 second floor. Four staves and 84 blocks on a sine wave.
8. `src/homes/linen.js:243`: the pair of tickets on Kay’s bed, 49 third floor, and on Dario’s, 51 third floor. Three bars each.
9. `src/homes/editions.js:346`: the stack of slips beside six keepsake cards (Zoe, Sun, Luis, Kay, Dario, Asha). Five ink bars on the top slip.
10. `src/riders.js:156`: the covers of fifteen books and papers read on the passing express. Thirteen bars between the title and the author.
11. `src/riders.js:138`: the NOCTURNES score one rider reads. Three staves of square notes.

Close calls, not counted:

- `src/suites.js:225`: under the caption of every study sketch in the upper flats, a ruled line and a short ink bar where a signature would be (drawn at `:226`).
- `src/keepsakes.js:171`: the cut-paper print in Artie’s flat, 50 second floor (the one captioned LETTERS ⏎ NEW YORK), shows a typewriter with a page of six bars. A picture of a page, not a page.
- `src/homes/linen.js:250`: on Mel’s bed, 49 fourth floor, a crossword grid with no numbers, clues or letters. `src/riders.js:133`: the CROSSWORD one subway rider holds is a random grid.
- `src/homes/linen.js:177`, `:153`: the tape on Theo’s bed and on Jules’s, and the three boxes of photographic paper under Dee’s bed, have blank labels.
- `src/ivories.js:65`: June’s lead sheet at the Night Owl has a real title and real chords; its note heads are placed by a formula (the words are in the row for `src/ivories.js:39`).
- `src/vigil.js:261`: the three folded paper birds at the shrine carry real words and six fine rules along the foot. `src/curios.js:129`: the pocket map in the bicycle basket has lines and station dots and no station names.
- `src/homes/editions.js:306`: three ink bands round each film cartridge beside the “film” keepsakes.
- `src/payphone.js:287`: sixteen short grey strokes up the faceplate of the payphone, beside the instruction card. They read as scratches, not print.
- Postmarks and barcodes drawn as bars or waves (`src/market-day.js:359`, `src/homes/post.js:152`, `src/kiosk.js:270`) are what they are.

### 2. Every LABEL item

Thirty-four rows in three groups.

**Captions that only name the thing (21).** These are the ones the owner means.

1. `src/landings.js:368`: Parcel shelf / Coat check / Steam heat / Book exchange, over the landing alcoves at 45, 47, 48 and 50.
2. `src/yards.js:76`: BACK YARD on the back door at 47. The other five plates on that row are instructions, not captions.
3. `src/shops.js:97`: PUMPKINS on a crate of pumpkins at Hudson Market, beside MACOUN $2 and PEARS $1.
4. `src/market-day.js:117`: PIE PUMPKINS over the price, on the crate outside 44.
5. `src/landings.js:450`: 44 HUDSON / LOBBY, FLOOR 2, FLOOR 3, FLOOR 4, ROOF on the stair screen at every level of every building. Forty signs.
6. `src/landings.js:461`: UP, DOWN and ROOF with arrows at every stair opening.
7. `src/landings.js:520`: 1 → 2, 2 → 3 and so on, a plaque on every flight.
8. `src/street.js:254`: NYC ⏎ WATER • 1934 on each hydrant.
9. `src/october.js:161`: BASIL on the marker in the basil pot, tree bed outside 48.
10. `src/curios.js:81`: ROSEMARY over the price on the pot in the bicycle basket.
11. `src/curios.js:129`: Subway Map, the title of the subway map in the same basket.
12. `src/interiors.js:1424`: TINY TOWN • TOYS framed on the wall inside Tiny Town Toys.
13. `src/interiors.js:917`: THE NIGHT OWL ⏎ Live jazz • every night, framed behind the bandstand of the Night Owl.
14. `src/interiors.js:1095`: BRASS & BELL ⏎ Fine watches · Repairs, framed inside Brass & Bell.
15. `src/shops.js:399`: DELICATESSEN over the deli counter.
16. `src/timepieces.js:373`: WEIGHT & ESCAPE • DEMONSTRATION, a plaque under the skeleton clock.
17. `src/number45.js:111`: STORE / 2 / 3 / 4 on each level of the doll’s house at 45.
18. `src/homes/editions.js:272`: a title or a roman numeral printed under every framed print in the flats.
19. `src/suites.js:225`: the project’s name under every study sketch (“Swan costume” beside the swan costume).
20. `src/homes/afterwork.js:931`: THE OTHER SEVEN / I / II / III on Kay’s poster boards, 49 third floor.
21. `src/riders.js:133`: CROSSWORD, MAP and CORNICE as the titles of a crossword, a map and a drawing of a cornice, on the express.

**Labels a real place would carry (12).** Marked “true to” in the rows. Keep or cut on other grounds.

22. `src/payphone.js:248`: Telephone, the header of the payphone.
23. `src/payphone.js:262`: RETURN over the coin-return flap.
24. `src/shops.js:150`: seven gilt shelf headers at Hudson Market, PANTRY to CORDIALS.
25. `src/lenox.js:189`: five section headers over the shelves at Lenox.
26. `src/workbench.js:48`: No. 46 / CUTTING MAT printed on the cutting mat at Brass & Bell.
27. `src/landings.js:148`: STAIRS ↑ and 46 • APARTMENTS over the door in each shop’s back wall.
28. `src/headhouse.js:123`: ROOF EXIT inside each bulkhead door.
29. `src/homes/afterwork.js:1053`: PINE ROSIN on the rosin box, 51 third floor.
30. `src/street-furniture.js:564`: NYC Bin and FOOD SCRAPS on the bin lids in each yard.
31. `src/bakeshop.js:168`: HIGH GLUTEN, SEMOLINA, BREAD TINS and LINERS on the store bins in the bakery vault.
32. `src/underways.js:148`: ↑ 44 SIDE B and its seven fellows at the foot of each post chute.
33. `src/post-houses.js:202`: CLOVE and CANELA on two jars in the post house under Hudson Market.

**In the interface (1).**

34. `src/main.js:492`: the heading names what the player is standing in: Stair hall, Newsstand, 44 Hudson · Roof, 47 Hudson · Back yard.

### 3. The thirty weakest pieces of writing

Worst first. Where several rows make one piece they are listed together.

1. `src/dwelling.js:21`: the postcards from Sal, one in every second-floor flat. “Dear Iris, I sat for you all summer. How come you only painted the cab?” One voice sending eight wry kickers to eight neighbours. This is where the block turns into a fan club for a cab driver.
2. `src/sidewalk.js:17`: the novel on the laptop at the café table. “Leaves were collecting by the curb in little drifts of gold.” Workshop prose about Sal with a twist in its last line; the game describing itself in its weakest voice.
3. `src/homes/royal.js:19`: page 114 in Artie’s typewriter, 50 second floor. “crossed Hudson like a closing curtain”. A second novel about Sal by a second neighbour, a stock simile, and a closing exchange that explains the shrinking premise to the player.
4. `src/vigil.js:192`: the card at the shrine under the grate. “keys, coins, promises, last trains”. Three real things and one abstraction slipped in to make the throat catch. Greeting-card construction.
5. `src/homes/fortyeight.js:568`, `:258`, `:269`, `src/lenox.js:302`: the love story of C, A and M in four notes, at 48 and at Lenox. “I can’t ask you to” / “I won’t go up there unless” / “Meet me on the 50 roof at sunset? Bring the thermos.” Initials for people, sentences that stop at the dramatic moment, a rooftop at sunset. This is the young-adult novel.
6. `src/owl.js:221`: the napkin on the bar of the Night Owl. “Tell him I already knew. — A”. Soap dialogue. Nobody writes the last line of a scene on a napkin and signs it with an initial.
7. `src/homes/hall.js:228`: the note beside the stolen watch at Ken’s, 44 fourth floor. “I lost my nerve at the door. I never meant to keep it.” A confession in five tidy lines whose only job is to close the plot. No person is in it.
8. `src/homes/hall.js:404`: the slip beside Jules’s jury summons, 46 third floor. “Petty larceny. The watch? Ken from 44? Ask Mel before you say a word.” A clue that narrates its own importance, question marks included, for a reader who is not in the room.
9. `src/homes/afterwork.js:683`: the note to Lucy at Sol’s, 47 second floor. “You know your dad’s silver links? One fell out hailing a taxi.” Exposition addressed to someone who already knows it; the taxi is there for the player.
10. `src/homes/fortyeight.js:381`, `src/homes/afterwork.js:424`: the pearl notes at Mina’s, 48 second floor. “I lost my grandmother’s pearls getting out of 8G47, at 3.55.” A medallion number and a time to the minute in a note to a tailor, about an incident the world tells seven times.
11. `src/homes/fortyeight.js:247`: the note on Celeste’s floor, 48 fourth floor. “Where did the gold corner go? Look down through the grate after the rain.” A treasure-hunt riddle addressed to nobody in the story.
12. `src/ends.js:172`: the film crew’s slate at the Charles Street end. “SAL LEAVES THE METER ON”. A slate carries numbers. The third line is a plot summary for the player.
13. `src/gazette.js:59`: the Gazette lead, second column. “A small boy in a swan costume was counting the seconds on the meter.” A precocious child delivers the punchline of a news story, on a front page that is entirely one cab driver.
14. `src/gazette.js:87`, `:91`: Gazette page two. “check your washing. It may have landed a speaking part.” / “Their feet have proved too wide for the bus.” Every item ends on the same small joke. A neighbourhood paper written by a picture-book narrator.
15. `src/homes/channel.js:28`: the news on Mrs Park’s television, 45 fourth floor. “METER RUNNING, DRIVER MISSING? ⏎ Neighbors on the lookout for cabbie Sal”. A city channel whose four stories and whole ticker are this one block.
16. `src/payphone.js:159`: the reply when the number on the MISSING flyer is dialled. “Sal here. Try me at the pier after six.” The one time Sal speaks, it is a stock answering-machine line.
17. `src/sidewalk.js:189`: Manny’s cardboard sign at the Charles Street end. “Please ask for Manny. Thank you, neighbors.” Homelessness as a polite classified.
18. `src/sidewalk.js:226`: the feature in Manny’s newspaper, which is about Manny. “He never let me win. I wish he’d been around the first time I did.” A human-interest column that ends on a lump in the throat.
19. `src/side-b.js:220`: the staff-pick cards at Side B. “Sal played this song at his wedding”. A record shop recommends a record by reference to the missing cab driver. Three of the other five are filler (“Sounds better loud”).
20. `src/shops.js:547`, `src/lenox.js:282`: the mouse’s books on hold, in the mouse room at 46 and on the desk at Lenox. “Mrs. Frisby and the Rats of NIMH ⏎ For Min / collect after closing”. A mouse with an account at the bookshop. Storybook whimsy, twice.
21. `src/underways.js:41`: the card at each stop of the pneumatic post. “Kites dry by morning” / “Count the ticks between trains”. Eight fortune-cookie lines from the little people under the floor.
22. `src/municipal.js:25`, `src/payphone.js:161`: the lost-cat handbill and the answer when its number is dialled. “ANSWERS TO A CAN OPENER” / “A can lid rattles. Someone whispers, ‘She’s home.’” A joke poster and a heart-warming pay-off in the same cute key.
23. `src/upstairs.js:31`, `src/suites.js:45`, `src/survey.js:27`: the names the interface gives to homes and places. “The Projectionist”, “The Duet”, “Barre House”, “The order of lost things”. Twenty-four homes titled like chapters, each tenant reduced to a trade, and a chapter title for a drain.
24. `src/witness.js:64`, `:26`, `:69`: the neighbours’ tips. “down where it still smells like the end of summer” / “those little umbrellas that come up in the dirt after it rains” / “The boat only sails when it rains.” Asked where a man went, the neighbours answer in riddles and similes, and all 92 tips share the voice.
25. `docs/people/park.md:62`, `docs/people/zoe.md:48`, `docs/people/celeste.md:55`: keepsake cards. “TWO-MINUTE VACATION ⏎ Roll up your pants. ⏎ Have a nice trip.” / “THE REST OF IT ⏎ Start at the pencil line. ⏎ Give me a little nod.” / “THE OTHER SWAN ⏎ Save me a seat. ⏎ Love, Celeste”. On the desk the card stands alone: three lines that mean nothing without the story file.
26. `src/lenox.js:29`: sixteen invented books at Lenox. “Autumn on Hudson”, “The Light on Perry”, “Watches in Winter”. Everybody on the block has published a wistful title about the block.
27. `src/dwelling.js:190`: the board in the entry of every second-floor flat. “BLUE HOUR ⏎ Sound check ⏎ One last dance ⏎ Home before dawn”. A job title and three props for each tenant, eight times over. June’s reads like a lyric sheet.
28. `src/homes/hall.js:372`, `docs/people/mel.md:53`: Mel’s note and keepsake card, 49 fourth floor. “If you got GREEN, I still have it. 5 across, at the pool.” Courtship by crossword clue, then printed again on the card beside it.
29. `src/homes/river.js:756`, `:794`: the signal-book page at Vera’s and the recipe card at Bea’s, 47. “Blue, white, red in her window means ginger snaps.” / “She’ll smell them on the stairs.” Signal flags used to announce biscuits. Cute stacked on cute.
30. `src/homes/fortyeight.js:545`, `:557`: the programme and the card on Ari and Luis’s coffee table, 48 third floor. “Repeat until the cake comes.” / “Thank you for driving us to City Hall in the rain.” A recital programme with a punchline, and a card that makes Sal the driver at their wedding too.
