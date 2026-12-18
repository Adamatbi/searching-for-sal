# Facts: the short lease, the super, and the interface

Every name, number and date invented for the papers under the street, the
super's notices and the game's own words. Build on these; do not contradict
them. Sources in brackets.

## The Short Lease Tenants' Association (S.L.T.A.)
- Holds the voids of the block (joists, lath, risers, under floors) under
  Rider A to the lease of No. 44, dated 12 March 1888; lessor Patrick
  Carmody, "and the voids of any building on this block he or his heirs
  shall hold hereafter". 21 years, renewable; rent one peppercorn a year if
  demanded. Keep voids dry and clear, enlarge no opening, answer to the
  superintendent. (`src/lease.js` rider)
- Renewed 1909, 1930, 1951 (typed true copy made 1951), 1972, 1993, 2014 (in
  a renewals clerk's hand). Next renewal 2035.
- Peppercorn tendered to the superintendent each 12 March, entered in his
  log, never demanded. (dues notice)
- Officers: O. Pell, Secretary; R. Szabo (Mrs), Treasurer; T. Dunne,
  pressman (keeps the boiler pressure); A. Marsh, keeper of the Slate (lost
  property) since about 2019, before that an unnamed keeper of 1984.
  Lampmen on the November rota: Szabo, Brandt, Reyes, Marsh, Pell (west);
  Okafor, Hogan, Liu, Dunne (east). Mr Hogan at Stop 6 supplies wicks and
  oil. R. Brandt and Reyes swapped weeks 8 and 22 Nov.
- Members: 52 on the dues roll; 23 at the special meeting of 14 Oct 2026.
- Dues: four 3¢ stamps for one bay, two more per further bay; bearers,
  lampmen, pressman excused. Paid to the Treasurer in the sorting room under
  No. 50, Tue and Sat 7–9 a.m. (Sat 31 Oct suspended: parade). Two years
  behind loses the vote at the 2035 renewal. Notice dated 1 Oct 2026.

## The Hudson Street Pneumatic
- Eight stops, Stop 1 under No. 44 to Stop 8 under No. 51; the Exchange is
  the cross-post junction (odd side to even); the Slate is the lost-property
  shelf near it. Stop cards (`src/underways.js` messages): 1 lease kept here;
  2 change for the vault; 3 no storage in the bays; 4 ash days Tue and Fri;
  5 read the gauge on the hour; 6 quiet while the band plays (Night Owl
  above); 7 sorting, dues paid here; 8 despatch clock, do not touch.
- Boiler under No. 48: Mon–Sat 6.30 a.m.–7.15 p.m., Sun 8–4 (winter working
  from Sun 1 Nov). Capsules leave the Exchange every 25 s while the gauge
  shows 4 lb. No despatch :44–:50 of each minute (8 Av. express in the cut);
  draught at the grates :51–:01. Under 4 lb, hand carriage by rota.
- Despatch clock at No. 51, set back from the Exchange when clocks change
  (2 a.m. Sun 1 Nov). Coffee shop (Stop 5, No. 48) shuts at 6 Thursdays,
  last capsule 5.58 (T. Dunne's pencil).
- Tariff (by grains, weighed on the Exchange balance only): letter ≤10 gr
  3¢; 10–40 5¢; packet 40–120 7¢; 120–400 9¢, rising to 11¢ from 1 Nov by
  the meeting of 14 Oct. Over 400 gr or longer than a capsule: not carried.
  Cross Post double; registered 2¢ more. Not carried: liquids, live seed,
  matches, loose metal, anything wet. "Rates of 1954, doubled 1 Jan 1998."
- Despatch book at Stop 8: No. 4471 4.58 51→50 3¢; 4472 4.58 51→45 7¢;
  4473 4.59 51→47 9¢ (`src/post-houses.js`). Parcel on the shelf: E. VEGA,
  51 – 2F. Balance weight marked 10 GR.
- Lamps: one at each of the eight chutes and the street lamp post at No. 48
  (door in its base, trimmed first Monday).

## The mice of No. 46
- Since April 2026 they store rice, string, buttons and a subway token in
  the joist bay behind the pantry baseboard at 46, let to the S.L.T.A. in
  1888; it blocks hand carriage Stop 3 → Exchange at low pressure.
- 14 Oct: resolved 14 to 6 to offer them the bay under the deli case.
  Notice served 21 Oct, no reply; bay to be cleared by 1 Nov (notice in the
  mouse room, `src/shops.js`). T. Dunne: "the deli bay is damp. they know it."

## Lost property, the Slate (`src/vigil.js`)
- Held seven years, then to the Exchange. Register numbers year/serial.
- 84/31 17 Oct 1984, grate 01, St Christopher, silver, owner known, kept.
- 91/07 3 Feb 1991, grate 02, token, one fare.
- 19/22 30 Aug 2019, grate 01, bell, brass, on its wire.
- 26/198 Oct 2026, grate 03, six cents 1968–2024.
- 26/207 22 Oct 2026, grate 01, cup, gold band, lip chipped (tagged).
- 26/211 27 Oct 2026, grate 02, silk, navy, 18 in., gold edge (tagged).
- Seen 27 Oct in the gutter at 47, not taken: cuff link S.B., too heavy;
  expected through the grate after rain.
- Grates (by position in `src/main.js`): 01 east curb outside 49; 02 west
  curb outside 48; 03 west curb outside 46.

## W. Brannigan, superintendent of all eight houses (`src/notices.js`)
- Office in the cellar of No. 46, 8–10 a.m. Signs "W. Brannigan, Supt.";
  initials W.B. Receives the peppercorn.
- Notices taped on the top panel of flat doors, hall side:
  44 heat (boiler lit 15 Oct, 6 a.m.–11 p.m.; bleed, don't hit pipes, don't
  paint valves); 45 Sat 31 Oct parade on Sixth Avenue from 7 p.m., don't
  prop the street door, strollers out of the hall by 5; 46 exterminator Tue
  3 Nov from 9, keys by Monday night, "by agreement" no bait in risers,
  joists or under floors; 47 second floor: note to Mr Bell, his box is in
  the office, knock after 6; 49 the Night Owl's licence (music to 2 a.m.
  Fri/Sat, midnight in the week), complaints in writing; 50 and 51 water off
  Wed 4 Nov 10–6 (main replaced at Perry St; 50 and 51 fed from it).

## Interface conventions (`src/main.js`, `src/survey.js`, `src/upstairs.js`)
- Heading says what the view cannot: house, floor, whose door, as said on
  the phone. "Outside 46 Hudson", "Hudson Street" (mid-road), "Hudson at
  Charles Street" / "at Perry Street", "Behind 47 Hudson" (yards), "46
  Hudson, roof", "48 Hudson, 3rd floor" (hall), "44 Hudson, 2nd floor,
  Ellison" (flat, by bell name), shop by its trade name, "Under 45 Hudson"
  (bakery vault), "The Pneumatic, under 46", "The Pneumatic, Cross Post",
  "Under Hudson Street" (drain), "Lost Property, the Slate".
- Day: Thursday 29 October 2026; search starts 5.05 p.m.; witnesses' times
  between 4.25 and 5.05.

## Small facts added in tips and captions
- Benny works the deli counter at Hudson Market; Mara at Luca's.
- Lenox hold slip: M. Russell, 7 Grove St., M Train by Patti Smith, paid 10/27.
- Asha (51, 4th floor) feeds the yard cat, Dutch, Thursdays 4.30, back at 8.
- Robin (pilot) and Lou (engineer) Park: Mission 3 launches Sat 10 a.m.
- Hydrant castings: A.P. SMITH • 1934. Rear door plates: 44 KEEP LATCHED,
  46 SORT GLASS, 47 BINS OUT MON & THU, 49 NO BIKES IN THE HALL, 50 NO
  SMOKING, 51 DON'T LET THE CAT OUT.
- Build years (`src/addresses.js`): Ruggiero 1894, Hudson 1890, A. Schulte
  1892, The Night Owl 1931.
