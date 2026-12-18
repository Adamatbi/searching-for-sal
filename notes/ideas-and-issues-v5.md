## things I love

- owls eyes blinking above the night owl on the sign
- the exit/entrace sound being made when you leave some of the stores, like a real store
- the procedural detail in concrete when getting close, along with the dust/dirt particles and little pieces of hair strewn about at the smallest scale (it would be nice if this was everywhere)
- the bokeh effect
- the fact that when you shrunk to the smallest size of the carpet the threads become visible and come out

## now broken

- [x] not possible to check out roof because game freezes while moving up the stairs

## issues

- [x] if you end up in the subway you're stuck, or at least it's not evident to me how you get out. I kept trying to climb the ladder to no avail. either make the ladders operable or put a tiny elevator, maybe like a bucket that you can get into beside it. if the ladder is not made operable due to jankiness it should definitely be removed.
- [ ] fire sound is harshly crackly. should be softer
- [ ] especially at a small scale when moving slightly textures often glitch
- [x] text associated with various signs is so low resolution as to be unreadable, see: [](./image/low-res-text.jpeg)
    - [x] additionally, when the signs were readable before, the text was way too big. signs like menus displaying text should be realistic
- [ ] lighting is still bad. probably a raycasting engine is out of scope, but illumination feels flat and unnatural inside
- [x] music is proximity based but doesn't respect walls. getting close to the wall in clock shop should at best allow distance muffled jazz music through
- [ ] peepholes in doors should be eye level and should be possible to look through them into distorted view of hallway
- [ ] when entering apartment, there are two hallways to go down, and one of them almost always has a dead end, or (sometimes) something shoved in (like a coat check or a heat) to justify the hallways existence. I have never encountered an apartment hallway designed this way. Why not add the cargo elevator there? would require some architectural reshuffling.
- [x] this sink would just pour water out onto the floor: [](./image/flat-sink.jpeg)
- [ ] text should never be lines: Any time there's text (eg: on a newspaper), it should never be some lines meant as a placeholder for text, it should be readable on closer inspection and actually tell something interesting or relevant. Not necessarily to Sal, which is where most of the text seems to gravitate towards, but possibly stuff completely unrelated to him that helps with world building.
- [ ] getting close to the leaves on the ground reveals they are just flat textures. They should be raised, and maybe even tiny tartigrades could be seen moving around underneat the leaves: [](./image/flat-leaves.jpeg)
- [ ] the dust on the ground persists, floating over open letter boxes to underground tunnel system in the stores
- [ ] there is a general lack of implied narrative
- [ ] the lighting is the most important thing for realism I feel, and right now its still just so flat. there needs to be far more contrast, shadows cast. this is one of the most important things for 
- [ ] things don't need to be explicitly named all the time. For instance. Is it necessary to specify this coat check is one with a sign saying coat check? Sometimes this happens in the real world, but the vast majority of the time, function is implied by form and cultural consensus. You don't need to write "coat check" for it to be recognized as a coat check, you just make something recognizable as a coat check. You *might* have a *sign* pointing to a coat check around a corner, but then it would be telling you *where* it is, not declaring it's purpose. A hyperbolic example of this would be like if you entered someones house and they had a sign saying "couch" above their couch. That would be funny, but I'd be suspicious if they were actually human.  "BACK YARD" is a particularly funny example of this. labeling pears makes sense, because the price is specified, but labeling pumpkins doesn't. It's obvious they're pumpkins. In the former case the label servers the purpose of connecting the self evident information to a price. In the latter case with pumpkins, no new information is revealed by the label, so a human wouldn't do it. Anyways, hopefully the point is conveyed.
- [ ] the ants that can be found in the dirt are just bobbing in circles without even turning. this is not how ants move - they walk forward. they should walk forward and turn down into their little ant hole. there can be an endless stream of them coming maybe from above the tree from a point where their spawning into existence is not visible
- [x] did the mouse hole disappear? I thought the rats of nihm reference was great. If not, then all good, I just haven't found it. If so, it would be added back somewhere, like in a wall behind a shelf.
- [ ] it should be possible to zoom in by double pressing left mouse or two finger trackpad click, then easy to make out text left on notes scattered around
- [ ] notes should not have printed, but handwritten text
- [x] there's a horizontal opening in the wall of the staircase spanning the width of the staircase that makes the outside visible. this would be structurally unsound to say the least! [](./image/crack-in-staircase-wall.jpeg)
- [ ] the staircases are really thin narrow. should be wider

### [ ] from the roof it's possible to see a grey void drop out, and additionally all the adjacent blocks are way simpler

(from before the rooftop became inaccessible) there should be no reachable state/perspective from which the illusion of this being just one block in the city is of equal detail is broken: [](./image/roof-grey-void.jpeg)

besides the grey void being visible, it's clear how quickly detail drops out when you're looking out at the city. this should not be the case. there should be sufficient detail of the area surrounding the block such that when viewed from any reachable state or location you feel like the rest of the city must be just as detailed as the actively simulated block


### [ ] most environments are boring

Every frame should be a painting, beautiful. One way to achieve this would be to take a ton of random screenshots at different scales and facing different directions within the playable area, then, have an agent generate a description of what the shot is of, then have an image generation model generate an aesthetically pleasing version of that (even if it is of a wall, then there can be an image of an intricate texture on a wall), then have another independent agent rate both images out of 100 for beauty and visual attractiveness (realism is a component, but valid artistic choices may diverge from realism). Keep iterating on these random shots until the independent agents assessment of the random screenshots approaches the generated image.

As illustrative examples, here is a screenshot of the toy shop: [](./image/toy-shop.jpeg)

And here is a picture of a real brooklyn toy shop: [](./image/real-toy-shop.jpeg)

The actual toy store has an actual wooden robot, chess sets, board games, puzzle books, spinning tops, lamps, gadgets and gizmos galore. The train at the front just goes on a circular track around some houses. Boring. What if the train track went all the way around the toy store, and was actively moving around the store and stopping for a few moments on the ground. There's an absolutely great easter egg. If you can board it on the ground while you're small, you get carried around the shop! Be creative, and once you are, apply that creativity everywhere. Every environment should have this level of creative detail.

Continuing on that theme, here's one of backyard patios: [](./image/backyard-patio.jpeg)

Concrete and some folded chairs, and a few plants and string lights. Here's what happens when you search 'cozy backyard patio' on google images: [](./image/real-patio-1.jpeg), [](./image/real-patio-2.jpeg)

Why not add a ton of potted plants? Why not add a ton of little sculptures? A table with a draft of someones eulogy on it? Maybe chairs around it, and a bench, with one chair pushed to the side as though someone just stood up and is coming back to finish. Maybe a glass of wine too, and some lit candles? Maybe there's a path you can walk along with a hidden miniature bamboo forest in the back. Maybe a gnome whose eyes follow you as you walk? A wall covered in vines? The possibilities are endless!

Instead there's one potted plant, some folded up chairs, a brick wall, and some string lights. If I found myself in this backyard patio, I wouldn't want to explore it, I'd take one look at it and leave. The complete and total lack of creative vision here is frustrating. Can you not look at a scene and think: "what's boring about this, what could improve, what worlds could be hidden here on a smaller scale, what things could I add that evokes a sense of the magic of childhood, and what would make me personally want to explore it"?

Again, every environment should have this level of world building, detail, and beautiful environmental/interior/architectural/narrative design at every scale.

## regressions

- [x] The light is not as nice. Used to be beautiful golden hour and now feels overcast

## ideas/requests

- [ ] now that building the scene takes longer, there should be a loading bar on the build screen when first opening the document
- [ ] there should be a usable cargo elevator to get to each floor in each building - [ ] cargo elevator aesthetics is much cooler than normal elevator aesthetics
- [ ] there need to be way more easter eggs. not encountering them enough
- [ ] an achievement system might be a good thing to do to. probably would have to be session based to avoid storing stuff in local storage, unless we can request local browser storage permissions. examples could include but not limited to:
	- [ ] getting into an apartment by going under the door
	- [ ] finding a secret location
	- [ ] going on the toy train
	- [ ] walking over the street on a tight rope laid between the two sides (achievement could be named after tightrope walker who walked between the twin towers)
- [ ] a day/night cycle with appropriate environmental differences (eg: city lights at night) would be nice too
- [ ] all the art everywhere is insanely generic. why not keep some of them (eg: green coat, with a picture of a green coat with the title green coat I liked because it was so stupid, like shitpost tier cynical mockery of art), but mix this with art that is programmatically generated using neat algorithms and math, and art that is programmatically generated by fitting a program to images that are the outputs of AI art queries from image generation services (to avoid actually storing full iamge data as assets and keep bundle size small), mixed with pixel art, mixed with classic wall posters (like view of famoaus cities, or planets, or movies, even if made up for copyright purposes). almost none of the art speaks to the personality of the person whose wall it is on. NOTE: this is an older point but mostly still stands. now I notice that some of the art is replaced with pictures on the walls. nice, but these look like stock photos now
- [ ] stairs should be proper stairs instead of inclines
- [ ] the entire environment still feels really half life 2-esque
- [ ] stairs should be proper stairs instead of inclines
- [x] should be debug mode or debug version that allows capturing coordinates, screenshots, quickly saving the bug report to a specified directory, more of a meta issue. ideally I could be submitting tickets as agents are working so they could be addressed live
- [ ] have subagents go through the entire environment exploring everything, and take screenshots from random places at random scales, show them my criticisms, and ask them to be just as harsh critics as I have been
- [ ] a psychic's booth: a small extra building nook at the end of the street, off one side, reached from the hallway of the apartments but just off to the side of it, towards the inaccessible street. Inside, a fully dressed psychic's room full of knickknacks, trinkets and all kinds of mystic and magical things. Prominently displayed in the middle of the room is a magic orb about the size of a person's head. Look into it and you see the street from a point hovering in the air over the middle of the street, looking down. As you walk around the orb and look down into it, the view shifts with you, as if the orb is a three-dimensional window hanging invisibly in the middle of the street.
- [ ] you should be able to go out onto the fire escapes, and there should be interesting things out there to find
- [ ] remove the bottle cap game from the sidewalk: the chalk skully board (white squares numbered 1 to 13, with 13 in the middle joined to 9, 10, 11 and 12 by lines, and a start line under 1, 5 and 3). Not the Snail 500 outside 46, which stays.
