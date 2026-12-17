// Build an optional, self-contained reading copy in .local, outside the game.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const level = (floor) => ['Second floor', 'Third floor', 'Fourth floor'].indexOf(floor) + 2;
const portraits = readdirSync('docs/people')
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const src = readFileSync('docs/people/' + f, 'utf8');
    const [title, byline, ...body] = src.split(/\n\n+/);
    const [name, address, floor] = byline.replaceAll('*', '').split(' · ');
    const pages = body
      .join('\n\n')
      .replace(/<!-- keepsake .* -->/, '')
      .split('<!-- page -->');
    if (pages.length !== 2 || !floor) throw Error('Invalid entry ' + f);
    return { slug: f.slice(0, -3), name, address, floor, title: title.slice(2), pages };
  })
  .sort(
    (a, b) =>
      a.address.localeCompare(b.address) || level(a.floor) - level(b.floor) || a.name.localeCompare(b.name),
  );
const entries = portraits.map(
  ({ name, title, address, floor, slug }) =>
    '<a href="#' +
    slug +
    '"><b>' +
    address.split(' ')[0] +
    ' · ' +
    level(floor) +
    '</b> ' +
    esc(name) +
    '<small>' +
    esc(title) +
    '</small></a>',
);
const articles = portraits.map(({ slug, name, title, address, floor, pages }, i) => {
  const spread = pages.map((page, j) => {
    const body = page
      .trim()
      .split(/\n\n+/)
      .map((p) => {
        const text = esc(p)
          .replace(/\*([^*]+)\*/g, '<em>$1</em>')
          .replaceAll('\n', '<br>');
        return text.startsWith('## ') ? '<h3>' + text.slice(3) + '</h3>' : '<p>' + text + '</p>';
      })
      .join('');
    return (
      '<section class="' +
      (page.length > 2300 ? 'dense' : '') +
      '"><header>' +
      esc(name) +
      ' · ' +
      esc(address) +
      ' · ' +
      floor +
      '</header>' +
      (j ? '' : '<h2>' + esc(title) + '</h2>') +
      body +
      '<footer>' +
      String(i * 2 + j + 1).padStart(2, '0') +
      '</footer></section>'
    );
  });
  return '<article id="' + slug + '">' + spread.join('') + '</article>';
});
mkdirSync('.local', { recursive: true });
writeFileSync(
  '.local/portraits.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Above Hudson Street · Searching for Sal</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{background:#e7e0d3;color:#232426;font:17px/1.49 Georgia,serif;margin:0 auto;max-width:1260px;padding:20px}
nav{padding:32px 3%}h1,h2{font-size:clamp(36px,5vw,65px);line-height:1.04;letter-spacing:-.047em;margin:24px 0}h2{font-size:2.4em}
h3{font:italic 1.3em Georgia;color:#873721}p{margin:.63em 0}header,footer,b,.back{font:700 12px/1.4 Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:#873721}
header{padding-bottom:11px;border-bottom:1px solid #916f58}footer{text-align:center;margin-top:auto;padding-top:20px}a{color:inherit}nav div{display:grid;grid-template-columns:repeat(auto-fit,minmax(236px,1fr));gap:0 24px}
nav a{text-decoration:none;border-top:1px solid #ae9174;padding:12px 0;font-weight:bold;font-size:1.14em}a:hover{color:#873721}b{display:inline-block;width:65px}
small{display:block;font:italic 15px Georgia;margin-left:65px}
article{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(450px,100%),1fr));gap:2px;margin:24px 0 54px;box-shadow:0 4px 15px #46352222}
section{display:flex;flex-direction:column;padding:7%;background:#fffaf0}
.back{position:fixed;bottom:12px;right:12px;padding:14px;text-decoration:none;background:#2c3838;color:white;border-radius:3px}
@page{size:letter;margin:0}
@media print{body{padding:0;font:12pt/1.29 Georgia}nav,.back{display:none}article{display:block;box-shadow:none;margin:0}section{height:11in;break-after:page;padding:.63in .8in .48in;background:white}.dense{font-size:10.45pt}h2{font-size:24pt;margin:14px 0}h3{margin:14px 0}p{margin:.37em 0}footer{padding-top:8px}}
</style><nav id="directory"><header>Searching for Sal &nbsp; / &nbsp; 36 portraits</header><h1>Above Hudson Street</h1><div>${entries.join('')}</div></nav>${articles.join('')}<a class="back" href="#directory">↑ Directory</a></html>`,
);
