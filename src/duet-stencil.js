// Pip's mouse. Someone went round the block one night with a spray can and a
// little cut card of a mouse in a raincoat, and left it in three places you
// only see if you are looking down or looking closely. Each copy is the same
// mouse doing something with what is next to it.
//   1. On the west kerb's road face, across from the subway grate at
//      (2.146, -6.88), it sits fishing, its line dropping into the gutter
//      towards the grate.
//   2. On the same kerb, below the hydrant at (1.07, 5.84), it holds its
//      umbrella up against a painted spray coming from the hydrant's side.
//   3. On the sidewalk face of the street clock's base (10.127, -18.717), in
//      white on the green paint, it checks a pocket watch against the dial
//      far above it.
// Each is signed "pip" with a star. Looking closely at all three finds them.
//
// Paint is a cut-out texture in the default mode: solid paint, and the
// overspray drawn as a stipple of solid dots, which is how spray paint
// misses anyway. Nothing is half see-through, so nothing flickers.
import { plane, canvas, pi } from "./render.js";
import { touch } from "./touch.js";
import { worked } from "./works.js";
import { variation } from "./street-trees.js";

const { sin, cos, PI } = Math;

// The mouse in canvas units, about 100 wide, standing on y = 0 at x = 0,
// facing right. ctx is already translated and scaled by the caller.
function mouse(c, pose, ink) {
  c.fillStyle = ink;
  c.strokeStyle = ink;
  c.lineCap = "round";
  c.lineJoin = "round";
  const sit = pose === "fish";
  // Tail: a long curl out behind.
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(-14, sit ? -10 : -22);
  c.bezierCurveTo(
    -34,
    sit ? -6 : -14,
    -44,
    sit ? -22 : -30,
    -34,
    sit ? -30 : -40,
  );
  c.bezierCurveTo(
    -28,
    sit ? -35 : -45,
    -22,
    sit ? -30 : -40,
    -27,
    sit ? -26 : -36,
  );
  c.stroke();
  // Raincoat: a bell from the shoulders to the knees, with a stencil bridge
  // (the gap left so the card holds together) across the hem.
  c.beginPath();
  if (sit) {
    c.moveTo(-6, -46);
    c.quadraticCurveTo(-20, -24, -18, -6);
    c.lineTo(14, -6);
    c.quadraticCurveTo(16, -26, 8, -46);
  } else {
    c.moveTo(-5, -58);
    c.quadraticCurveTo(-18, -34, -16, -16);
    c.lineTo(16, -16);
    c.quadraticCurveTo(14, -36, 7, -58);
  }
  c.closePath();
  c.fill();
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillRect(-20, sit ? -16 : -26, 40, 2.2);
  c.fillRect(-1, sit ? -44 : -56, 2, sit ? 26 : 28); // coat's front seam
  c.restore();
  // Legs and boots.
  if (sit) {
    // Sitting on the kerb edge with the boots dangling over.
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(6, -8);
    c.lineTo(16, 2);
    c.moveTo(-4, -8);
    c.lineTo(4, 4);
    c.stroke();
    c.beginPath();
    c.ellipse(20, 3, 5.5, 3.4, 0.3, 0, 2 * PI);
    c.ellipse(8, 5, 5.5, 3.4, 0.3, 0, 2 * PI);
    c.fill();
  } else {
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-6, -16);
    c.lineTo(-7, -5);
    c.moveTo(6, -16);
    c.lineTo(7, -5);
    c.stroke();
    c.beginPath();
    c.ellipse(-5, -3, 6.5, 3.4, 0, 0, 2 * PI);
    c.ellipse(10, -3, 6.5, 3.4, 0, 0, 2 * PI);
    c.fill();
  }
  // Head: round, big ear, pointed snout. 'up' tips it back to look above.
  const hy = sit ? -54 : -66;
  const tilt = pose === "watch" ? -0.55 : pose === "brolly" ? -0.25 : 0;
  c.save();
  c.translate(1, hy);
  c.rotate(tilt);
  c.beginPath();
  c.arc(0, 0, 10, 0, 2 * PI);
  c.fill();
  c.beginPath();
  c.moveTo(6, -6);
  c.quadraticCurveTo(22, -1, 21, 3);
  c.quadraticCurveTo(12, 7, 5, 7);
  c.closePath();
  c.fill();
  c.beginPath();
  c.arc(21, 2.5, 2.4, 0, 2 * PI); // nose
  c.fill();
  // The big ear, cut free of the head by a thin bridge.
  c.beginPath();
  c.arc(-5, -11, 8.5, 0, 2 * PI);
  c.fill();
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(-5, -11, 4.4, 0, 2 * PI); // inner ear left bare
  c.fill();
  c.beginPath();
  c.arc(7, -2, 2.1, 0, 2 * PI); // the eye is a hole in the card
  c.fill();
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(-4, -1, 10.6, -2.2, -1.1); // ear bridge
  c.stroke();
  c.restore();
  // Whiskers, sprayed thin.
  c.lineWidth = 1;
  c.beginPath();
  for (const s of [-1, 1]) {
    c.moveTo(16, 4);
    c.lineTo(28, 2 + s * 4);
  }
  c.stroke();
  c.restore();
  // Arms and what is in the hands.
  c.lineWidth = 3.4;
  const sh = sit ? -40 : -52;
  if (pose === "fish") {
    c.beginPath();
    c.moveTo(4, sh);
    c.lineTo(16, sh + 12);
    c.stroke();
    // Rod out over the gutter, and the line straight down.
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(12, sh + 16);
    c.quadraticCurveTo(38, sh - 10, 64, sh - 18);
    c.stroke();
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(64, sh - 18);
    c.lineTo(64, 40);
    c.stroke();
    c.beginPath();
    c.ellipse(64, 36, 2, 3, 0, 0, 2 * PI); // float
    c.fill();
  } else if (pose === "brolly") {
    // Umbrella held up and leaned left into the spray.
    c.beginPath();
    c.moveTo(-2, sh);
    c.lineTo(-10, sh - 10);
    c.stroke();
    c.save();
    c.translate(-12, sh - 12);
    c.rotate(-0.5);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 4);
    c.lineTo(0, -34);
    c.stroke();
    c.beginPath();
    c.moveTo(-30, -30);
    c.quadraticCurveTo(0, -62, 30, -30);
    // Scalloped rim.
    for (let k = 0; k < 4; k++)
      c.quadraticCurveTo(22.5 - 15 * k, -36, 15 - 15 * k, -30);
    c.closePath();
    c.fill();
    c.restore();
  } else {
    // Watch held up at arm's length, on a chain from the coat.
    c.beginPath();
    c.moveTo(4, sh);
    c.lineTo(18, sh - 6);
    c.stroke();
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(2, sh + 14);
    c.quadraticCurveTo(14, sh + 12, 22, sh - 4);
    c.stroke();
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(24, sh - 9, 6, 0, 2 * PI);
    c.stroke();
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(24, sh - 9);
    c.lineTo(24, sh - 13);
    c.moveTo(24, sh - 9);
    c.lineTo(27, sh - 8);
    c.stroke();
  }
}

// One stencil card: the mouse, what the pose needs around it, the stipple of
// overspray, one run of paint and the tag. w, h in canvas units.
function paintCard(name, w, h, pose, ink, seed) {
  canvas(name, w, h, (c) => {
    const rand = variation(seed);
    const ox =
      pose === "fish" ? w * 0.3 : pose === "brolly" ? w * 0.58 : w * 0.45;
    const oy = pose === "fish" ? h * 0.62 : h * 0.9;
    const k =
      (h * (pose === "watch" ? 0.8 : pose === "fish" ? 0.78 : 0.62)) / 100;
    c.save();
    c.translate(ox, oy);
    c.scale(k, k);
    mouse(c, pose, ink);
    if (pose === "brolly") {
      // Spray from the hydrant, off to the viewer's left, in dashed arcs.
      c.lineWidth = 1.6;
      c.strokeStyle = ink;
      c.setLineDash([5, 4]);
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(-70, -6 - i * 12);
        c.quadraticCurveTo(-56, -70 - i * 6, -34 + i * 2, -82 + i * 8);
        c.stroke();
      }
      c.setLineDash([]);
      c.fillStyle = ink;
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.arc(
          -30 + rand(-12, 14),
          -86 + rand(-10, 12),
          rand(1, 2.2),
          0,
          2 * PI,
        );
        c.fill();
      }
    }
    if (pose === "fish") {
      // Ripples where the line goes in.
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(64, 42, 9, 1.8, 0, PI * 1.05, PI * 1.95);
      c.ellipse(64, 42, 15, 3, 0, PI * 1.08, PI * 1.92);
      c.stroke();
    }
    c.restore();
    // Overspray: solid dots thinning out around the figure's middle.
    c.fillStyle = ink;
    const cx = pose === "fish" ? ox + k * 14 : ox,
      cy = pose === "fish" ? oy - k * 24 : oy - k * 44;
    const rx = k * (pose === "fish" ? 52 : 46),
      ry = k * (pose === "fish" ? 42 : 58);
    for (let i = 0; i < 520; i++) {
      const a = rand(0, 2 * PI),
        d = 0.55 + rand() ** 0.7 * 0.6;
      const x = cx + cos(a) * rx * d,
        y = cy + sin(a) * ry * d;
      if (rand() > 1.25 - d) continue; // denser close in
      c.beginPath();
      c.arc(x, y, rand(0.5, 1.15) * (w / 260), 0, 2 * PI);
      c.fill();
    }
    // A run of paint from the coat hem, with its bead.
    const dx = ox + k * (pose === "fish" ? -10 : 9),
      dy = oy + k * (pose === "fish" ? -6 : -16),
      len = k * (pose === "fish" ? 20 : 14);
    c.fillRect(dx - k * 0.9, dy, k * 1.8, len);
    c.beginPath();
    c.ellipse(dx, dy + len, k * 1.7, k * 2.4, 0, 0, 2 * PI);
    c.fill();
    // Tag, lower right: a quick hand.
    c.save();
    c.translate(w * 0.84, h * (pose === "fish" ? 0.9 : 0.94));
    c.rotate(-0.12);
    c.font = `italic bold ${Math.round(h * 0.1)}px Georgia`;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText("pip", 0, 0);
    const s = h * 0.035;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s,
        a = -PI / 2 + (i * PI) / 5;
      c.lineTo(h * 0.11 + r * cos(a), -h * 0.07 + r * sin(a));
    }
    c.closePath();
    c.fill();
    c.restore();
  });
}

const spots = [
  {
    // West kerb, road face, across from the grate at (2.146, -6.88). The
    // kerb's face is at x 1.66, from the gutter (y -0.1175) to the flags
    // (y 0.002). The plane faces +x, so the viewer's right is -z: the grate.
    id: "fish",
    at: [1.6625, -0.056, -6.5],
    w: 0.15,
    h: 0.1,
    ink: "#141313",
    line: "A little stencilled mouse in a raincoat, fishing off the curb toward the subway grate. Signed “pip”.",
  },
  {
    // Same kerb, below the hydrant at (1.07, 5.84): the hydrant is toward
    // +z, the viewer's left.
    id: "brolly",
    at: [1.6625, -0.056, 5.3],
    w: 0.13,
    h: 0.1,
    ink: "#141313",
    line: "The same mouse, umbrella up against the hydrant’s spray. “pip” again.",
  },
  {
    // Street clock base, sidewalk (+x) face: x 10.127 + 0.172. Its corner
    // poles stand at z ±0.162 r 0.023, so the face is clear for ±0.139.
    id: "watch",
    at: [10.3015, 0.452, -18.717],
    w: 0.2,
    h: 0.2,
    ink: "#efece4",
    line: "The mouse again, checking its pocket watch against the clock above it.",
  },
];

export function stencil() {
  const found = new Set();
  spots.forEach((s, i) => {
    const name = "duetStencil" + s.id[0].toUpperCase() + s.id.slice(1);
    const px = 400;
    paintCard(
      name,
      px,
      Math.round((px * s.h) / s.w),
      s.id,
      s.ink,
      7319 + i * 101,
    );
    const [x, y, z] = s.at;
    // ry pi/2: the face looks +x, canvas left to right runs +z to -z, which
    // is left to right for someone looking at it from the road side.
    plane(x, y, z, s.w, s.h, 0xffffff, name, pi / 2);
    // The touch point sits just off the face, clear of the kerb's solid and
    // the clock base's (which reaches x 10.341).
    const tx = s.id === "watch" ? 10.36 : 1.69;
    touch(
      tx,
      y,
      z,
      s.id === "watch" ? 0.12 : 0.08,
      2.1,
      () => "Look closer",
      (audio, notify) => {
        audio?.toy?.("pop", [[84 + i * 3, 0.15]], 1);
        const first = !found.has(s.id);
        found.add(s.id);
        const left = spots.length - found.size;
        notify?.(
          s.line +
            (first && found.size > 1
              ? left
                ? " That’s two."
                : " That’s all three."
              : first && found.size === 1
                ? " Maybe not the only one."
                : ""),
          5200,
        );
        if (first && !left)
          worked.listen?.("egg", {
            id: "stencil",
            name: "Pip’s mouse",
            line: "Found all three of pip’s stencilled mice: fishing at the grate, sheltering from the hydrant, and keeping time under the clock.",
          });
      },
    );
  });
}
