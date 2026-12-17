// Field notes: a debug mode for saying what is wrong with the view in front
// of you without leaving it. Add ?debug to the address, or play from the
// address that `node tools/reports.mjs` prints.
//   B        a note about this view: picture, position and your words
//   Shift+B  the view alone, no words
// With the catcher running, a note lands in its folder as a page of facts
// and a picture. Without it the same two files download.
const kinds = ['broken', 'issue', 'regression', 'idea', 'love'];
const built = typeof BUILD === 'undefined' ? 'unstamped' : BUILD;
const two = (n) => String(n).padStart(2, '0');
const fixed = (v, n = 3) => (+v).toFixed(n).replace('-', '−');
const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export function fieldNotes({ view, facts, redraw, hold, held, say }) {
  const catcher = window.salNotes;
  if (!catcher && !/[?&#]debug\b/.test(location.search + location.hash)) return null;

  // The last few faults travel with every note.
  const faults = [];
  const keep = (text) => {
    faults.push(new Date().toTimeString().slice(0, 8) + '  ' + String(text).slice(0, 400));
    if (faults.length > 12) faults.shift();
  };
  addEventListener('error', (e) => keep(e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')));
  addEventListener('unhandledrejection', (e) => keep('Unhandled: ' + (e.reason?.message || e.reason)));
  const complain = console.error;
  console.error = (...a) => {
    keep(a.map((x) => x?.message || x).join(' '));
    complain.apply(console, a);
  };

  const style = document.createElement('style');
  style.textContent = `
#fieldhud{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:3;display:flex;gap:10px;align-items:center;font:500 11px/1 ui-monospace,Menlo,Consolas,monospace;color:#fff6dc;background:#16150fb8;border:1px solid #fff2;border-radius:20px;padding:6px 6px 6px 13px;white-space:nowrap;pointer-events:none}
#fieldhud button{pointer-events:auto;font:inherit;color:#211c14;background:var(--gold);border:0;border-radius:14px;padding:5px 9px;cursor:pointer}
#fieldhud b{color:var(--gold);font-weight:500}
body.unframed #fieldhud{display:none}
#fieldnote{width:min(620px,94vw);padding:24px}
#fieldnote h2{margin:0 0 14px;font-size:20px}
#fieldnote img{width:100%;border-radius:12px;display:block}
#fieldnote .where{font:500 11px/1.5 ui-monospace,Menlo,Consolas,monospace;color:#cfc8b8;margin:10px 0}
#fieldnote .kinds{display:flex;gap:6px;flex-wrap:wrap}
#fieldnote .kinds button{border:1px solid #fff3;border-radius:14px;background:#ffffff0d;color:inherit;font:inherit;font-size:13px;padding:6px 12px;cursor:pointer}
#fieldnote .kinds button[aria-pressed=true]{background:var(--gold);border-color:#ffdd90;color:var(--ink);font-weight:700}
#fieldnote textarea{box-sizing:border-box;width:100%;margin-top:10px;min-height:92px;resize:vertical;border-radius:12px;border:1px solid #fff3;background:#0006;color:inherit;font:inherit;font-size:15px;line-height:1.45;padding:10px 12px}
#fieldnote .how{display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#bdb6a6;margin:10px 0 0}`;
  document.head.append(style);

  const hud = document.createElement('div');
  hud.id = 'fieldhud';
  hud.innerHTML = '<span></span><b></b><button type="button" title="File a note about this view (B)">B · Note</button>';
  document.querySelector('#game').append(hud);
  const box = document.createElement('dialog');
  box.id = 'fieldnote';
  box.className = 'glass';
  box.setAttribute('aria-label', 'Field note');
  box.innerHTML =
    '<h2>Field note</h2><img alt="The view this note is about"><p class="where"></p><div class="kinds">' +
    kinds.map((k) => '<button type="button" data-kind="' + k + '">' + k[0].toUpperCase() + k.slice(1) + '</button>').join('') +
    '</div><textarea placeholder="What is wrong here, or what would make it wonderful?"></textarea>' +
    '<p class="how"><span><b>Enter</b> save · <b>Tab</b> kind · <b>Esc</b> cancel</span><span class="to"></span></p>';
  document.querySelector('#game').append(box);
  const words = box.querySelector('textarea');
  let kind = 'issue',
    pending = null,
    fresh = '';
  const choose = (k) => {
    kind = k;
    for (const b of box.querySelectorAll('[data-kind]')) b.setAttribute('aria-pressed', b.dataset.kind === k);
  };

  const facing = (yaw) => {
    const deg = (((-yaw * 180) / Math.PI) % 360 + 360) % 360;
    return Math.round(deg) + '° ' + points[Math.round(deg / 45) % 8];
  };
  const where = (f) =>
    'x ' + fixed(f.x, 2) + '  z ' + fixed(f.z, 2) + '  y ' + fixed(f.y, 2) + ' · ' + facing(f.yaw) + ' · ' + f.size + ' · ' + f.place;

  // Twice a second: where you stand, how it is running, when it was built.
  let frames = 0,
    mark = performance.now();
  requestAnimationFrame(function tick(now) {
    frames++;
    if (now - mark > 500) {
      const fps = Math.round((frames * 1000) / (now - mark));
      frames = 0;
      mark = now;
      hud.firstChild.textContent = where(facts()) + ' · ' + fps + ' fps · built ' + (built.slice(11, 16) || built);
      hud.children[1].textContent = fresh;
      hud.children[1].hidden = !fresh;
      hud.dataset.fps = fps;
    }
    requestAnimationFrame(tick);
  });
  if (catcher) {
    let first;
    setInterval(async () => {
      try {
        const { built } = await (await fetch('/build')).json();
        first ??= built;
        if (built !== first) fresh = 'new build ready · reload';
      } catch {
        fresh = 'catcher stopped · notes will download';
      }
    }, 15000);
  }

  // The canvas keeps its pixels only until the browser presents them, so
  // draw and copy in one go. The strip below the picture says where.
  function picture(f, caption) {
    redraw();
    // 1920 across is enough to judge a view and keeps a note under a megabyte.
    const scale = Math.min(1, 1920 / view.width),
      w = Math.round(view.width * scale),
      h = Math.round(view.height * scale),
      band = Math.round(Math.max(44, h * 0.07));
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h + band;
    const g = sheet.getContext('2d');
    g.drawImage(view, 0, 0, w, h);
    g.strokeStyle = '#fff';
    g.globalAlpha = 0.75;
    g.lineWidth = Math.max(1, w / 900);
    g.beginPath();
    g.arc(w / 2, h / 2, w / 170, 0, 6.3);
    g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = '#16150f';
    g.fillRect(0, h, w, band);
    g.font = '500 ' + Math.round(band * 0.29) + 'px ui-monospace, Menlo, Consolas, monospace';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff6dc';
    g.fillText(where(f) + ' · built ' + built, band * 0.35, h + band * 0.3, w - band * 0.7);
    g.fillStyle = '#ffcb54';
    g.fillText(caption, band * 0.35, h + band * 0.72, w - band * 0.7);
    return sheet.toDataURL('image/jpeg', 0.9);
  }

  function page(f, id, name, text) {
    const lines = text.trim().split('\n');
    const retake = {
      name: 'note-' + id,
      x: +f.x.toFixed(3),
      z: +f.z.toFixed(3),
      yaw: +f.yaw.toFixed(3),
      pitch: +f.pitch.toFixed(3),
      n: f.n,
      level: +f.y.toFixed(3),
      t: +f.clock.toFixed(1),
    };
    return [
      '# ' + (lines[0] || 'A view, no words'),
      '',
      ...lines.slice(1),
      lines.length > 1 ? '' : null,
      '![The view](' + name + '.jpg)',
      '',
      '- **Kind:** ' + kind,
      '- **Filed:** ' + id.replace(/(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)/, '$1-$2-$3 $4:$5:$6') + ', build ' + built,
      '- **Place:** ' + f.place + ', at ' + f.size,
      '- **Feet:** x ' + fixed(f.x) + ', y ' + fixed(f.y) + ', z ' + fixed(f.z),
      '- **Facing:** ' + facing(f.yaw) + ' (yaw ' + fixed(f.yaw) + '), pitch ' + fixed(f.pitch),
      f.at ? '- **Looking at:** x ' + fixed(f.at[0]) + ', y ' + fixed(f.at[1]) + ', z ' + fixed(f.at[2]) + ', ' + fixed(f.at[3], 2) + ' m away' : null,
      '- **Round:** ' + f.mode + ', Sal is "' + f.hide + '", ' + f.search + ' searched, ' + f.hints + ' hints' + (f.won ? ', found' : ''),
      '- **Street clock:** ' + fixed(f.clock, 1) + ' s',
      '- **Settings:** sound ' + (f.sound ? 'on' : 'off') + ', street motion ' + (f.motion ? 'on' : 'off') + ', close focus ' + (f.focus ? 'on' : 'off') + ', picture quality ' + fixed(f.quality, 2) + (f.climbing ? ', climbing' : ''),
      // Each sound that reaches the listener: its name, the room it is made in, its level and its tone ceiling.
      f.sound ? '- **Heard:** ' + (f.heard.length ? f.heard.map(([key, room, gain, lp]) => key + ' (' + room + ') ' + gain + ' under ' + lp + ' Hz').join(', ') : 'nothing') : null,
      '- **Screen:** ' + innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '×, picture ' + view.width + ' × ' + view.height + ', ' + hud.dataset.fps + ' fps',
      '- **Browser:** ' + navigator.userAgent,
      '- **Retake:** `' + JSON.stringify(retake) + '`',
      faults.length ? '\n## Faults on the console\n\n' + faults.map((x) => '- ' + x).join('\n') : null,
      '',
    ]
      .filter((x) => x !== null)
      .join('\n');
  }

  function download(name, type, data) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  }
  async function file(f, image, text) {
    const d = new Date();
    const id = '' + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + '-' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds());
    const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-').slice(0, 40);
    const name = [id, text.trim() ? kind : 'view', slug].filter(Boolean).join('-').replace(/-$/, '');
    const note = { name, image, page: page(f, id, name, text) };
    if (catcher)
      try {
        const answer = await (
          await fetch('/note', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ token: catcher.token, ...note }),
          })
        ).json();
        if (answer.ok) return 'Filed in ' + answer.file;
      } catch {
        // The catcher has gone. Keep the note anyway.
      }
    download(name + '.jpg', 'image/jpeg', Uint8Array.from(atob(image.split(',')[1]), (c) => c.charCodeAt(0)));
    // Some browsers drop the second of two downloads begun at once.
    await new Promise((done) => setTimeout(done, 350));
    download(name + '.md', 'text/markdown', note.page);
    return 'Downloaded ' + name + ' (.md and .jpg)';
  }

  const told = (done) => say(done, 3200);
  const failed = (err) => say('That note could not be saved: ' + err.message, 5200);
  function open(quick) {
    if (box.open || pending) return;
    const f = facts(true);
    if (quick) {
      const image = picture(f, 'A view, no words');
      file(f, image, '').then(told, failed);
      return;
    }
    pending = { f, was: held() };
    hold(true);
    box.querySelector('img').src = picture(f, '');
    box.querySelector('.where').textContent = where(f) + (f.at ? ' · looking at ' + fixed(f.at[0], 2) + ', ' + fixed(f.at[1], 2) + ', ' + fixed(f.at[2], 2) : '');
    box.querySelector('.to').textContent = catcher ? 'Files in ' + catcher.folder + '/' : 'Downloads as .md and .jpg';
    words.value = '';
    choose('issue');
    box.showModal();
    words.focus();
  }
  function close() {
    const { was } = pending;
    pending = null;
    if (box.open) box.close();
    if (!was) hold(false);
  }
  box.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  box.onclick = (e) => {
    const k = e.target.closest('[data-kind]')?.dataset.kind;
    if (k) {
      choose(k);
      words.focus();
    }
  };
  box.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Tab') {
      e.preventDefault();
      choose(kinds[(kinds.indexOf(kind) + (e.shiftKey ? kinds.length - 1 : 1)) % kinds.length]);
    } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      const { f } = pending,
        text = words.value;
      // The picture in the note carries its first line as a caption.
      const image = picture(f, kind + (text.trim() ? ': ' + text.trim().split('\n')[0] : ''));
      close();
      file(f, image, text).then(told, failed);
    }
  });
  hud.querySelector('button').onclick = (e) => {
    e.currentTarget.blur();
    open(false);
  };
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyB' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (box.open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault();
    open(e.shiftKey);
  });
  return { open };
}
