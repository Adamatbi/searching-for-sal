import { world, roof, yardDoor, plans } from './geography.js';
import { entryPaths, stairsPath } from './route.js';

export function additionalHides(hides) {
  const sites = [
    [0, 6, 1.243, 2.988, true, 'At the front of the roof at 50'],
    [0, 4, -1.013, 14.779, false, 'Under the grape arbor behind Village Coffee'],
    [1, 2, 2.961, 1.333, true, 'By the marigolds on the roof at 46'],
    [1, 1, -1.901, 16.638, false, 'By the bicycle behind Tiny Town'],
    [2, 1, 1.913, 3.246, true, 'At the laundry basket on the roof at 45'],
    [2, 7, 4.041, 2.642, true, 'By the sparrows’ nest under the bench on the roof at 51'],
    [2, 3, 3.785, 13.489, false, 'In the air shaft behind Luca’s'],
  ];
  for (const [d, id, x, z, top, title] of sites) {
    const i = Math.floor(id / 2) - 1,
      left = id % 2 === 0;
    const ground = entryPaths({ i, left }, 0)[0];
    const site = [title, ...world(i, left, x, z), ground.outside, ground.inside];
    if (top) {
      for (let j = 0; j < 4; j++) site.push(...stairsPath({ i, left }, j));
      const gate = entryPaths({ i, left }, 4)[0];
      site.push(gate.outside, gate.inside);
      site.floor = roof;
    } else {
      for (const depth of [plans[id].hall, 11.623]) site.push([...world(i, left, yardDoor[id], depth), 0]);
    }
    hides[d].push(site);
  }
}
