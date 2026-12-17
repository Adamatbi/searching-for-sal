// Sightings come from the people who live, work or wait here. Keep them
// separate from the precise location shown by the second hint. The four
// groups follow the order of the collections in indexBlock, and each line
// must still lead to its own hiding place.
//
// Each is what that neighbour would tell another adult on the sidewalk:
// where, perhaps when, and what he was doing, in their own way of talking.
// He left the cab at 4:25 and the search starts at 5:05, so any time falls
// between the two. Not everyone looks at a clock. No riddles, no
// comparisons, no jokes at the end.
const t = (who, line) => [who, line];
export const curbWitnesses = [
  [
    t(
      "Iris Mora",
      "Behind the deli counter at the market, on Benny’s side of the glass. I was in for a roll and he was back there with the slicer.",
    ),
    t(
      "Fern Dalton",
      "I sent him into the market for kosher salt. He called me from the back shelves to ask which box.",
    ),
    t(
      "Ari",
      "Out front of the coffee place, at the tables. Half a cortado. He said he had to go, and that was twenty minutes ago.",
    ),
    t(
      "Ed Vega",
      "Cab’s at the west curb by the coffee shop, 8G47. He got out at 4:25. Last I had him, he was in the roadway a car length north.",
    ),
    t(
      "Jules",
      "I’d just got up. He was on the far sidewalk, right across from the market, holding a grocery bag. Don’t ask me what time.",
    ),
    t(
      "Mel",
      "At the newsstand, asking for the late edition. I told him we’ve only put out the one today. Ten to five.",
    ),
    t(
      "Artie North",
      "West side, just short of Perry, under my window. He got that far and stopped. Ten of five.",
    ),
    t(
      "Lou Byrne",
      "The red coupe on our side. He’s out in the street next to her, looking at the paint. That fender’s been done over.",
    ),
  ],
  [
    t(
      "Iris Mora",
      "Down among the café chairs, the end toward the market. I passed him at twenty to five. He didn’t look up.",
    ),
    t(
      "Imani",
      "In the market by the pears. He was squeezing them one at a time. None of them are ready, I could have told him.",
    ),
    t(
      "Jules",
      "Still in the market, I think. Back aisle, where it comes out by the deli. I went in for milk. I was half asleep, but it was him.",
    ),
    t(
      "Fern Dalton",
      "The chalkboard outside the market. His cap was over the top of the Macouns, and then it wasn’t.",
    ),
    t(
      "Ken",
      "Down by the bike chained outside the market, at the front wheel. Checked shirt, cap. I didn’t stop, I was late.",
    ),
    t(
      "Ruth Ellison",
      "Round the back of his cab, curb side, by the rear tire. He says it loses air. A little after half past four.",
    ),
    t(
      "Kay",
      "The newsstand, magazine side, down by the bottom row. I went to see if the bulletin was in. It wasn’t.",
    ),
    t(
      "Vera",
      "The hydrant in front of the Owl. My dog wouldn’t go near it, and that’s because he was standing there.",
    ),
  ],
  [
    t(
      "Iris Mora",
      "There’s a hole chewed in the baseboard behind the deli case at the market. He went in there at half past four. I waited. He didn’t come out.",
    ),
    t(
      "Ari",
      "The planter outside the coffee place. Mushrooms came up after the rain and he’s down among them.",
    ),
    t(
      "Mel",
      "Under the rack at the newsstand, street side. I saw him when I brought the late extra over.",
    ),
    t(
      "Manny",
      "Under his own cab, front end. Says it rattles when it idles. I watched him go under. Nobody else did.",
    ),
    t(
      "Dee Ruiz",
      "The last café chair before Perry, down by the leg. I had a long lens on the street at ten to five and he walked into the frame.",
    ),
    t(
      "Ed Vega",
      "Wrong cab. He’s under 2S41 at the east curb, my end of the block. Went under at 4:50.",
    ),
  ],
];
export const shopWitnesses = [
  [
    t(
      "Ruth Ellison",
      "Side B, at the listening station with the headphones on. I waved from the door. Nothing.",
    ),
    t(
      "Mina Adler",
      "Behind the bar at the coffee place, where only the staff go. Nobody said a word to him. I was waiting on a tea.",
    ),
    t(
      "Gia",
      "Lenox Books, in the reading corner. He sat down with a book at half past four. In twenty minutes I did not see him turn a page.",
    ),
    t(
      "Joe Park",
      "Into Tiny Town at four-thirty, back toward the shelves, and he hasn’t come out the front. The kids have been watching the door.",
    ),
    t(
      "Sol Bell",
      "At Luca’s, standing by the oven with his jacket on. I looked in from the door at 4:40. Mara had given him a slice.",
    ),
    t(
      "June Lee",
      "Down at the Owl, at the upright. One finger, black keys only. I came down to warm up and had to wait.",
    ),
    t(
      "Ed Vega",
      "Brass & Bell, back in the workshop. 4:35. He had a pink claim check in his teeth. My watch is in there too.",
    ),
  ],
  [
    t(
      "Theo",
      "On the floor at Side B, by the record bins. He was there when I went out and he was there when I came back.",
    ),
    t(
      "Ari",
      "The window seat at the coffee place. You can see his cap from the sidewalk.",
    ),
    t(
      "Artie North",
      "Lenox, at the foot of the rolling ladder. I went down to ask after an order. It hadn’t come.",
    ),
    t(
      "Robin Park",
      "He’s in the toy store by the Ferris wheel. I looked two times and he was still there. It was after my snack.",
    ),
    t(
      "Otis",
      "Luca’s, by the stack of pizza boxes, down at the bottom. I was picking up two large plain at a quarter to five.",
    ),
    t(
      "Kay",
      "The Owl, down by the bar stools. Nobody on them yet, the staff eat at a quarter past four. I looked in about half past.",
    ),
    t(
      "Sol Bell",
      "Brass & Bell, under the regulator on the wall. 4:42 by the regulator itself.",
    ),
  ],
  [
    t(
      "Ken",
      "The dollar bin at Side B. He went in between two sleeves around ten to five. I didn’t see which two.",
    ),
    t(
      "Luis",
      "At the coffee place, behind the last seat on the bench. The panel’s torn there. He went in through it.",
    ),
    t(
      "Gia",
      "Lenox keeps a shoebox of what people leave in books. Tickets, photographs, an old transfer. He is in the box.",
    ),
    t(
      "Lou Byrne",
      "Tiny Town has a model of our building at the back, awning and all. He went in under the awning.",
    ),
    t(
      "Bea",
      "He’s at Luca’s in the back where the firewood is. There’s flour all over the floor between the piles. He went in there in black shoes.",
    ),
    t(
      "June Lee",
      "Inside the upright at the Owl, the bass end. The low strings buzzed at ten to five. They didn’t at noon.",
    ),
    t(
      "Sol Bell",
      "The tall-case clock at Brass & Bell. He said it loses a minute a day, so I left the trunk door on the latch for him. That was half past four.",
    ),
  ],
];
export const streetWitnesses = [
  t(
    "Mina Adler",
    "The tree bed by the coffee place, where somebody’s put a pot of basil. He was down by the pot when I came back from the cleaner’s.",
  ),
  t(
    "Ruth Ellison",
    "The tree outside Side B. I put daffodil bulbs in there yesterday and he was down among them. I hope he didn’t dig.",
  ),
  t(
    "Mel",
    "The tree by the newsstand, where the driver throws the straps off the bundles. He’s down in the straps.",
  ),
  t(
    "Ed Vega",
    "A sparrow’s nest came down out of the tree outside Brass & Bell. East curb. He was at it at 4:52.",
  ),
  t(
    "June Lee",
    "East side, the tree bed across from the coffee place, the one with the little pumpkins. He was beside them when I crossed.",
  ),
  t(
    "Sun Park",
    "One of mine sailed a paper boat in the puddle outside the toy store. He was right beside it. I took a picture.",
  ),
  t(
    "Iris Mora",
    "The tree bed just north of the bicycle, our side. It’s been full of snails since the rain. He was down with them.",
  ),
  t(
    "Manny",
    "The pumpkin crate outside the record shop. Bottom slat’s loose. He went in behind it, maybe twenty minutes back.",
  ),
  t(
    "Lou Byrne",
    "Outside our door at 45 there’s glass set in the sidewalk over the old bakery. It’s gone purple. He was standing on it.",
  ),
  t(
    "Bea",
    "Somebody’s necklace broke by the red car and the pearls rolled under. He went under after them. I saw from the bus.",
  ),
  t(
    "Ruth Ellison",
    "Under the wagon with the cases on the roof. Somebody’s dropped a few feet of print under there and he was looking at it. If it’s ours I want it back.",
  ),
  t(
    "Mina Adler",
    "The dark car parked ahead of his cab is dripping oil. He went under to look. In that jacket.",
  ),
  t(
    "Jules",
    "Somebody dropped a pile of mail by the hydrant toward Charles. He was in among the envelopes. Half of it looked like ours.",
  ),
];
export const upstairsWitnesses = [
  [],
  [
    t(
      "Clara",
      "Our place, third floor at 44. He’s in Theo’s room by the tide pool. I let him in and went back to my drawing.",
    ),
    t(
      "Mrs Park",
      "My son’s apartment, third floor at 45. He is in the children’s room by the bunk bed. I can hear all of them from upstairs.",
    ),
    t(
      "Vera",
      "Third floor at 47, Bea’s room, where she keeps the signal flags. I passed the door on my way up and he was in there.",
    ),
    t(
      "June Lee",
      "Over me, third floor at 49. Rosie’s room, down by the picket signs. I heard her tell him to mind the paint.",
    ),
    t(
      "Sol Bell",
      "Third floor at 51. The dancers have a mirror with bulbs round it. I carried a clock up past their door and he was in front of it.",
    ),
  ],
  [
    t(
      "Theo",
      "Ruth’s, second floor at 44. Her door was open with the projector going. He was in past the film cans.",
    ),
    t(
      "Zoe",
      "Right under me at 44. Clara keeps her survey rolls stood on end on the floor. He went in among them.",
    ),
    t(
      "Ruth Ellison",
      "Top floor at 44, Ken’s side. He keeps his type specimens on the bottom shelf. That’s where. I took his mail up.",
    ),
    t(
      "Mrs Park",
      "Mr. Byrne’s, second floor at 45. I was on the stairs and saw him go in under the door. Look by the coil of rope.",
    ),
    t(
      "Joe Park",
      "Our place, third floor at 45. Kids’ room, foot of the bunk. He’s been in there since four-thirty and I’m making dinner.",
    ),
    t(
      "Sun Park",
      "Top floor at 45, my mother-in-law’s. She keeps her red remnants in a heap by the machine. He was in them when I took her tea up.",
    ),
    t(
      "Jules",
      "Iris’s, second floor at 46. She stands her canvases against the wall and he’s behind them. I heard her door. I was awake anyway.",
    ),
    t(
      "Iris Mora",
      "Imani’s, the floor above me. She had the kick plate off her oven, chasing that rattle. He went in there.",
    ),
    t(
      "Imani",
      "Fern’s, top floor at 46. He’s down among the pots by the window. I carried a bag of soil up for her.",
    ),
    t(
      "Vera",
      "Sol’s, second floor at 47. He has clock weights standing on the floor and he’s beside them. The door was ajar.",
    ),
    t(
      "Bea",
      "He’s in my uncle’s room, third floor at 47. There’s a roll of sailcloth on the floor and he’s at the end of it. Don’t tell Otis I let him in.",
    ),
    t(
      "Otis",
      "Vera’s, top floor at 47. He’s at the sea chest by the windows. I was up there about a sash that sticks.",
    ),
    t(
      "Ari",
      "Mina’s, right under us at 48. Her silk remnants are by the machine and he’s in among them.",
    ),
    t(
      "Mina Adler",
      "Third floor at 48, the musicians. The cello case stands in the back corner. He is beside it.",
    ),
    t(
      "Luis",
      "Celeste’s, top floor at 48. She has the dress forms out in a row. He’s at the foot of one. I took a parcel up at ten to five.",
    ),
    t(
      "Rosie",
      "June’s, second floor at 49. He’s under the piano by the pedals. She’d stopped playing, and she never stops at this hour.",
    ),
    t(
      "June Lee",
      "Third floor at 49, Kay’s side. She leans her poster boards against the wall and he’s in behind them.",
    ),
    t(
      "Kay",
      "Fourth floor at 49, Mel’s. She stacks the back issues on the floor. He’s at the foot of the stack.",
    ),
    t(
      "Gita",
      "Artie’s, second floor at 50, by the wastebasket under the desk. Artie has been typing since four. He would not have noticed.",
    ),
    t(
      "Artie North",
      "The chess players, right over my head at 50. He’s at the foot of their bookcase. Quiet up there since twenty to five.",
    ),
    t(
      "Gia",
      "Dee’s, top floor at 50. The darkroom, behind the short wall with the red light. Knock first. She is printing.",
    ),
    t(
      "Nina",
      "Ed’s, second floor at 51. His work bag is on the floor by the desk and he’s next to it.",
    ),
    t(
      "Ed Vega",
      "Third floor at 51, directly over me. Foot of the big mirror. In at 4:44. Nobody out since.",
    ),
    t(
      "Sol Bell",
      "Asha’s, top of 51. He’s at the foot of the telescope. I was up at 4:50 with the clock drive I’d cleaned for her.",
    ),
  ],
];
export const beyondWitnesses = [
  [
    t(
      "Dee Ruiz",
      "The roof at 50. Out the bulkhead and up at the front, looking down at the street. I got a frame of him.",
    ),
    t(
      "Luis",
      "The yard behind the coffee place, under the grape arbor. I can see him from our kitchen window.",
    ),
  ],
  [
    t(
      "Fern Dalton",
      "The roof at 46. I keep marigolds up there in boxes and he’s beside them. I was up watering at a quarter to five.",
    ),
    t(
      "Joe Park",
      "The yard behind Tiny Town. He’s down by the kids’ bike. I heard the bell go and looked out the back.",
    ),
  ],
  [
    t(
      "Mrs Park",
      "The roof at 45. Mr. Byrne’s wash is still on the line and he is at the basket under it. I went up for my dish towels.",
    ),
    t(
      "Asha",
      "The roof at 51, under the bench where the sparrows nested. I saw his cap between the slats at ten to five, when I went up to look at the sky.",
    ),
    t(
      "Bea",
      "He’s in the air shaft behind Luca’s. Out the back, the gap where you can touch both walls. I saw him from my window.",
    ),
  ],
];
export function pairWithWitnesses(sites, lines) {
  if (sites.length !== lines.length)
    throw Error("Missing sighting for " + sites.map((s) => s[0]).join(", "));
  sites.forEach((site, i) => {
    site.sighting = lines[i];
  });
}
