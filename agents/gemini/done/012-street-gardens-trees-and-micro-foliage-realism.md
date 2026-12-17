# 012 · Grounded Tree Pits, Micro-Botany Realism & Imperfect Puddle Reflections

**Priority:** P1 (Outdoor Realism & Micro-Scale Fidelity — Direct from Pass 1 & `notes/ideas-and-issues-v4.md`)
**Observed on:** `.local/test.html` (22:33 build) — `01-street-hud`, `20-micro-cab-under`, `21-micro-tree-garden`, `.local/v5/parkedCross.png`

---

## Pass-1 Visual Findings

1. **Tree Pits Read Like Rectangular Chocolate Brownies (`21-micro-tree-garden`, `0.67, 0.06, 0.1`, `7 cm`):**
   - Right now each sidewalk tree bed is a sharp-edged flat dark-brown rectangular prism (`box`) resting awkwardly on top of the flat concrete slab, with zero stone curbing, zero soil scatter onto the sidewalk, and flat uniform circular "hockey puck" stepping stones!
   - The grass clumps are sparse, stiff straight green wedges sticking out of flat dirt, and fallen autumn leaves resting on the concrete (`21-micro-tree-garden` foreground, `20-micro-cab-under` bottom-right) are huge flat pixelated decals glued flush to the ground.
2. **Puddle Reflections Are Too Clean / Mirror-Like (`ideas-and-issues-v4.md`):**
   - *"the reflections in the ground are too perfect"*
   - In `01-street-hud` and `parkedCross.png`, wet asphalt/concrete puddles act like crisp, nearly glass-smooth mirrors with uniform soft noise, lacking the messy organic materiality of real wet Manhattan pavement.

---

## Concrete Upgrades

### 1. Authentic NYC Granite Tree-Pit Curbs & Organic Micro-Botany (`src/street-gardens.js`, `src/street-trees.js`)
- **Belgian-Block Granite Curbing:** Ring every tree pit with slightly uneven, beveled **weathered grey granite cobblestones** (`0.12 m` high, with dark recessed mortar joints, subtle moss tucking into shady north-facing cracks, and a small deliberate corner step/opening or low iron guard gap so `7 cm` / `8 mm` explorers walk naturally into the tree garden!).
- **Natural Uneven Mulched Soil:** Replace the flat box top with a gently mounded soil surface around the tree's flared root buttresses, topped with scattered dark bark-mulch chips, fine gravel, acorn caps, fallen twigs, and a light spill of damp dark grit dusting the adjacent sidewalk concrete.
- **Organic Stepping Stones & Micro-Gardens:** Replace flat uniform discs with irregular chamfered river pebbles / split slate shards slightly sunken into the soil, surrounded by **dense, varied micro-flora**: lush emerald cushion moss pads on roots, multi-bladed arching sedge & clover clusters, tiny white/yellow street-side asters & dandelions, and shelf mushrooms tucked in shaded root hollows!
- **3D Curled Fallen Autumn Leaves:** Replace flat pixelated ground-leaf decals with lightweight instanced **3D subtly cupped/curled maple & ginkgo leaf meshes** (edges lifted 3–10 mm off the pavement so golden-hour light catches their translucent amber rims and casts real micro-contact shadows underneath!).

### 2. Physically Grounded, Imperfect NYC Puddle Reflections (`src/render.js`, `src/mirrors.js`)
Make wet street/sidewalk puddles look genuinely cinematic and RDR2-grade instead of chrome sheets:
- **Damp-Edge Transition Halos:** Real concrete and asphalt darken into a **matte damp ring** (`2–8 cm` wide around every puddle) where water has soaked into the pores WITHOUT reflecting yet! Only the deepest inner basin of each puddle becomes reflective.
- **Micro-Normal & Roughness Breakup:** Perturb the puddle reflection UV with **high-frequency asphalt aggregate bumps** poking faintly through shallow water + gentle slow concentric wind ripples (plus expanding vibration rings near the street grates when the Ghost Subway passes beneath at `t = 45–60 s`, Ticket `004`!).
- **Curbside Oil-Sheen & Silt:** Along the asphalt gutter beside parked cars (`x ≈ 1.8–2.6` and `8.8–9.5`), add a subtle thin-film **iridescent oil-sheen shimmer** (faint cyan/magenta/gold grazing Fresnel tint) and scattered wet autumn leaves clinging flat inside the puddle margins that occlude the reflection right where they float!
- **Fresnel Realism:** Keep downward-looking puddle angles (`camera looking steeply down`) noticeably darker/murkier showing wet grit underneath, and reserve crisp sky/taxi/lamppost reflections for authentic low grazing angles!

---

## Visual Verification Targets
I will re-shoot `01-street-hud`, `20-micro-cab-under`, `21-micro-tree-garden`, and wet asphalt close-ups on future passes to confirm:
- Realistic Belgian-block tree curbs, organic mounded mulch, varied micro-botany, and 3D curled leaves (zero "brownie slab" or "hockey puck" look)
- Imperfect, deeply grounded NYC puddles with matte wet borders, aggregate breakup, and crisp Fresnel falloff
