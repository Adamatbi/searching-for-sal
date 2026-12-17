# Drawing the block

## Sal

I used the built-in imagegen tool with [the original game portrait](../art/sal.webp) to make a front-facing study. The color texture for Sal's head is [art/salFace.webp](../art/salFace.webp). The head, moustache, eyes, curls, cap and their movements are modeled in code. The WebP keeps a 736-pixel square from the full-sized study.

The final prompt follows.

```text
Use case: identity-preserve
Asset type: source for the face albedo of an original, fully modeled 3D game character
Input 1 is the identity reference. Rephotograph the same fictional New York cabdriver Sal as a sharp, level, square, straight-on head study against neutral grey. He looks directly at the camera, chin level, no head tilt, no turn. Recognizable thick salt-and-pepper mustache, big dark expressive brows, friendly brown eyes, wiry greying curls at his temples, tan olive skin, characteristic nose and jaw and a small wry closed-mouth smile. Preserve his middle-aged face exactly. Square portrait cropped just above the hairline and a little below his chin at the shirt collar. Remove the cap for this study so all of the forehead can be seen. Keep both ears in the frame. As close to orthographic as possible, 135 mm lens, even neutral cross-polarized studio light without hard shadows, natural real detail in his skin, stubble and pores. Both eyes completely sharp, no beauty retouching. No accessory, no text, no borders, no other people.
```

## Hudson looking toward Perry

The [DOT survey photograph at Charles](https://www.nyc.gov/html/dot/downloads/pdf/2014-04-hudson-bicycle-path-mn-cb2.pdf#page=4) and [the CB2 description of the project](https://www.nyc.gov/html/mancb2/downloads/pdf/fullboard_2014/04%20April%202014.pdf#page=50) informed the one-way street and the order of the lanes. The real street is 52 feet across. This fictional block compresses it into eight metres with a west-side cycle track, painted buffer, floating parking and room for one line of service vehicles alongside the east parking lane. The film crew and utility works have closed the block to through traffic.

The [partition and fare display](https://www.starcarhire.co.uk/vehicledetail/3262/2011-ford-crown_victoria), [bench and grab straps](https://www.octanefilmcars.com/20102019/2011-ford-crown-victoria-taxi) and [dashboard and seat backs](https://www.studiopicturevehicles.com/inventory/2000-ford-crown-victoria-taxi) of retired New York sedans informed Sal's cab. The medallions, paperwork and readings are fictional.

## Behind the block

The trench behind 44 draws on photographs of [the Tweed Courthouse privy](https://blog.mcny.org/2014/10/21/wheres-the-bathroom-uncovering-the-almshouse-privy-at-tweed-courthouse/) and [a Lower East Side excavation](https://viewing.nyc/centuries-old-artifacts-found-on-lower-east-side-construction-site/). The metal sieve, washed finds, disturbed ash, roots and curved brickwork are modeled separately. The small inkwell takes its profile from [the Stadt Huys collection](https://archaeology.cityofnewyork.us/collection/search/stadt-huys-block-202718-umbrella-ink-bottle/context/stadt-huys-block-554-1080/view_as/grid/page/1).

For the tom at 51, I studied the way the stripes bend below the eyes in [a Toruń shelter portrait](https://www.puszatek.pl/schronisko/143404) and the white bib and socks in [a Cats Protection portrait](https://www.cats.org.uk/westmidlands?cid=274181). A spline controls the body and a second profile shapes his head. Both coats grow short triangular hairs from a painted pattern. Approaching on foot and approaching at mouse height elicit different reactions.

## From West 4th Street to the counter

The listening station, priced sleeves and digging tables in Side B draw on the views of A1, Generation, Ergot and VP in [New York's independent record shops](https://www.huckmag.com/article/new-york-city-best-independent-record-stores-vinyl-nyc-book-interview). Tiny Town's high displays, changing shelf widths and crowded glass-fronted boxes borrow from [Kidding Around](https://familydestinationsguide.com/whimsical-new-york-toy/). The old tenement in the window is a plaything and a way of looking at the building from outside.

Hudson Market's fluorescent rows and overhead hanging stock are based on [David Katzenstein's bodega photographs](https://www.cbsnews.com/pictures/bodegas-of-new-york-city-photographer-david-katzenstein/) and [Eater's profiles of deli counters](https://ny.eater.com/2023/8/29/23849366/bodega-food-tiktok-forsyth-fire-escape-ocky-way-datz). The scraps of cardboard by the window are the ginger cat's bed, after [Bodega Cats of New York](https://grime-square.com/2026/12/15/bodega-cats-of-new-york-book-photos-interview/).

The low glass case, dark blistering of the crust and gold menu lettering at Luca's draw on the [West Village pizza counters at L'Industrie and Mama's Too](https://ny.eater.com/2024/3/21/24091236/lindustrie-mamas-too-opening-west-village-best-pizza). Village Coffee has little round tables with looped chair backs and a plate of cannoli after Sonal Shah's [Caffè Reggio photographs](https://www.theinfatuation.com/new-york/reviews/caffe-reggio). The paper notices and hand-lettered cards use [New York coffee shop signs](https://home.lamarzoccousa.com/the-history-of-espresso-new-york-walking-tour/) as a reference.

The sixteen photographs of the fictional neighbours, including Mara and Luca's opening, use [one WebP contact sheet](../art/neighbours.webp). These were made with the built-in imagegen tool and compressed to 840 pixels square. The shader crops and warms each print. The final prompt follows.

```text
Use case: photorealistic
Asset type: a texture atlas of 16 independent vintage black-and-white photographs for picture frames within a 3D game
Square canvas. Divide the image into an EXACT edge-to-edge 4 by 4 grid of sixteen perfectly square black and white snapshots of equal size with no gutter or border whatsoever. Every panel a different realistic candid silver gelatin photograph, New York City 1950s–1980s. High contrast, beautiful authentic monochrome analog street photography by an accomplished observer. Close, intimate human portraits and environments; natural bodies, documentary immediacy. The people are fictional, all adults. No numbers, no collage overlaps, no captions or labels. Lay out as follows from left to right.
Top row, four square photographs:
1. Italian American pizza man and his wife in white aprons proudly posing at the 1967 grand opening of their narrow little Village pizza shop with a large striped awning reading “LUCA’S” directly over them.
2. Dramatic profile of a handsome young Black saxophonist on a dark smoky club stage in 1962, playing tenor sax.
3. Closeup of the dance of a woman's hands on a jazz piano, cuff bracelets, side light.
4. Expressive middle aged female jazz singer in a dark sequined dress at a chrome ribbon microphone.
Second row:
5. New York street in snow with a 1950s car, elevated subway tracks over the road.
6. Magnificent view of the Brooklyn Bridge from the bridge walkway looking upward, cables and gothic piers.
7. Joyful Italian American family of 4 adult siblings from the 1970s eating a big pizza together.
8. Two older Italian American men playing chess outdoors in Washington Square.
Third row:
9. Glamorous 1960s New York newlywed couple showered with rice, veil and bow tie.
10. A smiling Black grandmother in glasses with her adult granddaughter, embracing cheek to cheek at a family picnic.
11. Two young men racing bikes in Central Park in the 1980s.
12. A brindle dog standing up in the window of a station wagon.
Bottom row:
13. Two elderly Chinese American sisters laughing at the beach in the 1970s.
14. Grand Central Terminal busy with commuters and sunbeams.
15. Artistic back view of an anonymous young adult couple by the Hudson River railing, quietly holding hands, sunset.
16. Close view of a man in a cap holding an enormous striped bass he has caught at Pier 46, proud expression.
Important: exactly sixteen same size squares, four per row, perfect grid, no borders, absolutely no color. Fill to the edges.
```

The hanging photographs and close sight lines at the Night Owl are based on [Kayo Miura's evening at Smalls](https://note.com/kayomiura/n/nf75606bad480?hl=en). Its bar has a real reflected view of the room, the first use of the same camera that serves small household mirrors. The upright has a separate action for each note. The band track is an original sixteen-bar sequence, *Two seats at the back*.

The stacks, changing face-out displays and green lamps in Lenox draw on [James H. Duncan's photographs of Three Lives & Company](https://jameshduncan.squarespace.com/the-bookshop-hunter/2019/1/31/a-review-of-three-lives-amp-company). The bookseller keeps the curious things that arrive between pages. Some of the books in the first rows are real titles. The little press toward the front publishes work from the block.

## A few flights up

I studied the [West Village apartment with a compact plan](https://www.architecturaldigest.com/story/inside-a-west-village-apartment-that-maximizes-every-square-inch) for the brass washstand, dark toilet seat, blue-green tiles, medicine cabinet and blue kitchen. The bookshelves, chrome legs, black and white floors and flush pipe come from [a prewar New York apartment](https://www.architecturaldigest.com/story/this-prewar-apartment-channels-old-school-new-york). The green and mustard window seat, cream trim, fireplace mirror and tester bed draw on [Sam Masters’ West Village rooms](https://www.architecturaldigest.com/story/designer-sam-masters-west-village-apartment).

Artie’s machine draws on [the Royal KMM photographed by S16 Home](https://s16home.com/products/royal-kmm-standard-manual-typewriter-c-1948). The carriage, paper bail, rollers, keys, type bars and ribbon are separate pieces, so a tiny reader can approach from either side. The typed text is original. The date and denomination of the bridge stamp in the market come from [the National Postal Museum’s centennial issue](https://postalmuseum.si.edu/object/npm_1999.2004.295). The miniature bridge drawing is original.

## Under Hudson

Hudson–Perry is an invented station. I studied [Kevin Walsh’s photographs of the shuttered 18th Street stop](https://forgotten-ny.com/1999/01/dead-at-18-a-look-at-the-old-irt-18th-street-station-more-than-50-years-after-its-passing/) for the proportions of the mosaic panels, the tile courses and the contrast between the surviving finishes and the damp concrete. The room layout, notices, signal recess and passengers belong to the story. The express passes on the same clock as the news, shop watches and sounds. The air from the train catches the paper and the candles first.

The reference photographs stay outside the game. The generated portrait and contact sheet linked above are the two new still-image assets. Text, clocks, posters, lettering, film borders, floor patterns and wear are drawn in code.
