// Parking, street finds and Sal's clues use the same survey. Each row is
// [centre across road, centre along road, paint, registration, cab]. A
// bumper reaches 2.51 m each way. Leave the plugs and the vents clear.
export const parking = {
  sal: [4.315, -4.14, 0xffb512, '8G47', true],
  estate: [4.382, -9.93, 0x333e46, 'N62 9K8'],
  cherry: [8.574, 7.41, 0x8f251e, 'MV 926'],
  uptown: [8.556, -13.22, 0xf4a71c, '2S41', true],
  unit: [4.361, 13.18, 0x5e7783, 'GHO 98'],
  ivory: [8.631, 13.15, 0xe2ddd1, 'BGY 42'],
  jade: [4.339, -15.43, 0x506955, 'DUR 5171'],
  silver: [8.611, -19.124, 0x959491, 'CLP 1332'],
  marine: [8.523, 1.657, 0x25355b, 'CP 15T'],
};
export const nextTo = (id, x, z) => [parking[id][0] + x, parking[id][1] + z];
export const plugs = [
  [1.07, 5.84],
  [10.27, -5.079],
];
export const vents = [
  [3.91, 3.51],
  [7.4, -2.1],
  [6.111, -17.81],
];

// Only this maintenance frame is loose. The squeeze through its foot
// and the ride up to the lamp share one world-space centre.
export const serviceMast = { x: 1.11, z: -5.81, base: 0, top: 4.13, mast: true };

// At each end of the block the last granite flag dips into the crossing.
// Distances are measured from the kerb back towards the buildings.
export const endZ = [-22.92, 17.19];
export function rampHeight(depth, z) {
  const v = z < 0 ? z - endZ[0] : endZ[1] - z;
  return (
    -0.118 * Math.max(0, 1 - depth / 1.547) * Math.max(0, Math.min(1, (0.787 - Math.abs(v - 0.149)) / 0.18))
  );
}
