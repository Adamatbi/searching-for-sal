import { build } from 'esbuild';
import { readFileSync as read, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const test = process.argv.includes('--test');
if (test) mkdirSync('.local', { recursive: true });
// Keep the manuscripts out of the game. Only the five physical design
// choices at the end of each portrait are needed by the renderer.
const archive = {};
for (const file of readdirSync('docs/people').filter((f) => f.endsWith('.md') && f !== 'ruth.md')) {
  const story = read('docs/people/' + file, 'utf8');
  const record = story.match(/<!-- keepsake (\[.*\]) -->/);
  if (!record || !story.includes('<!-- page -->')) throw Error('Missing design record in ' + file);
  archive[file.slice(0, -3)] = JSON.parse(record[1]);
}
const entry = read('src/main.js', 'utf8') + (test ? '\n' + read('tests/probe.js', 'utf8') : '');
const source = await build({
  stdin: { contents: entry, resolveDir: process.cwd() + '/src' },
  define: { RESIDENTS: JSON.stringify(archive) },
  bundle: true,
  write: false,
  minify: true,
  target: 'es2022',
  legalComments: 'none',
});
const code = gzipSync(source.outputFiles[0].contents, { level: 9 }).toString('base64');
const images = {};
for (const name of readdirSync('art').filter(
  (x) =>
    x.endsWith('.webp') &&
    !['sky.webp', 'citizens.webp', 'flowers.webp', 'leaves.webp', 'market.webp'].includes(x),
)) {
  images[name.split('.')[0]] = 'data:image/webp;base64,' + read('art/' + name).toString('base64');
}
const meter = test ? `if(location.search==='?budget'){\n${read('tests/budget.js', 'utf8')}\n}` : '';
const js = `${meter}
window.addEventListener('error',e=>{const el=document.querySelector('#loading');if(el)el.textContent='Could not start the game. '+e.message;});
window.art=${JSON.stringify(images)};
(async()=>{try{
const bytes = Uint8Array.from(atob('${code}'), c=>c.charCodeAt(0));
const source=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const script=document.createElement('script');script.textContent=source;document.body.append(script)
}catch(err){document.querySelector('#loading').textContent=err.message;console.error(err)}})()`;
const html = read('src/page.html', 'utf8')
  .replace('/*styles*/', () => read('src/style.css', 'utf8'))
  .replace('/*game*/', () => js)
  .replace('</body>', () => `<!--${read('node_modules/three/LICENSE', 'utf8')}-->\n</body>`);
writeFileSync(test ? '.local/test.html' : 'index.html', html);
console.log(
  'Code (gzip + base64)',
  code.length,
  'images (base64)',
  JSON.stringify(images).length,
  'HTML bytes',
  Buffer.byteLength(html),
);
