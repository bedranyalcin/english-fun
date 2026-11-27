'use strict';
/* ====================================================================
   OYUNLAR
   Her oyun:  Games.ad({ pool, stage, progress(f), hearts(n), exam, finish(sonuc) })
   sonuc = { score, total, wrong?:[kelimeler], early?:bool }
==================================================================== */
const Games = {};

/* Yanlış şık seçici: aynı kategoriden n-mix, farklı kategoriden mix tane */
function distract(w, n, mix) {
  const same  = shuffle(WORDS.filter(x => x.id !== w.id && x.cat === w.cat && x.tr !== w.tr));
  const other = shuffle(WORDS.filter(x => x.cat !== w.cat && x.tr !== w.tr));
  const k = Math.min(mix, other.length);
  return shuffle([...same.slice(0, n - k), ...other.slice(0, k)]);
}
const wordOf = id => WORD_BY_ID[id];

/* ---------------------------- 1) TANIŞ ---------------------------- */
Games.learn = c => {
  const ws = c.pool; let i = 0;
  const draw = () => {
    const w = ws[i]; Store.seen(w.id); c.progress(i / ws.length);
    c.stage.innerHTML = `
      <div class="card learn pop">
        <div class="art">${Art(w)}</div>
        <div class="en">${esc(w.en)}</div>
        <div class="tr">${esc(w.tr)}</div>
        <button class="btn say" id="say">🔊 Dinle</button>
      </div>
      <div class="row nav">
        <button class="btn ghost" id="prev" ${i ? '' : 'disabled'}>◀</button>
        <div class="count">${i + 1} / ${ws.length}</div>
        <button class="btn primary" id="next">${i === ws.length - 1 ? 'Bitti ✓' : '▶'}</button>
      </div>
      <div class="hint">İngilizceyi yüksek sesle tekrar et!</div>`;
    $('#say').onclick = () => Say.say(w.en);
    $('#prev').onclick = () => { Snd.tap(); i--; draw(); };
    $('#next').onclick = () => { Snd.tap(); if (i === ws.length - 1) return c.finish({ score: ws.length, total: ws.length }); i++; draw(); };
    Say.say(w.en);
  };
  draw();
};

/* --------------------------- 2) EŞLEŞTİR -------------------------- */
Games.match = c => {
  const ws = shuffle(c.pool), rounds = [];
  for (let i = 0; i < ws.length; i += 5) rounds.push(ws.slice(i, i + 5));
  if (rounds.length > 1 && rounds[rounds.length - 1].length < 3) rounds[rounds.length - 2].push(...rounds.pop());
  let r = 0, done = 0, score = 0; const missed = new Set();

  const round = () => {
    if (r >= rounds.length) return c.finish({ score, total: ws.length });
    const rw = rounds[r]; let left = rw.length, sel = null;
    const btn = (w, side) => `<button class="mt" data-id="${w.id}" data-side="${side}">${esc(side === 'e' ? w.en : w.tr)}</button>`;
    c.progress(done / ws.length);
    c.stage.innerHTML = `<div class="prompt">Eşleşenleri bul!</div>
      <div class="cols"><div class="col">${shuffle(rw).map(w => btn(w, 'e')).join('')}</div>
      <div class="col">${shuffle(rw).map(w => btn(w, 't')).join('')}</div></div>`;
    $$('.mt', c.stage).forEach(b => b.onclick = () => {
      if (b.classList.contains('gone')) return;
      if (b.dataset.side === 'e') Say.say(wordOf(b.dataset.id).en);
      if (!sel || sel.dataset.side === b.dataset.side) {
        if (sel) sel.classList.remove('sel');
        sel = b; b.classList.add('sel'); Snd.tap(); return;
      }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.id === b.dataset.id) {
        const id = b.dataset.id;
        [a, b].forEach(x => x.classList.add('ok', 'gone'));
        Snd.ok();
        if (!missed.has(id)) { score++; Store.answer(id, true); }
        left--; done++; c.progress(done / ws.length);
        if (!left) { r++; setTimeout(round, 700); }
      } else {
        Snd.bad();
        [a, b].forEach(x => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 450); });
        [a.dataset.id, b.dataset.id].forEach(id => { if (!missed.has(id)) { missed.add(id); Store.answer(id, false); } });
      }
    });
  };
  round();
};

/* ------------------------- 3) DİNLE & BUL ------------------------- */
Games.listen = c => {
  const qs = shuffle(c.pool); let i = 0, score = 0;
  const q = () => {
    if (i >= qs.length) return c.finish({ score, total: qs.length });
    c.progress(i / qs.length);
    const w = qs[i]; let miss = false, lock = false;
    const opts = shuffle([w, ...distract(w, 3, 0)]);
    c.stage.innerHTML = `<div class="prompt">Duyduğun kelimeyi bul!</div>
      <button class="speaker" id="spk" aria-label="Dinle">🔊</button>
      <div class="grid2">${opts.map(o => `<button class="opt pic" data-id="${o.id}">${Art(o)}</button>`).join('')}</div>
      <div class="cap" id="cap">&nbsp;</div>`;
    $('#spk').onclick = () => Say.say(w.en);
    setTimeout(() => Say.say(w.en), 250);
    $$('.opt', c.stage).forEach(b => b.onclick = () => {
      if (lock || b.disabled) return;
      if (b.dataset.id === w.id) {
        lock = true; b.classList.add('right'); Snd.ok();
        if (!miss) { score++; Store.answer(w.id, true); }
        $('#cap').innerHTML = `<b>${esc(w.en)}</b> = ${esc(w.tr)}`;
        setTimeout(() => { i++; q(); }, 1100);
      } else {
        b.classList.add('wrong'); b.disabled = true; Snd.bad();
        if (!miss) { miss = true; Store.answer(w.id, false); }
      }
    });
  };
  q();
};

/* --------------------------- 4) HARF AVI -------------------------- */
Games.spell = c => {
  const qs = shuffle(c.pool); let i = 0, score = 0;
  const q = () => {
    if (i >= qs.length) return c.finish({ score, total: qs.length });
    c.progress(i / qs.length);
    const w = qs[i], target = w.en.replace(/ /g, '');
    const tiles = target.split('').map(ch => ({ ch, used: -1 }));
    let order = shuffle(tiles.map((_, k) => k));
    for (let t = 0; t < 8 && target.length > 2 && order.map(k => tiles[k].ch).join('') === target; t++) order = shuffle(order);
    const slots = Array(target.length).fill(-1);
    let miss = false, hinted = false, lock = false, p = 0;

    const slotHTML = w.en.split(' ').map(g => `<div class="wgroup">${[...g].map(() => `<button class="slot" data-s="${p++}"></button>`).join('')}</div>`).join('');
    c.stage.innerHTML = `<div class="prompt">Kelimeyi harflerle kur!</div>
      <div class="art xl">${Art(w)}</div>
      <div class="trw">${esc(w.tr)} <button class="mini" id="spk" aria-label="Dinle">🔊</button></div>
      <div class="slots">${slotHTML}</div>
      <div class="tiles">${order.map(k => `<button class="tile" data-t="${k}">${esc(tiles[k].ch)}</button>`).join('')}</div>
      <div class="row"><button class="btn ghost" id="hint">💡 İpucu</button><button class="btn ghost" id="clr">↺ Temizle</button></div>
      <div class="cap" id="cap">&nbsp;</div>`;
    const slotEls = $$('.slot', c.stage), tileEls = $$('.tile', c.stage);

    const refresh = () => {
      slotEls.forEach((s, k) => { s.textContent = slots[k] >= 0 ? tiles[slots[k]].ch : ''; s.classList.toggle('filled', slots[k] >= 0); });
      tileEls.forEach(t => t.classList.toggle('used', tiles[+t.dataset.t].used >= 0));
    };
    const place = t => {
      const s = slots.indexOf(-1); if (s < 0 || tiles[t].used >= 0) return;
      slots[s] = t; tiles[t].used = s; Snd.tap(); refresh();
      if (slots.every(v => v >= 0)) check();
    };
    const clear = () => { slots.fill(-1); tiles.forEach(t => t.used = -1); refresh(); };
    const check = () => {
      lock = true;
      if (slots.map(t => tiles[t].ch).join('') === target) {
        slotEls.forEach(s => s.classList.add('right')); Snd.ok();
        if (!miss && !hinted) { score++; Store.answer(w.id, true); }
        else if (!miss) Store.answer(w.id, false);
        $('#cap').innerHTML = `<b>${esc(w.en)}</b> = ${esc(w.tr)}`;
        Say.say(w.en);
        setTimeout(() => { i++; q(); }, 1300);
      } else {
        Snd.bad(); slotEls.forEach(s => s.classList.add('wrong'));
        if (!miss) { miss = true; Store.answer(w.id, false); }
        setTimeout(() => { slotEls.forEach(s => s.classList.remove('wrong')); clear(); lock = false; }, 650);
      }
    };
    tileEls.forEach(t => t.onclick = () => { if (!lock) place(+t.dataset.t); });
    slotEls.forEach((s, k) => s.onclick = () => { if (lock || slots[k] < 0) return; tiles[slots[k]].used = -1; slots[k] = -1; Snd.tap(); refresh(); });
    $('#clr').onclick = () => { if (!lock) clear(); };
    $('#spk').onclick = () => Say.say(w.en);
    $('#hint').onclick = () => {
      if (lock) return;
      const s = slots.indexOf(-1); if (s < 0) return;
      const t = tiles.findIndex(tl => tl.used < 0 && tl.ch === target[s]);
      if (t >= 0) { hinted = true; place(t); }
    };
  };
  q();
};

/* ------------------------- 5) BALON PATLAT ------------------------ */
Games.balloon = c => {
  const qs = shuffle(c.pool); let i = 0, score = 0, lives = 3, token = 0;
  c.hearts(lives);
  const COLS = ['#ff6b6b', '#4dabf7', '#51cf66', '#ffa94d', '#cc5de8', '#ff8787'];

  const end = () => c.finish({ score, total: qs.length, early: true });
  const next = () => { i++; q(); };

  const q = () => {
    if (i >= qs.length) return c.finish({ score, total: qs.length });
    const my = ++token, w = qs[i]; let miss = false, busy = false;
    c.progress(i / qs.length);
    const opts = shuffle([w, ...distract(w, 3, 1)]);
    c.stage.innerHTML = `<div class="prompt xl"><button class="mini" id="spk" aria-label="Dinle">🔊</button> <b>${esc(w.en)}</b></div>
      <div class="sky" id="sky"></div><div class="cap" id="cap">&nbsp;</div>`;
    const sky = $('#sky');
    sky.style.setProperty('--h', sky.clientHeight + 'px');
    $('#spk').onclick = () => Say.say(w.en);
    Say.say(w.en);

    const lose = () => {
      lives--; c.hearts(lives); Snd.bad();
      if (!miss) { miss = true; Store.answer(w.id, false); }
    };
    opts.forEach((o, k) => {
      const b = el(`<button class="balloon" style="left:${k * 25 + 1}%;--t:${(10 + Math.random() * 3).toFixed(1)}s;animation-delay:${(Math.random() * 1.2).toFixed(2)}s;background:${COLS[(i + k) % COLS.length]}">${esc(o.tr)}</button>`);
      const isRight = o.id === w.id;
      b.onclick = () => {
        if (busy || b.dataset.gone) return;
        if (isRight) {
          busy = true; b.classList.add('popped'); Snd.pop();
          if (!miss) { score++; Store.answer(w.id, true); }
          $('#cap').innerHTML = `<b>${esc(w.en)}</b> = ${esc(w.tr)}`;
          $$('.balloon', sky).forEach(x => { if (x !== b) x.classList.add('popped'); });
          setTimeout(() => { if (my === token) next(); }, 900);
        } else {
          b.dataset.gone = '1'; b.classList.add('popped'); lose();
          if (lives <= 0) { busy = true; setTimeout(end, 700); }
        }
      };
      if (isRight) b.addEventListener('animationend', e => {
        if (e.animationName !== 'rise' || busy || my !== token) return;
        busy = true; lose();
        $('#cap').innerHTML = `Doğrusu: <b>${esc(w.en)}</b> = ${esc(w.tr)}`;
        setTimeout(() => { if (my !== token) return; lives <= 0 ? end() : next(); }, 1400);
      });
      sky.appendChild(b);
    });
  };
  q();
};

/* ------------------------ 6) SINAV (a-b-c-d) ----------------------- */
Games.quiz = c => {
  const exam = !!c.exam, L = 'abcd';
  const qs = shuffle(c.pool).map(w => ({ w, opts: shuffle([w, ...distract(w, 3, 1)]), pick: -1, locked: false }));
  let i = 0;
  const right = q => q.opts.findIndex(o => o.id === q.w.id);

  const finish = () => {
    let score = 0; const wrong = [];
    qs.forEach(q => {
      const ok = q.pick === right(q);
      if (ok) score++; else wrong.push(q.w);
      if (exam) Store.answer(q.w.id, ok);   // geri bildirimli modda zaten kaydedildi
    });
    c.finish({ score, total: qs.length, wrong });
  };

  const draw = () => {
    const q = qs[i], w = q.w;
    c.progress(i / qs.length);
    const cls = k => exam ? (q.pick === k ? 'sel' : '')
      : (q.locked ? (k === right(q) ? 'right' : (k === q.pick ? 'wrong' : '')) : '');
    const answered = qs.filter(x => x.pick >= 0).length;
    c.stage.innerHTML = `
      <div class="qno">${exam ? 'Sınav' : 'Soru'} · ${i + 1} / ${qs.length}</div>
      <div class="qword"><span>${i + 1}- ${esc(w.en)}</span><button class="mini" id="spk" aria-label="Dinle">🔊</button></div>
      <div class="opts">${q.opts.map((o, k) => `<button class="opt txt ${cls(k)}" data-k="${k}">${L[k]}) ${esc(o.tr)}</button>`).join('')}</div>
      ${exam ? `
        <div class="dots">${qs.map((x, k) => `<button class="dot ${x.pick >= 0 ? 'done' : ''} ${k === i ? 'cur' : ''}" data-j="${k}">${k + 1}</button>`).join('')}</div>
        <div class="row nav">
          <button class="btn ghost" id="prev" ${i ? '' : 'disabled'}>◀</button>
          <button class="btn primary" id="fin">Sınavı Bitir (${answered}/${qs.length})</button>
          <button class="btn ghost" id="next" ${i < qs.length - 1 ? '' : 'disabled'}>▶</button>
        </div>`
        : (q.locked && right(q) !== q.pick ? `<div class="cap"><b>${esc(w.en)}</b> = ${esc(w.tr)}</div><button class="btn primary" id="nx">Devam ▶</button>` : '<div class="cap">&nbsp;</div>')}`;

    $('#spk').onclick = () => Say.say(w.en);
    $$('.opt', c.stage).forEach(b => b.onclick = () => {
      if (!exam && q.locked) return;
      q.pick = +b.dataset.k; Snd.tap();
      if (exam) { draw(); return; }
      q.locked = true;
      const ok = q.pick === right(q);
      Store.answer(w.id, ok);
      ok ? Snd.ok() : Snd.bad();
      draw();
      if (ok) setTimeout(() => { if (qs[i] === q) advance(); }, 800);
    });
    if (exam) {
      $$('.dot', c.stage).forEach(d => d.onclick = () => { i = +d.dataset.j; draw(); });
      $('#prev').onclick = () => { i--; draw(); };
      $('#next').onclick = () => { i++; draw(); };
      $('#fin').onclick = () => {
        const left = qs.length - qs.filter(x => x.pick >= 0).length;
        if (left && !confirm(left + ' soru boş. Yine de bitirilsin mi?')) return;
        finish();
      };
    } else if ($('#nx')) $('#nx').onclick = advance;
  };
  const advance = () => { if (i >= qs.length - 1) return finish(); i++; draw(); };
  draw();
};
