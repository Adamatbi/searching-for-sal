// Sample fits() along the normal through every closed flat door, for 34 cm,
// 7 cm and 8 mm players. Prints one row per door: 1 = fits at that sample.
// Usage: node tools/claude/checks/door-gaps.mjs   (needs the review page up)
import { execFileSync } from 'node:child_process';
const doors = [
  [0, 1, -0.64, 7.94], [0, 2, 1.54, 7.94], [0, 3, -1.61, 7.94],
  [1, 3, -0.36, 7.94],
  [2, 1, 0.79, 7.61], [2, 2, 1.83, 7.52],
  [3, 1, -1.01, 7.94],
  [4, 2, 1.31, 7.36], [4, 3, 0.48, 7.94],
  [5, 1, 0.49, 7.6], [5, 2, -0.32, 7.94],
  [6, 1, 0.83, 7.94], [6, 3, -0.93, 7.47],
  [7, 3, -0.32, 7.94],
];
const js = `(()=>{const f=claude.fn,F=f.floors,D=${JSON.stringify(doors)};const out=[];
for(const [id,j,u,d] of D){const left=id%2===0,i=(id>>1)-1,z0=2-10*i;
 const at=t=>left?[-4-(d+t),z0-u]:[15.35+(d+t),z0+u];
 const row={door:(44+id)+'·'+(j+1)+'F'};
 for(const h of [0.34,0.07,0.008]){let s='';for(let t=-0.3;t<=0.301;t+=0.05){const [x,z]=at(t);s+=f.fits(x,z,h,F[j])?1:0}row[h]=s}
 out.push(row)}return JSON.stringify(out)})()`;
const raw = execFileSync('node', ['tools/claude/cam.mjs', 'eval', js], { encoding: 'utf8' }).trim().split('\n').pop();
for (const r of JSON.parse(raw)) console.log(r.door.padEnd(8), '34cm', r['0.34'], ' 7cm', r['0.07'], ' 8mm', r['0.008']);
