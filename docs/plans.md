# Walking the eight addresses

Read left and right from the sidewalk, facing the shop. A brass sign above an opening marks the route upstairs. Check the arrows beside each stair and the names above the apartment doors. A closed leaf has a gap for a 7 cm visitor.

| Address | Way in | Stair and landing | Upstairs |
| --- | --- | --- | --- |
| 44 · Side B | Street door left of the record bins | Long straight flight to the right, timber wainscot | Mina and Theo have two entrances into their shared third floor. Zoe and Ken have independent fourth-floor studios. |
| 45 · Tiny Town | Street door right of the window display | Return stair behind the mailbox hall, parcel shelves across the landing | The Parks enter on the right. Mrs Park lives one flight above, through the door left of centre. |
| 46 · Hudson Market | Through the shop, between the two grocery shelving runs | Broad return walk across the tiled landing, straight stair climbing left | Jules and Imani each have a studio on 3. Imani’s entrance sits in a recess. |
| 47 · Luca’s Pizza | Through the dining room, toward the oven side | Short switchback beside the coat hooks | A recessed family entrance on 3 gives way to a door beside the chart archive on 4. |
| 48 · Village Coffee | Behind the espresso bar, left of the roast sign | The stair doubles back on itself. A radiator fills the end bay. | The Duet has a deep entry beside the bath. Celeste’s door is nearer the middle. |
| 49 · The Night Owl | Street door beside the bar | Straight stair climbing left, dark wood and brass | Kay and Rosie share the third floor with two entrances. Mel and Hal have facing studio doors off a tiny vestibule on 4. |
| 50 · Lenox Books | Street door left of the bookcases | Return stair beside a lending shelf | Gia and Gita enter by the kitchen. Dee’s recessed door opens beside the darkroom flat’s sideboard. |
| 51 · Brass & Bell | Through the shop by the wall of drawers | Narrow straight stair, deep stone landing | The dancers enter on the right. Asha’s entrance is on the other side of the centre line. |

## Architectural references

These designs compress actual plan relationships into the game’s ten-by-eleven-metre lots. The furnishings and entrances respond to the residents and to the four existing street windows.

- The [ground floor at 182–188 Duffield Street, sheet 39](https://home4.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20260203/188-Duffield-Street.pdf#page=40) puts a narrow lobby entrance beside a wide retail frontage. At 44, 45, 49 and 50 the shop displays stop short to leave a separate route past the mailboxes.
- The [first floor at 276 West 11th Street, sheet 56](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20240409/276-West-11th-Street.pdf#page=58) separates vestibule, hall, stair and parlor. The sequence of thresholds at 45 and 50 leads to a return stair, with room for shared storage on its far side.
- The [second-floor plan at 41–43 Mercer Street, drawing A-002](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20260224/41-43-Mercer-Street.pdf#page=75) groups circulation and service rooms to keep brighter areas free for work and living. The game moves that group toward the rear, leaving the window wall available for the residents’ projects.
- [Eve on East 13th Street, plan 3BN–6BN](https://eve.nyc/assets/files/3BN-6BN.pdf) informed the narrow studio layouts. Each has its own kitchen, bath and front windows. At 44 and 46 the dividing walls run all the way to the landing. At 49 the wall stops short to form a small communal vestibule.

The [resident notes](residents.md) describe the use of the individual rooms. The [building plans in code](../src/geography.js) give the dimensions used by collision checks, wayfinding and construction.

## The street wall

The block is fictional. The narrow shop bays at [376 Bleecker Street](https://streeteasy.com/building/376-bleecker-street-new_york/2) and changes in scale around [48 Carmine Street](https://streeteasy.com/building/48-carmine-street-new_york/1) informed the roof profiles, window sash divisions and attached shop fronts. The pale corner quoins and upper-floor ornament at [25 Charles Street](https://streeteasy.com/building/25-charles-street-new_york/2b) are a useful example of a second palette within a run of red brick. The game generates the different bonds, stone, coloured glass, slate and former tenants’ floor mosaics in the browser.

The short blue valance at Side B takes its proportions from [a view of Bleecker Bob’s](https://medium.com/the-riff/immortalized-on-seinfeld-bleecker-bob-s-records-0e0d8dda328a). A [1979 view of a greengrocer and a pizza counter](https://ephemeralnewyork.wordpress.com/2017/08/07/7-greenwich-village-shops-from-summer-1979/) suggested the tight placement of the enamel lettering over the takeout window. The script and block lettering share a sign board like [the frontage at Faicco’s](https://www.timeout.com/newyork/restaurants/faicco-po). The photographs are references only. The lettering, shop names, drawings and architecture in the game are independent work.

## Light and the neighbouring streets

The block is set at 5:05 p.m. EDT on October 29. The sun is about 8½ degrees above the west-southwest horizon at the start, based on [NOAA’s solar equations](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF) and checked against [October sunsets in New York](https://www.timeanddate.com/sun/usa/new-york?month=10&year=2026). Direct light reaches the high east windows and the lower floors through the gap at Charles. There’s a separate shadow projection for sunlight through the windows. The clock advances during play, while the sky holds the light of the opening minute.

The proportions of sky, distant spires and nearby roofs come from [15 Charles](https://streeteasy.com/building/15-charles-street-new_york/phc), [31 Jane](https://streeteasy.com/building/31-jane-street-new_york/16a) and [45 Christopher](https://streeteasy.com/building/45-christopher-street-new_york/7g). The buildings are geometry. The vertex shader compresses only the depth of remote districts so angular size and walking parallax agree. A [water tower on Fifth Avenue](https://commons.wikimedia.org/wiki/File%3ARooftop_water_tower%2C_160_5th_Ave%2C_Manhattan.jpg) and the [Daylight Studio roof](https://www.daylightstudio.com/rooftop-1) informed the ladder, tank hoops, timbers and trestles.

Across the barricades, look for the raised parlor floors, bracketed entry canopies and basement railings of [Perry Street](https://www.bhsusa.com/blog/post/the-allure-of-the-west-village-and-70-perry-street). The white house beyond the trees is a nod to the [porch and clapboards](https://www.scoutingny.com/will-this-19th-century-west-village-farmhouse-be-torn-down-for-condos/) and [ivy wall of 121 Charles Street](https://www.brickunderground.com/live/history-of-121-charles-street). Distances within these side streets are compressed to frame the sightlines from the corner.

## Back gardens

A [Perry Street courtyard](https://www.arcologica.com/perry-street-townhouse) suggested the stone flags and the darker borders of ferns. The narrow [garden photographed for Andrew Franz](https://www.1stdibs.com/project/village-townhouse/90521/) informed the height of the garden walls, the brick returns and the way a lit window reads across the gap in the evening. The reused timber glazing bars in the market cold frames are a nod to the much larger windows at [95 Charles](https://streeteasy.com/building/95-charles-street-new_york/th1). Behind the café the vine canopy takes its filtered light and proportions from a [West Village renovation](https://www.highlinecg.com/projects/west-village-townhouse/).
