# 022 · 45 in miniature: the model's rooms at 7 cm and 8 mm

**Class:** P1 polish plus one expansion. No P0 here: the model is almost free of walk-throughs (§6).
**Where:** the dollhouse in the middle of Tiny Town (`number45.js`).
- **Centre:** (21.213, 10.525). The open front faces the street at x ≈ 20.89.
- **Floors:** storeys at y 0.0035, 0.2115, 0.4195 and 0.6275, so rooms run z 9.78–10.92 and the stairs z 10.92–11.35.
- **The small model of 45:** on the top storey at (21.453, 10.626).
**Shots:**
- mine, in `tools/claude/shots/r0400-model45/`: m01 at 34 cm, m02–m06 at 7 cm on each storey, m07–m09 at 8 mm;
- Codex's `.local/v5`: dolls1–5, playbox and store8.

## Keep

The idea is the best one in the block: 45 built in miniature by the people who live in it.
- The front reads beautifully at 34 cm: the sign, the striped awning and the flags (m01).
- Each floor is its tenant's own copy: Frances's 1:20 pond boat, LOU / ROBIN, Byrne's block and tackle, and the flying-geese cloth on the top floor. Flying Geese is a real patchwork block, which suits Mrs Park.
- All four storeys are walkable at 7 cm and 8 mm. The store floor has no walk-through surfaces at either size.

## 1. The model's store is empty at 7 cm

**What I saw:** at 7 cm the store is teal walls, glowing windows and a red bench (m03, dolls2). Around it stands the richest room on the block (playbox, store8): TINY TOWN • TOYS, the Ferris wheel, the nesting dolls, the till reading 15.25, the HUDSON blocks and the boxed games.

**Ask:** give the store 1:20 copies of four or five of those pieces, each where it really stands.
- The real wheel is about 1.5 m tall, so its copy is about 7.5 cm: the 7 cm visitor's own height. Standing beside a Ferris wheel your own size is the moment this model exists for. Let it turn as the real one does.
- A till 1.5 cm wide still reading 15.25.

## 2. Put the recursion where the logic puts it

**What I saw:** the 16 cm model of 45 stands on the model's top floor (m06, dolls5). In the real 45, the dollhouse stands in the toy shop on the ground floor.

**Ask:** a copy that follows the rule ("every floor is a copy of the real one") puts the next, smaller dollhouse in the model's store, in the same spot. That is the Droste effect, named after the 1904 Droste cocoa tin whose nurse carries a tray with the same tin on it.
- **Option A:** move it to the store.
- **Option B:** if the top-floor model is a tenant's project, show that project in the real top floor too: Mrs Park's room, `h31` at (16.624, 14.284). For example, the old model she measures the next curtains on.

## 3. At 8 mm the small house should be a house

**What I saw:** at 8 mm the small model's windows are flat glowing cards two body-heights tall (m08, m09). At 1:97 a person would be 1.8 cm tall, so this model is the nearest thing the 8 mm visitor has to a 45 of their own.

**Ask:**
- Give it glazing bars and the red-and-white awning.
- Give it a door about 2.2 cm tall that you can walk through, into one lit room.
- Through that room's window, show an even smaller block with a single lit pane. Make it unreachable: the regress ends in a point of light.

## 4. Wire it the way dollhouses are wired

**What I saw:** each storey is lit only by its window cards, so at 7 cm the rooms are flat (m04–m06).

**Ask:** real dollhouses use 12 V grain-of-wheat bulbs, about 3 mm long. They are fed by copper tape wire run along the walls, with a brass brad tapping each lamp.
- **7 cm:** one practical light per storey gives each room a warm pool and real shadows, and the windows then glow from inside.
- **8 mm:** the copper tapes and brads along the skirting are a find.
- **Who wired it:** lead the feed down to Lou's maintenance panel by the train layout (`toyroom.js:505`). The same hands wired the train and the house.

## 5. The stairs at 8 mm

Each riser is 13 mm, 1.6 times the 8 mm visitor's height. The terrain snaps the visitor up one riser at a time (`number45.js:16–30`), so the climb is a series of hops. That is fine as magic. Something real would be better, though, such as Mrs Park's tape measure lying along one flight as a ramp, numbered in inches. A real cloth tape is 16 mm (5/8 in) wide: a wide road for an 8 mm visitor.

## 6. Minor walk-throughs

`area-ghosts.mjs` over x 20.86–21.56 and z 9.76–11.36, with --step 0.04, gives:

| Storey | Size | Result |
|---|---|---|
| Store, y 0.01 | 7 cm and 8 mm | 0 and 0 |
| 2nd, y 0.22 | 7 cm | Two cylinders 617:75/76 (#a77f66) at (21.147, 0.236, 9.953) and (21.15, 0.236, 10.444) |
| 2nd, y 0.22 | 8 mm | The teal rug 622:294 (#9bb6b2), 2.5 mm thick; the visitor stands sunk into it (779 rays). Make it a step up (`profiledSurface`). |
| 3rd, y 0.43 | 8 mm | The bunk bed's six legs 617:79–84 (#fff7e3, #f2d8ab) around x 21.30–21.48, z 9.84–10.17 |
| 4th, y 0.64 | 8 mm | One stray ray |

## Acceptance

- At 7 cm, the model's store holds 1:20 copies of the real store's signature pieces, the wheel at the visitor's height among them.
- The recursion sits where the copy rule says it should.
- At 8 mm, the small house has a door you can walk through and one lit room.
- `area-ghosts.mjs` reports 0 at every storey at both sizes.
