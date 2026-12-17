# Searching for Sal

Open [index.html](index.html) in a recent browser with WebGL 2. The game runs directly from the file, with no server or internet connection.

Find the cabbie in a yellow checked shirt and a flat cap. Click Sal’s portrait to choose a difficulty. A new search picks a hiding spot at random and avoids repeating the last one. All shops and apartments are available on every difficulty.

| Difficulty | Sal’s height | Hiding spots | Player height for tagging |
| --- | --- | --- | --- |
| Easy | 1.73 m | 15 | Any |
| Medium | 31.6 cm | 20 | 34 cm or smaller |
| Hard | 6.4 cm | 50 | 7 cm or smaller |

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / run |
| Click, then move the mouse | Look around. Esc releases the mouse. Drag or use the arrow keys for an alternative. |
| Q / E, wheel or − / + | Shrink / grow. Step clear of low furniture and door frames before growing. |
| F or click | Tag Sal. Aim the center dot at him when the mouse is captured. |
| H | Get a clue. Press again for a route from your location, then again to hide the route. |
| V | Hide or restore the interface |
| R | Return to the start without moving Sal |
| M | Toggle the city soundscape |
| Menu | Pause, toggle street motion, read the controls or start a new search |

On a touchscreen, use landscape orientation. Move with the left pad, swipe to look, use − and + for scale, and tap Sal to tag him.

## Exploring the block

Try Q three times. You can walk at 1.75 m, 34 cm, 7 cm and 8 mm. The world slows down as you get smaller. The timer keeps real time. Audio starts on the first movement or look gesture. Press M to mute it.

A street-level view only tells part of the story. Look for a concert listing at the newsstand, then see where the band ended up. Check who left the postcards upstairs.

<details>
<summary>How to reach the upstairs rooms</summary>

Four entrances face Hudson Street. The other four are through the shops. Some flights turn back at a half landing. Look for apartment doors on the landings, including two facing each other in a small vestibule above the Night Owl. Slide under a closed door at 7 cm or 8 mm and step clear before growing.

</details>

<details>
<summary>Where the brass envelopes lead</summary>

At 8 mm, look behind the oven at Luca’s for a brass envelope under a bent vent cover. Face the opening from the shop and walk beneath the lip. Follow the ramp down. A current helps you along the long stretches of pipe between stops. Each side of the block has its own line. To leave a stop, line up with its striped runner and walk up the ramp.

</details>

The [resident directory](docs/residents.md) links to 36 two-page stories. The [building plans](docs/plans.md) list the entrances and architectural references. Run `node docs/portraits.mjs` for a stand-alone, printable reading edition.

## Building and checking the game

The playable HTML is already built. To edit it, run `npm ci`, change the source, and run `npm run build`. The build bundles Three.js, gzips the JavaScript and embeds the compressed textures. Only `index.html` is needed for distribution.

Run `node build.mjs --test` and open `.local/test.html` with `?check` appended to the file URL. This separate build checks all 85 targets with the real collision geometry, a flood fill at each difficulty, route validation and camera ray casts. It also checks the shop aisles, stair flights, door clearances, the garden bridge, both street closures, pedestrian routes and paths back to the street. There are additional checks for the door lintels, each ramp down into the mail lines and all six connecting runs. The release page excludes these test hooks.

Use `?budget` on the test build to see tracked allocations. The meter counts texture storage, buffers, multisample targets, estimated image backing bytes and the JS heap where available. Chrome reports more precise heap data with `--enable-precise-memory-info`. The 500 MB target applies to these game resources. The browser’s compositor, native media data, shader binaries, temporary allocations and driver overhead can vary independently.

## World and rendering

- The scene uses metres throughout. Movement and hints share the same collision and elevation rules. The route search penalizes segments that need shrinking.
- Buildings, vehicles, furniture, most merchandise, flower geometry, people and small objects are generated in JavaScript. A small set of WebP textures supplies material detail, faces and Sal’s portrait. The original foliage, crowd, market, flower and skyline images are excluded from the build.
- The tree canopies use recursive branches and folded leaves with three levels of detail. Repeated geometry is instanced by room. Small debris and plants are generated in nearby cells from stable seeds as the player shrinks.
- A static sunlight depth map, floor occlusion and a captured environment provide the base lighting. The camera pass adds contact shading and light scattering. Puddles use a reduced-resolution reflected view on every visible street frame. Shopfront reflections use a captured cube map. Indoor lights follow the lamp positions, and exposure adapts when entering or leaving a darker space.
- Sal and seven neighbors have articulated bodies. A café regular types, a man takes a smoke break, a reader turns to the paper and Manny works on a chess problem. Three pedestrians follow repeating itineraries, stopping to browse, hail a cab and stretch. Sal reacts when you approach. Cross-street traffic travels beneath the viaducts. Street motion can be switched off independently of Sal’s gestures. The system reduced-motion preference removes walking bob and reduces falling leaves.

The playable area covers one block, with eight ground-floor shops, 24 residential floors and 27 homes. The north end is closed for water main work. A film crew has the south end. The streets and buildings beyond the barriers are scenery. Collision uses simplified solids. Some decorative props are passable, some reflections and shadows are baked, and the procedural detail has a finite scale.
