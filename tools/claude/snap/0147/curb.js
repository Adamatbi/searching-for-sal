// Parking, street finds and Sal's clues use the same survey. Each row is
// [centre across road, centre along road, paint, registration, cab]. A
// bumper reaches 2.51 m each way. Leave the plugs and the vents clear.
export const parking = {
  sal: [2.85, -4.14, 0xffb512, '8G47', true],
  estate: [2.799, -9.93, 0x333e46, 'N62 9K8'],
  cherry: [8.49, 7.41, 0x8f251e, 'MV 926'],
  uptown: [8.453, -13.22, 0xf4a71c, '2S41', true],
  unit: [2.833, 13.18, 0x5e7783, 'GHO 98'],
  ivory: [8.53, 13.15, 0xe2ddd1, 'BGY 42'],
  jade: [2.904, -15.43, 0x506955, 'DUR 5171'],
  silver: [8.559, -19.124, 0x959491, 'CLP 1332'],
  marine: [8.431, 1.657, 0x25355b, 'CP 15T'],
};
export const nextTo = (id, x, z) => [parking[id][0] + x, parking[id][1] + z];
export const plugs = [
  [1.07, 5.84],
  [10.27, -5.706],
];
export const vents = [
  [2.56, 3.51],
  [7.4, -2.1],
  [4.55, -17.81],
];
