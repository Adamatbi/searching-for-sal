// Claude's private review build.
//
// Mirrors build.mjs --test, but writes ONLY to tools/claude/out/review.html so
// it never collides with Codex's .local/test.html or the release index.html.
// It appends tests/probe.js (Codex's hooks) plus tools/claude/probe-extra.js
// (Claude's camera / census hooks), both sharing main.js module scope.
//
// Usage (from anywhere):  node tools/claude/build-review.mjs
import { build } from 'esbuild';
import { readFileSync as read, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { fontFaces, fontWait } from '../fonts.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const at = (p) => path.join(root, p);
const outDir = path.join(here, 'out');
mkdirSync(outDir, { recursive: true });

const archive = {};
const peopleDir = at('docs/people');
if (existsSync(peopleDir)) {
  for (const file of readdirSync(peopleDir).filter((f) => f.endsWith('.md') && f !== 'ruth.md')) {
    const story = read(path.join(peopleDir, file), 'utf8');
    const record = story.match(/<!-- keepsake (\[.*\]) -->/);
    if (!record) {
      console.warn('[review build] no keepsake record in', file);
      continue;
    }
    try {
      archive[file.slice(0, -3)] = JSON.parse(record[1]);
    } catch (e) {
      console.warn('[review build] bad keepsake JSON in', file, e.message);
    }
  }
}

// Read the live build.mjs so we follow whatever defines Codex adds later.
const releaseBuild = read(at('build.mjs'), 'utf8');
const excludedArt = (releaseBuild.match(/\[('[^\]]*\.webp'[^\]]*)\]\.includes\(x\)/) || [])[1];
const excluded = excludedArt
  ? [...excludedArt.matchAll(/'([^']+)'/g)].map((m) => m[1])
  : ['sky.webp', 'citizens.webp', 'flowers.webp', 'leaves.webp', 'market.webp'];

const probe = existsSync(at('tests/probe.js')) ? read(at('tests/probe.js'), 'utf8') : '';
const extra = read(path.join(here, 'probe-extra.js'), 'utf8');
const entry = read(at('src/main.js'), 'utf8') + '\n' + probe + '\n' + extra;

const source = await build({
  stdin: { contents: entry, resolveDir: at('src') },
  define: { RESIDENTS: JSON.stringify(archive) },
  bundle: true,
  write: false,
  minify: false,
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'warning',
});
// esbuild renames clashing top-level names (render.js's sections became
// sections2). probe-extra refers to the list as __SECTIONS__; point it at
// whatever name the section builder pushes into.
let bundle = source.outputFiles[0].text;
const sectionsName = (bundle.match(/(\w+)\.push\(current\d*\);/) || [])[1] || 'undefined';
bundle = bundle.replaceAll('__SECTIONS__', sectionsName);
// Diagnostic variants: CLAUDE_PATCH=path/to/patch.json, a list of
// {find, replace} pairs applied to the bundle text (never to src/).
// `cam.mjs reload` rebuilds before navigating, so set CLAUDE_PATCH on the
// reload call itself (CLAUDE_PATCH=... node tools/claude/cam.mjs reload);
// a patched `build` followed by a plain `reload` silently drops the patch.
if (process.env.CLAUDE_PATCH) {
  for (const { find, replace } of JSON.parse(read(process.env.CLAUDE_PATCH, 'utf8'))) {
    const n = bundle.split(find).length - 1;
    if (!n) console.warn('[review build] patch not found:', find.slice(0, 80));
    bundle = bundle.replaceAll(find, replace);
    console.log('[review build] patched', n, 'x', find.slice(0, 60));
  }
}
writeFileSync(path.join(here, 'out', 'bundle.js'), bundle);
const code = gzipSync(Buffer.from(bundle), { level: 6 }).toString('base64');
const images = {};
for (const name of readdirSync(at('art')).filter((x) => x.endsWith('.webp') && !excluded.includes(x))) {
  images[name.split('.')[0]] = 'data:image/webp;base64,' + read(at('art/' + name)).toString('base64');
}
const js = `
window.__claudeErrors=[];
{const ce=console.error;console.error=(...a)=>{window.__claudeErrors.push('console.error: '+a.map(x=>x&&x.stack?x.stack.split('\\n').slice(0,3).join(' / '):String(x)).join(' '));ce.apply(console,a)}}
window.addEventListener('error',e=>{window.__claudeErrors.push(String(e.message||e));const el=document.querySelector('#loading');if(el)el.textContent='Could not start the game. '+e.message;});
window.addEventListener('unhandledrejection',e=>window.__claudeErrors.push('rejection: '+String(e.reason&&e.reason.stack||e.reason)));
window.art=${JSON.stringify(images)};
(async()=>{try{
${fontWait}
const bytes = Uint8Array.from(atob('${code}'), c=>c.charCodeAt(0));
const source=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const script=document.createElement('script');script.textContent=source;document.body.append(script)
}catch(err){document.querySelector('#loading').textContent=err.message;console.error(err)}})()`;
const html = read(at('src/page.html'), 'utf8')
  .replace('/*styles*/', () => fontFaces() + read(at('src/style.css'), 'utf8'))
  .replace('/*game*/', () => js);
const out = path.join(outDir, 'review.html');
writeFileSync(out, html);
console.log('[review build] wrote', path.relative(root, out), Buffer.byteLength(html), 'bytes');
