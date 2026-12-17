# Searching for Sal

Open [index.html](index.html) in a recent browser with WebGL 2. The game runs directly from the file, with no server or internet connection.

Find the cabbie in a yellow checked shirt and a flat cap. Click Sal’s portrait to choose a difficulty. A new search picks a hiding spot at random and avoids repeating the last one. All shops and apartments are available on every difficulty.

| Difficulty | Sal’s height | Hiding spots | Player height for tagging |
| --- | --- | --- | --- |
| Easy | 1.73 m | 17 | Any |
| Medium | 31.6 cm | 22 | 34 cm or smaller |
| Hard | 6.4 cm | 53 | 7 cm or smaller |

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / run |
| Click, then move the mouse | Look around. Esc opens the menu and releases the mouse. Drag or use the arrow keys for an alternative. |
| Q / E, wheel or − / + | Shrink / grow. Step clear of low furniture and door frames before growing. |
| F at a handhold | Climb a ladder, pull up to a worktop or follow a cable. Press again during the climb to reverse. |
| F or click | Tag Sal. Aim the center dot at him when the mouse is captured. |
| H | Ask a neighbor, then reveal the place, then show directions. Press again to hide the route. |
| V | Hide or restore the interface |
| R | Return to the start without moving Sal |
| M | Toggle the city soundscape |
| Menu | Pause, toggle street motion, read the controls or start a new search |

On a touchscreen, use landscape orientation. Move with the left pad, swipe to look, use − and + for scale, and tap Sal to tag him.

## Filing notes while you play

```
node tools/reports.mjs
```

Play at the address it prints, [127.0.0.1:4747](http://127.0.0.1:4747/). A line at the top shows where you stand, which way you face, the frame rate and when the file was built. Press B to file a note about the view in front of you. Type what is wrong or what would make it better, press Tab to change the kind (broken, issue, regression, idea, love) and Enter to save. Shift+B saves the view with no words. Esc cancels.

Each note lands in `notes/reports/` as a page and a picture. The page records your words, where you stood, what the centre dot was on, the round, the settings, any faults from the console and a line that retakes the same view. Pass `--dir` to choose another folder. The catcher serves `index.html` afresh on every load and the top line says when a newer build is ready.

Without the catcher, add `?debug` to the address of `index.html`. B works the same way and the two files download.

## Exploring the block

Try Q three times. You can walk at 1.75 m, 34 cm, 7 cm and 8 mm. The world slows down as you get smaller. The timer keeps real time. Audio starts on the first movement or look gesture. Press M to mute it. The [recording credits and edit list](docs/field-recordings.md) cover the CC0 New York soundwalk, subway, café and other location sounds.

At the top of the stairs, step out onto the roof. You can cross to the other buildings on your side of the street. Look for the view from the tanks at 44, 47 and 51. Each building also has a yard beyond the back stairs. Some service doors are shut and leave a small gap.

For a first walk, look for a concert listing at the newsstand, then see where the band ended up. Bring the volume up near a clock. Try the piano or the meter when the action prompt appears. You can follow the lives of the neighbors without starting a new search. Their letters, belongings and appointments stay where they were when Sal moves.

<details>
<summary>How to reach the upstairs rooms</summary>

Four entrances face Hudson Street. The other four are through the shops. Some flights turn back at a half landing. Look for apartment doors on the landings, including two facing each other in a small vestibule above the Night Owl. Slide under a closed door at 7 cm or 8 mm and step clear before growing.

</details>

<details>
<summary>Where the brass envelopes lead</summary>

At 8 mm, look behind the oven at Luca’s for a brass envelope under a bent vent cover. Face the opening from the shop and walk beneath the lip. Follow the ramp down. A current helps you along the long stretches of pipe between stops. Each side has four stops. The junction between the middle shops takes you across the street. Look for a different sound as a capsule passes overhead. To leave a stop, line up with its striped runner and walk up the ramp.

</details>

<details>
<summary>Three places to change scale</summary>

* Go through the striped awning in Tiny Town at 7 cm. The floor model has four stories. The ground-floor toy shop in the model contains a smaller copy with a door that opens at 8 mm.
* By the bakery window, find a missing square of violet pavement glass. Descend at 7 cm or 8 mm. The flour bin gives you a way onto the long handle of the peel.
* Walk over one of the numbered street grates at 7 cm. Follow the prompt down and grow on the platform. The express comes once a minute on the world clock. If you stay small, look for a drain marked SIG 12 and a cable. The same key takes you back up. The post line has a hatch to the station too.

</details>

The [art studies](docs/studies.md) describe the photographs used for reference and the two original generated textures. The [resident directory](docs/residents.md) links to 36 two-page stories. The [building plans](docs/plans.md) list the entrances and architectural references. Run `node docs/portraits.mjs` for a stand-alone, printable reading edition.

## Building and checking the game

The playable HTML is already built. To edit it, run `npm ci`, change the source, and run `npm run build`. The build bundles Three.js, gzips the JavaScript and embeds the compressed textures and sound files. Only `index.html` is needed for distribution.

Run `node build.mjs --test` and open `.local/test.html` with `?check` appended to the file URL. This separate build checks all 92 targets with the real collision geometry, a flood fill at each difficulty, route validation and camera ray casts. It also checks the shop aisles, stair flights, door clearances, the garden bridge, both street closures, pedestrian routes and paths back to the street. There are additional checks for the door lintels, each ramp down into the mail lines and all six connecting runs. The check also walks the toy stairs, enters the smaller shop, goes up the bakery peel, and exercises the station grates, shrine, post interchange and rail ledge in both directions. The release page excludes these test hooks.

Use `?budget` on the test build to see tracked allocations. The meter counts texture storage, buffers, multisample targets, estimated image backing bytes, decoded sample data after audio starts and the JS heap where available. Chrome reports more precise heap data with `--enable-precise-memory-info`. The 500 MB target applies to these game resources. Startup and travel can raise the total temporarily, especially before the JavaScript runtime collects garbage. The browser’s compositor, native media data, shader binaries, temporary allocations and driver overhead can vary independently.

## World and rendering

- The scene uses metres throughout. Movement and hints share the same collision and elevation rules. The route search penalizes segments that need shrinking.
- Buildings, vehicles, furniture, most merchandise, flower geometry, people and small objects are generated in JavaScript. A small set of WebP textures supplies material detail, faces and Sal’s portrait. The original foliage, crowd, market, flower and skyline images are excluded from the build.
- The tree canopies use recursive branches and folded leaves with three levels of detail. Repeated geometry is instanced by room. Small debris and plants are generated in nearby cells from stable seeds as the player shrinks.
- A static sunlight depth map, floor occlusion and a captured environment provide the base lighting. The camera pass adds contact shading and light scattering. Puddles use a reduced-resolution reflected view. Moving the camera updates every visible plane. At rest, exterior reflections take turns updating. Planar cameras reflect the current street and room in the shopfronts and upstairs windows. Two sheared shadow projections capture daylight through the actual window openings. Indoor lights follow the lamp positions, and exposure adapts when entering or leaving a darker space.
- A distance pass shortens the instance buffers for small details in the reflection views. The renderer keeps small copies of printed materials in distant rooms and repaints the full textures as you approach. Textures, lighting and reflections can be rebuilt after WebGL context loss.
- Sal and seven neighbors have articulated bodies. A café regular types, a man takes a smoke break, a reader turns to the paper and Manny works on a chess problem. Three pedestrians follow repeating itineraries, stopping to browse, hail a cab and stretch. Sal reacts when you approach. Cross-street traffic travels beneath the viaducts. Street motion can be switched off independently of Sal’s gestures. The system reduced-motion preference removes walking bob and reduces falling leaves. The closed platform has its own cast of passengers, moving light and air pressure effects on a common timetable.

The playable area covers one block, with eight ground-floor shops, 24 residential floors and 27 homes. The north end is closed for water main work. A film crew has the south end. The streets and buildings beyond the barriers are scenery. Collision uses simplified solids. Some decorative props are passable, some reflections and shadows are baked, and the procedural detail has a finite scale.
