# Searching for Sal

Open **index.html** in a recent desktop browser with WebGL 2. The file contains the whole game and works offline. Use Chrome or Edge for the tested desktop control scheme.

Find the New York cabbie wearing a yellow checked shirt and a flat cap. Choose a difficulty under Sal’s portrait. Each new round picks a different hiding spot from the current difficulty’s pool.

| Difficulty | Where to look | Your height for tagging |
| --- | --- | --- |
| Easy | 8 places on the street and in Hudson Market | Any |
| Medium | 8 spots around furniture and street fixtures | 34 cm or smaller |
| Hard | 9 tiny hiding spots around the block | 7 cm |

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / run |
| Click the scene, then move the mouse | Look around. Esc releases the mouse. Drag or use the arrow keys for an alternative. |
| Q / E, mouse wheel or − / + | Shrink / grow. Walk out into the open before trying to grow. |
| F or click | Tag Sal. Aim the center dot at him when the mouse is captured. |
| H | Get a clue. Press again to see a direction and distance. The arrow points toward a waypoint, so steer around obstacles. |
| R | Return to the starting point without moving Sal |
| M | Toggle the synthetic city ambience |
| Menu | Pause, read the controls or start another search |

On a touchscreen, use landscape orientation. Move with the left pad, swipe to look, use − and + for scale, and tap Sal to tag him.

For a quick tour, enter Hudson Market through the gap beside the produce crates. Follow the crumbs to the small opening beneath the deli display. Press Q twice before walking through. Turn around from inside to see the store at mouse scale.

## Building and checking the game

The playable HTML is already built. To edit it, run `npm ci`, change the source and run `npm run build`. The build bundles Three.js, compresses the JavaScript with gzip and embeds the WebP textures.

Run `node build.mjs --test` to generate a separate local test page. Open `.local/test.html` with `?check` appended to its URL. The check flood-fills traversable positions for each player size and tries the real camera and tag ray from reachable positions near each of the 25 targets. The release page excludes the test hooks.

## How it works

- `src/main.js` handles first-person movement, collision, size transitions, hints, tag tests and the HUD. Units are metres.
- `src/block.js`, `src/street.js` and `src/shops.js` generate the block from seeded layouts and parametric meshes. The same 3D world is used at every height.
- `src/render.js` batches repeated shapes with instancing. The shaders use a static sunlight depth map, ground occlusion, procedural grain, warm local lighting and a lower-resolution reflection pass on wet surfaces.
- `src/life.js` animates tree leaves, dust, rising steam and lights. `src/sound.js` synthesizes the soundscape with Web Audio.
- `art/` contains ten compressed images. The skyline, shop stock, foliage, flower buckets, people and base materials use generated artwork. Sal and pedestrians are camera-facing cutouts. Vehicles and people hold their positions.

The playable area covers a single block and the market interior. Other storefronts are façades. Collision uses simplified solids, so small decorative props are passable. Surfaces and ambient effects have finite resolution.
