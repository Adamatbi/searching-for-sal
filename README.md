# Searching for Sal

Open [index.html](index.html) in a recent browser with WebGL 2. The game runs directly from the file, with no server or internet connection.

Find the cabbie in a yellow checked shirt and a flat cap. Click Sal’s portrait to choose a difficulty. A new search picks a hiding spot at random and avoids repeating the last one. All shops and apartments are available on every difficulty.

| Difficulty | Sal’s height | Hiding spots | Player height for tagging |
| --- | --- | --- | --- |
| Easy | 1.73 m | 15 | Any |
| Medium | 31.6 cm | 20 | 34 cm or smaller |
| Hard | 6.4 cm | 50 | 7 cm |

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

A street-level view only tells part of the story. Look for a concert listing at the newsstand, then see where the band ended up. Check who left the postcards upstairs.

<details>
<summary>How to reach the upstairs rooms</summary>

Go through a shop and take the rear passage. Round the end of the wall in the hall. The stairs can start at either end, depending on the building. Each flight leads to a landing. Cross the landing for the next flight or visit the residents on that floor. Closed doors have just enough clearance at 7 cm. Walk all the way through before growing.

</details>

The [resident notes](docs/residents.md) include spoilers, design sketches in words, and the New York floor plans that informed the layouts.

## Building and checking the game

The playable HTML is already built. To edit it, run `npm ci`, change the source, and run `npm run build`. The build bundles Three.js, gzips the JavaScript and embeds the compressed textures. Only `index.html` is needed for distribution.

Run `node build.mjs --test` and open `.local/test.html` with `?check` appended to the file URL. This separate build checks all 85 targets with the real collision geometry, a flood fill at each player height, route validation and camera ray casts. It also checks the shop aisles, stair flights, door clearances, the garden bridge, both street closures, pedestrian routes and paths back to the street. The release page excludes these test hooks.

## World and rendering

- The scene uses metres throughout. Movement and hints share the same collision and elevation rules. The route search penalizes segments that need shrinking.
- Buildings, vehicles, furniture, most merchandise, flower geometry, people and small objects are generated in JavaScript. A small set of WebP textures supplies material detail, faces and Sal’s portrait. The original foliage, crowd, market, flower and skyline images are excluded from the build.
- The tree canopies use recursive branches and folded leaves with three levels of detail. Repeated geometry is instanced by room. Small debris and plants are generated in nearby cells from stable seeds as the player shrinks.
- A static sunlight depth map, floor occlusion and a captured environment provide the base lighting. The camera pass adds contact shading and light scattering. Puddles use a reduced-resolution reflected view.
- Sal and six neighbors have articulated bodies. A café regular types, a man checks his phone between sips of coffee, and a reader turns to the paper. Three pedestrians walk sidewalk loops. Sal reacts when you approach. Cross-street traffic travels beneath the viaducts. Street motion can be switched off independently of Sal’s gestures. The system reduced-motion preference removes walking bob and reduces falling leaves.

The playable area covers one block, with eight ground-floor shops, 24 residential floors and 27 homes. The north end is closed for water main work. A film crew has the south end. The streets and buildings beyond the barriers are scenery. Collision uses simplified solids. Some decorative props are passable, some reflections and shadows are baked, and the procedural detail has a finite scale.
