// Sample a full cup lift, the newspaper rustle, and several gait cycles.
// The pose solver can saturate before a hand reaches a prop. Check the
// gap in world space so an incorrect shoulder offset isn't hidden by IK.
import { Vector3 } from 'three';
import { actors, neighbors, updatePeople } from '../src/characters.js';
import { paperWrist, marketWrist } from '../src/hands.js';

export function castCheck(clock, t) {
  const issues = new Set();
  const group = [...actors, ...neighbors];
  const point = (node, x, y, z) => new Vector3(x, y, z).applyMatrix4(node.matrixWorld);
  const maxGap = Array(8).fill(0);
  if (group.length !== 8) issues.add('Missing member of cast');
  for (const r of group) {
    r.target.traverse((obj) => {
      if (!obj.geometry) return;
      const attr = obj.geometry.attributes.position;
      for (let i = 0; i < attr.array.length; i++)
        if (!Number.isFinite(attr.array[i])) {
          issues.add('Non-finite vertex ' + r.id);
          break;
        }
      const idx = obj.geometry.index;
      if (idx)
        for (const i of idx.array)
          if (i >= attr.count) {
            issues.add('Bad index ' + r.id);
            break;
          }
    });
  }
  for (let j = 0; j < 225; j++) {
    const time = j / 10;
    updatePeople(time, time);
    for (const r of group) {
      r.target.updateMatrixWorld(true);
      for (const arm of r.arms) {
        if (!arm.hand && r.id !== 3) continue;
        const hand =
          r.id === 3
            ? point(r.torso, ...marketWrist(arm.sign))
            : r.paper
              ? point(arm.hand, ...paperWrist(arm.sign))
              : point(arm.hand, 0, 0, 0);
        const sleeve = point(arm.elbow, 0, -265, 0);
        const gap = hand.distanceTo(sleeve) / r.target.scale.y;
        maxGap[r.id] = Math.max(gap, maxGap[r.id]);
      }
      // The seated writer rests her right foot on the cafe pedestal.
      if (!r.id && j === 150) {
        const rim = point(r.cup, 1, 45, -43),
          lips = point(r.head, 3, -65, 86);
        if (lips.distanceTo(rim) > 0.001) issues.add('Cup missed lip');
      }
      for (const { foot } of r.leg) {
        const sole = point(foot, 0, -86, 92);
        if (sole.y < r.target.position.y - (r.sal ? 0.5 * r.target.scale.y : 0) - 0.003)
          issues.add('Foot below ground ' + r.id);
      }
    }
  }
  maxGap.forEach((gap, i) => {
    if (!Number.isFinite(gap) || gap > 0.007)
      issues.add('Loose wrist ' + i + ' gap ' + (gap * 1750).toFixed(1) + ' mm');
  });
  updatePeople(t, clock);
  return [...issues];
}
