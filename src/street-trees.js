import * as T from 'three';
import { scene, material, shapes, canvas, line, group, solid, add, pi } from './render.js';
import { beds } from './garden-height.js';

// Local seed per organism. Adding a finer vein or a shoot to one tree
// should never move the other trees or the bric-a-brac on Hudson Street.
export function variation(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + (max - min) * (seed / 4294967296);
  };
}

// A folded blade with lobes and pointed teeth. The attachment point is the
// origin, UV.y controls wind deflection, the vein map never cuts the outline.
function planeLeaf(detail) {
  const half =
    detail === 2
      ? [
          [0.011, 0.012],
          [0.035, 0.151],
          [0.249, 0.102],
          [0.238, 0.188],
          [0.433, 0.25],
          [0.322, 0.335],
          [0.485, 0.616],
          [0.283, 0.57],
          [0.21, 0.683],
          [0.153, 0.579],
          [0.112, 0.798],
          [0.066, 0.747],
        ]
      : detail === 1
        ? [
            [0.328, 0.174],
            [0.464, 0.61],
            [0.158, 0.607],
          ]
        : [[0.495, 0.41]];
  const outline = [
    [0, 0],
    ...half,
    [0, 1],
    ...half
      .slice()
      .reverse()
      .map(([x, z]) => [-x, z]),
  ];
  const coords = [0, 0.095, 0.386],
    uv = [0.5, 0.386],
    ix = [];
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i];
    coords.push(x, 0.38 * z * (1 - z) - 0.21 * Math.abs(x) + 0.12 * z * x + 0.035 * Math.sin(13 * x), z);
    uv.push(0.5 + x, z);
    ix.push(0, i + 1, ((i + 1) % outline.length) + 1);
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(ix);
  mesh.computeVertexNormals();
  return mesh;
}

function veins() {
  const rand = variation(3904);
  canvas('veins', 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#fffdf1');
    g.addColorStop(0.51, '#f4cd89');
    g.addColorStop(1, '#a66026');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3400; i++) {
      c.fillStyle = i % 3 ? '#ffc06625' : '#76381736';
      c.fillRect(rand(0, 256), rand(0, 256), rand(0.74, 4), rand(0.64, 6));
    }
    function vein(x, z, X, Z, r) {
      c.beginPath();
      c.moveTo(x, 256 - z);
      c.lineTo(X, 256 - Z);
      c.strokeStyle = '#ffffc3bb';
      c.lineWidth = r;
      c.stroke();
      if (r < 1.6) return;
      for (let j = 3; j < 9; j++) {
        const u = (X - x) * 0.108,
          v = (Z - z) * 0.108;
        for (let s of [-1, 1])
          vein(x + j * u, z + j * v, x + (j + 1.5) * u - s * v, z + (j + 1.5) * v + s * u, 1.02);
      }
    }
    vein(128, 0, 128, 256, 3);
    for (let sign of [-1, 1]) {
      vein(128, 42, 128 + sign * 119, 157, 2.3);
      vein(128, 42, 128 + sign * 109, 65, 2);
    }
  });
}

// The entire tree uses the same per-leaf transforms at all three detail levels.
// Only the serrations simplify in the distance, never the volume of foliage.
function crown(x, z, s, data, meshes, mat) {
  const lod = new T.LOD();
  lod.position.set(x, 5 * s, z);
  lod.scale.setScalar(s);
  lod.layers.enable(1);
  let first;
  for (let level = 0; level < meshes.length; level++) {
    const leaves = new T.InstancedMesh(meshes[level], mat, data.length);
    if (!level) {
      first = leaves;
      const m = new T.Matrix4(),
        color = new T.Color(),
        a = new T.Euler();
      data.forEach(([u, v, w, rx, ry, rz, width, len, tint], i) => {
        m.makeRotationFromEuler(a.set(rx, ry, rz, 'YXZ'))
          .scale(new T.Vector3(width, len, len))
          .setPosition(u, v - 5, w);
        leaves.setMatrixAt(i, m);
        leaves.setColorAt(i, color.set(tint).convertLinearToSRGB());
      });
      leaves.computeBoundingSphere();
    } else {
      leaves.instanceMatrix = first.instanceMatrix;
      leaves.instanceColor = first.instanceColor;
      leaves.boundingSphere = first.boundingSphere;
    }
    leaves.layers.enable(1);
    lod.addLevel(leaves, [0, 6.1, 15.2][level], 0.11);
  }
  scene.add(lod);
}

export function trees() {
  veins();
  const meshes = [planeLeaf(2), planeLeaf(1), planeLeaf(0)],
    mat = material('veins', 'leaf');
  shapes.planeLeaf = meshes[0];
  shapes.lastShoot = new T.CylinderGeometry(0.146, 0.5, 1, 3, 1, true);
  shapes.bough = new T.CylinderGeometry(0.324, 0.5, 1, 6, 1, true);
  const palette = [0xffc13b, 0xf5a22b, 0xf7791a, 0xe54913, 0xffda66, 0xc2400e, 0xfec350, 0xdd6519, 0xeebe44];
  beds.forEach(([x, z, s], i) => {
    const rand = variation(16283 + i * 7634),
      shoots = [];
    const west = x < 5 && z < 0,
      lift = west ? (i === 0 ? 1.1 : 1.36) : 0;
    const spin = rand(-pi, pi),
      height = rand(0.946, 1.077) + 0.19 * lift;
    const bark = [0xf6d5b1, 0xd5b7a7, 0xf9cd98, 0xe6d9b7][i % 4];
    const autumn = i === 0 ? 0 : i % 4;
    group(
      x,
      0,
      z,
      0,
      () => {
        add('trunk', 0, 0, 0, 1, height, 1, bark, 'bark', 0, spin);
        solid(0, 1.48, 0, 0.502, 2.96, 0.502);
        // The fine shoots alternate along their parent rather than all
        // emerging at the tips. Each leaf has its base on the twig itself.
        function sprig(A, B, C, dx, dy, dz, yaw, pigment) {
          line(A, B, C, A + dx, B + dy, C + dz, 0.007, bark, 'lastShoot', 'bark');
          const count = 7 + Math.floor(rand(0, 4));
          for (let k = 0; k < count; k++) {
            const u = (k + 1) / count,
              a = yaw + 2.4 * k + rand(-0.42, 0.42);
            const len = rand(0.148, 0.295) * (1.15 - 0.22 * u);
            const shade = rand() < 0.6 ? pigment : palette[Math.floor(rand(0, palette.length))];
            shoots.push([
              A + u * dx,
              B + u * dy,
              C + u * dz,
              rand(-0.59, 0.98),
              a,
              rand(-1.42, 1.42),
              len * rand(0.74, 1.03),
              len,
              shade,
            ]);
          }
        }
        function grow(X, Y, Z, yaw, len, pitch, radius, depth) {
          const trim = west && Math.sin(yaw) < 0 ? (i === 0 ? 0.74 : 0.44) : 1;
          const span = len * Math.cos(pitch),
            dx = Math.sin(yaw) * span * trim,
            dz = Math.cos(yaw) * span,
            dy = len * Math.sin(pitch);
          const a = X + dx,
            b = Y + dy,
            c = Z + dz;
          let kneeX, kneeY, kneeZ;
          if (depth > 1) {
            kneeX = X + dx * 0.491 + rand(-0.144, 0.144);
            kneeY = Y + dy * 0.61;
            kneeZ = Z + dz * 0.53 + rand(-0.119, 0.119);
            line(X, Y, Z, kneeX, kneeY, kneeZ, radius, bark, 'bough', 'bark');
            line(kneeX, kneeY, kneeZ, a, b, c, radius * 0.787, bark, 'bough', 'bark');
          } else line(X, Y, Z, a, b, c, radius, bark, 'bough', 'bark');
          if (depth === 1) {
            const tint = palette[(autumn + Math.floor(rand(0, palette.length))) % palette.length];
            for (let j = 0; j < 4; j++) {
              const k = 0.35 + 0.21 * j,
                angle = yaw + (j % 2 ? 1 : -1) * rand(0.31, 1.42);
              const l = rand(0.246, 0.562),
                theta = rand(-0.86, 1.27);
              const h = l * Math.cos(theta);
              sprig(
                X + dx * k,
                Y + dy * k,
                Z + dz * k,
                h * Math.sin(angle),
                l * Math.sin(theta),
                h * Math.cos(angle),
                angle,
                tint,
              );
            }
            return;
          }
          const t = rand(0.68, 0.8);
          grow(
            a,
            b,
            c,
            yaw + rand(-0.36, 0.36),
            len * t,
            pitch + rand(-0.344, 0.324),
            radius * 0.632,
            depth - 1,
          );
          for (const sign of [-1, 1]) {
            // Place the lateral shoots along the actual bend of the limb.
            const u = rand(0.18, 0.76);
            const j = depth === 2 ? u : 0;
            grow(
              a + (kneeX - a) * j,
              b + (kneeY - b) * j,
              c + (kneeZ - c) * j,
              yaw + sign * rand(0.514, 1.327),
              len * rand(0.512, 0.729),
              pitch * 0.39 + rand(-0.54, 0.87),
              radius * 0.44,
              depth - 1,
            );
          }
        }
        // Asymmetric scaffold limbs, each with a distinct upward sweep.
        for (let j = 0; j < 6; j++) {
          const yaw = spin + j * 2.4,
            base = (2.046 + j * 0.086) * height;
          const trunkZ = -0.067 * Math.sin((base / height) * 1.1),
            trunkX = 0.055 * Math.sin((base / height) * 1.9),
            startX = trunkX * Math.cos(spin) + trunkZ * Math.sin(spin),
            startZ = trunkZ * Math.cos(spin) - trunkX * Math.sin(spin);
          const rise = rand(1.081, 1.689) + 0.54 * lift,
            run = rand(0.52, 1.16);
          const dx = run * Math.sin(yaw) * (west && Math.sin(yaw) < 0 ? (i === 0 ? 0.72 : 0.34) : 1),
            dz = run * Math.cos(yaw);
          const r = rand(0.087, 0.139);
          const a = startX + dx * 0.435 + rand(-0.124, 0.124),
            b = base + rise * 0.5,
            c = startZ + dz * 0.4 + rand(-0.102, 0.102);
          line(startX, base, startZ, a, b, c, r, bark, 'twig', 'bark');
          add('seed', a, b, c, r * 1.571, r * 1.822, r * 1.571, bark, 'bark');
          line(a, b, c, dx, base + rise, dz, r * 0.81, bark, 'twig', 'bark');
          for (const d of [-1, 1]) {
            grow(
              dx,
              base + rise,
              dz,
              yaw + d * rand(0.167, 0.83),
              rand(0.84, 1.29),
              rand(0.29, 1.14),
              r * 0.53,
              3,
            );
          }
        }
        // The leaders keep growing skyward through the gap between
        // spreading limbs. Shoot lengths taper toward the growing tip.
        let lead = [-0.043 * Math.cos(spin), 2.5 * height, 0.034 * Math.sin(spin)];
        for (let n = 0; n < 5; n++) {
          const a = spin + n * 2.4,
            b = n === 4 ? 0.373 : 0.669;
          const tip = [lead[0] + rand(-0.17, 0.17), lead[1] + b + lift * 0.12, lead[2] + rand(-0.132, 0.17)];
          const gauge = 0.115 - n * 0.021;
          line(...lead, ...tip, gauge, bark, 'bough', 'bark');
          if (n)
            for (const sgn of [-1, 1])
              grow(...tip, a + sgn * 1.49, rand(0.53, 0.97), rand(0.264, 1.34), gauge * 0.48, 2);
          lead = tip;
        }
        for (let j = 0; j < 11; j++) {
          const a = 2.4 * j + spin;
          if (i === 0 && Math.sin(a) < -0.29) continue;
          const X = 0.465 * Math.sin(a);
          // Leave the clearings for a nest, puddle or seedlings unscratched.
          const heading = Math.cos(a);
          const short = i !== 0 && (i % 2 ? 1 : -1) * heading > 0.53 && Math.abs(X) < 0.257;
          const Z = (short ? 0.426 : 0.717) * heading;
          const mx = X * 0.72,
            mz = Z * 0.702;
          line(0, 0.376, 0, mx, 0.066, mz, 0.079, bark, 'twig', 'bark');
          line(mx, 0.08, mz, X, 0.008, Z, 0.046, bark, 'twig', 'bark');
          line(mx, 0.073, mz, X * 0.806 + 0.058, 0.019, Z * 0.963, 0.028, bark, 'twig', 'bark');
        }
      },
      s,
    );
    crown(x, z, s, shoots, meshes, mat);
  });
}
