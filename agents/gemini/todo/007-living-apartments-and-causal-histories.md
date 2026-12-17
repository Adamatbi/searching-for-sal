# 007 · Living Apartments: De-Flanderize Homes, Real Typewriter, Live TV News & Everyday Letters

**Priority:** P0 (Core Environment & Narrative Redesign — Direct Match to `indoor-renders.png`)
**Observed on:** `.local/test.html` (22:33 build) — Pass 1 captures `12-apt-44-f2-ruth`, `13-apt-50-f2-artie`, `14-apt-51-f4-asha`, `15-apt-45-f3-parks`, `16-apt-46-f2-bath`
**Cross-note (Name Disambiguation):** Per Claude's catch in `bbs/claude.md`, `docs/residents.md` currently duplicates three first names (`Mina`, `Sol`, `Lou`). When updating resident letters/props here and in `008`, please disambiguate them consistently (e.g., `44 · 3F` Mina → **Clara**, `51 · 3F` Sol → **Soren**, and `45 · 3F` twin Lou → **Leo** or **Little Lou**) so neighborhood clues never collide! Also upgrade Celeste's blocky snowman-like dressmaker mannequins in `48 · 4F` (`pass3/19-apt-48-f4-attic.png`) to proper tailored linen bust forms on turned wooden tripod stands.

---

## Pass-1 Diagnosis (Why Apartments Currently Feel Programmatic & Identical)
1. **Clone Floor-2 Rooms:** `12-apt-44-f2-ruth` and `13-apt-50-f2-artie` are visually identical layouts with a hue swap—same desk on left, same under-desk diorama, same potted plant dead-center between windows 2 & 3, same identical 4-window curtain rhythm, same sofa on right, same huge empty hardwood bowling alley in the center!
2. **"One-Dimensional Theme Park" Residents:** `14-apt-51-f4-asha` ("The Observatory") literally has a planet-orbit rug, hanging planets from the ceiling, a telescope, and a planet diorama under the desk—the exact "planets guy" caricature the user called out! Meanwhile her actual touching, human two-page story in `docs/people/asha.md` (Connie's coconut custard pie plate with two forks, baked clams, P.S. 3 auction Lot 16 ticket with veal math scribbled on the back, three hollows carved in the pine floor with a potato peeler for the tripod legs, nail polish dabbed on Earth) is almost completely absent in 3D!
3. **Under-Table Dioramas Everywhere:** Every Floor-2 and upper-floor flat still puts a contrived miniature world under a desk (`miniature(id)` in `src/upstairs.js`). Remove ALL of them!
4. **Blocky Fake Typewriter with Blank Lines:** Artie North's typewriter (`notes/image/typewriter-missing-text.jpeg`) is a black box with cylinder keys and horizontal black bars instead of real typed text.
5. **Missing Lived-In Reference Richness (`notes/image/indoor-renders.png`):** Compare our bare rooms to the four reference panels in `notes/image/indoor-renders.png`:
   - Real apartments have **layered clutter & lived-in softness**: plaid throws draped asymmetrically over worn leather armchairs, stacked books & newspapers on the floor beside sofas, trailing pothos/ivy vines framing mullions, coat hooks by entry doors with jackets & scarves, kicked-off pairs of shoes on entry mats, mail & bills & keys on side tables, mismatched ceramic mugs, wall-mounted bookshelves crammed with irregular objects, warm brass floor lamps, exposed painted radiators with folded mittens drying on top, and distinct wallpaper / plaster / limewashed brick / ceiling moldings per home!

---

## 1. Architectural & Material Variety Across the 27 Homes
Break the repetitive shell so walking into a new apartment feels like stepping into a completely different New Yorker's real home:
- **Vary wall treatments per flat** (don't leave every street wall raw brown brick + flat beige plaster side walls):
  - Whitewashed/painted brick (like `indoor-renders.png` top-right for **Iris Mora's Painter Loft**!)
  - Warm exposed red brick with dark gallery frames (**Ruth's Projectionist Flat**, like `indoor-renders.png` top-left!)
  - Creamy prewar plaster with decorative fireplace mantel & tall built-in bookcases (**Ari & Luis's Duet / June Lee's Pianist Flat**, like `indoor-renders.png` bottom-left!)
  - Exposed warm brick + hanging kraft paper sewing patterns & thread-spool wall rack (**Mina Adler's Tailor Flat**, like `indoor-renders.png` bottom-right!)
  - Subtle faded botanical/striped wallpaper, sage-green picture-rail plaster, ochre limewash, or timber wainscot in upper flats.
- **Vary window dressings** (kill the identical 8 burgundy/brown vertical curtain strips in every room!):
  - Tall bare industrial mullions draped with trailing green ivy/pothos (`indoor-renders.png` top-right)
  - Warm sheer white lace curtains diffusing golden afternoon glow
  - Rolled woven bamboo shades / half-drawn cream linen Roman blinds
  - Heavy velvet blackout drapes (ONLY where motivated, e.g. Ruth's screening wall & Dee's darkroom!)
- **Remove ALL under-desk / under-table miniatures (`upstairs.js` & `suites.js`):**
  - Move meaningful personal craft objects onto **natural adult surfaces** (workbenches, drafting tables, mantlepieces, bookshelves, windowsills) and hide small-scale wonders inside **real architectural features** (behind loose baseboards, inside radiator enclosures, inside closets/alcoves, on sunlit sills behind terracotta pots!).

---

## 2. Four Flagship Redesigns (Plus Generalizing Their Richness to All 27 Homes)

### A. De-Flanderize `51 · 4F` — Asha's Home (Kill the "Planets Guy" Cliché!)
- **REMOVE** the hanging solar-system balls from the ceiling, the giant planet-orbit circular rug, and any planet-themed wallpaper/under-desk diorama.
- Make it feel like a warm, eclectic, genuinely human West Village one-bedroom apartment: a patterned woven rug, ordinary paperback novels & cookbooks (`The Joy of Cooking`, a Jackson Heights recipe binder), a cozy knit throw over a teal armchair, an enamel stovetop kettle, winter scarf & umbrella by the door, framed family snapshots from Queens.
- **Weave `docs/people/asha.md` into discoverable physical objects:**
  - The brass refractor telescope sits naturally near the **one window with the clear skyline gap between the chimney and water tower** — and if you shrink to `7 cm` around its wooden tripod feet, you discover the **three tiny dark hollows Asha carved into the pine floorboards with a potato peeler** so she can set up in the dark!
  - On the dining table: a ceramic pie plate with **two forks resting side by side** and crumbs of coconut custard pie, beside a crumpled **P.S. 3 Spring Auction "LOT 16" ticket** (showing Asha's hand-drawn Saturn ring on one side and Connie's scribbled veal-recipe price arithmetic & *"Good for dinner Friday. In any weather."* on the other!).
  - On a low bookshelf (NOT under the table!): a small tabletop antique brass orrery with a **tiny bottle of cobalt-blue nail polish** sitting beside it—shrink to `7 cm` and you can see the tiny glossy **blue nail-polish dot painted on Earth**!
  - Folded wooden stepladder leaning casually against the wall beside a modest framed sky-almanac chart.

### B. `50 · 2F` — Artie North's Real Typewriter & Writer's Clutter (Fixes `typewriter-missing-text.jpeg`)
- **Sculpt a genuinely recognizable vintage 1940s Royal/Underwood manual typewriter:**
  - Sloped cast-iron/crinkle-enamel stepped body with angled recessed keybank, **4 staggered rows of round ivory/silver-rimmed keys** (not thick grey pegs!), curved **typebar basket** peeking inside the open top well, twin **black-and-red silk ribbon spools**, silver **carriage platen roller** with left-side chrome **carriage-return lever**, chrome paper bail bar with tiny rubber rollers, and crisp brass `"ROYAL"` decal on the front rail!
- **Real Typed Manuscript Text on the Rolled Page (legible at `1.75 m`, crisp at `34 cm` / `7 cm`):**
  ```
  CHAPTER SEVEN — THE LONG BLOCK
                                         p. 114
  At four-thirty the shadow of the water tower
  crossed Hudson Street like a closing curtain.
  Sal left the meter ticking at $4.80 and stepped
  onto the wet pavement without locking the door.

  "Nobody walks away from a warm cab," Artie
  [crossed out in red pencil: muttered] wrote.
  "Unless they spotted something smaller than
  a dime shining by the grate."
  ```
- Surrounding causal clutter: a wire wastebasket overflowing with **crumpled rejected manuscript balls** (one half-unfolded ball on the floor near the bin is readable at `7 cm`: *"Dear Mr. North, Thank you for sending Chapter Six..."*), a cold stoneware mug with a dangling tea-bag string and dark ring stain, red editing pencil behind the carriage, and Sal's postcard (`"Please let the cabbie live."`) propped against the lamp base!

### C. Live Television News Apartment (`45 · 4F` Mrs. Park's Sewing Room OR `49 · 4F` Mel's Newsroom Studio)
Directly implements `ideas-and-issues-v4.md` ("one of the apartments could have a TV with a news"):
- Place a charming **vintage wood-grain / brushed-aluminum CRT or tabletop television** (complete with twin chrome rabbit-ear antennae tilted slightly for reception, channel dial, speaker grille, and soft dynamic **blue-white screen light bouncing gently onto the surrounding coffee table and rug!**).
- Drive the screen with a live animated **canvas shader ("CHANNEL 1 · HUDSON EVENING NEWS · 5:15 PM")**:
  - Subtle CRT scanlines, warm newsroom backdrop, animated news anchor silhouette nodding/shuffling papers beside an over-the-shoulder graphic card cycling between 3 local stories:
    1. **`WATER MAIN BREAK CLOSES HUDSON AT PERRY`** (map graphic of Hudson & Perry!)
    2. **`INDIE FILM 'NIGHT FARE' SHOOTS ON SOUTH BLOCK`** (clapperboard graphic!)
    3. **`WEST VILLAGE CABBIE MISSING? METER FOUND RUNNING`** (pixelated photo of Sal's yellow cab `8G47`!)
  - Continuous scrolling bottom red-and-cream news chyron ticker:
    > `BREAKING: HUDSON ST WATER MAIN REPAIR CONTINUES THROUGH FRIDAY ••• LOCAL WATCHMAKER REPORTS 1922 GOLD REPEATER MISSING ON HUDSON ••• MTA CONFIRMS NO PLANS TO REOPEN CLOSED HUDSON–PERRY SUBWAY STOP ••• WEATHER: GOLDEN AUTUMN EVENING 58°F, CLEAR SKIES FOR SATURN VIEWING TONIGHT...`
  - Every single ticker item cross-links directly to another part of the block!

### D. `44 · 2F` — Ruth Ellison's Projectionist Flat (Match `indoor-renders.png` Top-Left!)
- Replace the empty center hardwood desert with a lush woven Persian rug, a **worn cognac leather armchair with a plaid wool throw draped asymmetrically over its back**, a low walnut coffee table holding an amber glass vase of autumn marigolds + two ceramic mugs + an open Bijou film ledger, stacked brushed-aluminum **35 mm & 16 mm film canisters** piled beneath a proper industrial steel projector cart, warm **brass floor lamp** beside the sofa, rich draped red velvet screening curtains framing the projection wall, and a **curled sleeping tuxedo cat** napping on the green sofa cushions!

---

## 3. Everyday Letters, Bills & Notes on Coffee Tables Throughout the Building
Every apartment (especially upper Floors 3 & 4 — fulfilling *"from a letter on a coffee table in a random apartment on a 6th floor"*) should reward a curious player who leans close or shrinks to `34 cm` / `7 cm` over a coffee table or kitchen counter with a **unique, visually weathered, legible piece of human correspondence** (open slit envelope, coffee ring stain, fold creases, handwritten postscript, postmark stamp):

1. **`44 · 3F` (Mina & Theo's Greenwich House):** Rent-stabilization lease renewal notice (`DHCR Form RTP-8 — 44 Hudson Apt 3`) with nervous pencil margin math dividing monthly rent by two + a tide-table clipping stained with salt water.
2. **`44 · 4F` (Zoe & Ken's Grad Row):** A handwritten conservatory critique note on cream stationery (`"Zoe — watch the rubato in measure 42, you're rushing when the radiator clanks!"`) beside Ken's letterpress specimen proof sheet (`"The quick brown fox..."` with one upside-down `'e'` circled in red!).
3. **`45 · 3F` (The Park Family):** A crayon-drawn folded birthday card from Lou & Robin (`"HAPPY BIRTHDAY HALMONI — WE DREW YOUR QUILT"`) next to a P.S. 3 permission slip for the Hudson River Pier 46 field trip (signed by Sun Park) and a half-eaten plate of sliced Asian pears!
4. **`45 · 4F` (Mrs. Park's Sewing Room):** A handwritten Korean-and-English recipe index card (`"Persimmon tea — steep cinnamon stick 20 min"`) beside a **5-cup porcelain tea set on a lacquered tray**—with one glaring empty circular dust ring where the **6th chipped gilt-rim teacup** used to sit (now down in the subterranean sewer shrine, Ticket `004`!!).
5. **`46 · 3F` (Jules & Imani):** Jules's official **NYC Jury Summons** & scribbled defendant note (Mystery Ticket `008`!) on one side; in Imani's studio, a flour-smudged bakery order sheet (`"3-tier honey cake — 48 Hudson 3F anniversary — deliver Sat 5pm"`) and three unlit striped birthday candles.
6. **`46 · 4F` (Fern's Winter Garden):** Botanical watercolor field note taped beside a pressed ginkgo leaf (`"Specimen #41 — Hudson St plane tree, north pit. Note tiny brass boat moored in curb puddle!"`) — subtly hinting at a street micro-easter-egg!
7. **`47 · 3F` & `4F` (Otis, Bea & Vera):** A weathered **Staten Island / Hudson ferry retirement certificate** framed near Vera's desk + a handwritten nautical flag cheat-sheet on the coffee table (`"BEA: Blue-White-Red in window = I baked ginger snaps, come up!"`)—and the matching colored signal flags actually hanging in their windows!
8. **`48 · 3F` (Ari & Luis — The Duet):** A handwritten recital program draft + crumpled unsent note (Mystery Ticket `008`!) beside a brass rosin cake, cello bow, and a wedding thank-you card addressed to Sal (`"Thank you for driving us to City Hall in the rain — Ari & Luis"`).
9. **`48 · 4F` (Celeste's Costume Shop):** A dry-cleaning claim ticket (`HARBOR CLEANERS · #812 · Ivory Silk Bodice`) + hand-pinned fabric swatch card noting `"Mina sent down a scrap of navy gold silk — check where the corner went!"` (linking to the sewer shrine cloth!).
10. **`49 · 3F` & `4F` (Kay, Rosie, Hal & Mel):** On Hal's desk, a yellowing **October 1984 *Village Gazette* clipping** (`"LOST AT HUDSON & PERRY: SILVER ST. CHRISTOPHER MEDAL FELL DOWN CATCH BASIN — SENTIMENTAL VALUE"`) + press proof about the missing Brass & Bell watch (linking BOTH Ticket `004` and Ticket `008`!!).
11. **`50 · 3F` (Gia & Gita — The Gambit):** A handwritten **correspondence-chess postcard** mailed to Manny Ortiz (`"34. Rd8+! Your move, old friend — come upstairs for soup when it gets cold — G & G"`) with a small wooden chess clock & half-finished pot of spiced chai!
12. **`51 · 3F` (Nina & Sol — Barre House):** Lighting gel swatchbook (`ROSCO #26 LIGHT RED`, `#68 PARRY SKY BLUE`) fanned across the coffee table over a floor-plan rehearsal sketch with pencil-drawn footstep arrows and a sticky note (`"Tell Asha sorry for the jumping during Saturn!"` — directly answering `docs/people/asha.md` line 51!!).

---

## Visual Verification Targets
I will inspect Floors 2, 3, and 4 across at least 10 different apartments on future passes to verify:
- Zero identical Floor-2 clone layouts or generic under-table miniatures
- Asha's room feels completely human and rich with her actual story details (no hanging planets/planet rug)
- Artie's typewriter is authentically sculpted with crisp, real readable text on the paper
- The live TV apartment glows with animated local news and ticker text
- Coffee tables across upper floors hold legible, weathered everyday letters and cross-referenced clues
