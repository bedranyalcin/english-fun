'use strict';
/* ====================================================================
   EKRANLAR, YÖNLENDİRME, İLERLEME
==================================================================== */
const App = {
  root: null,
  dyn: { review: [], wrong: [] },     // dinamik kelime havuzları (id listesi)
  installEvt: null,

  init() {
    Store.load(); Say.init();
    this.root = $('#app');
    this.root.addEventListener('click', e => {
      const t = e.target.closest('[data-go]');
      if (t) { Snd.unlock(); Snd.tap(); this.go(t.dataset.go); }
    });
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.installEvt = e; });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
    this.home();
  },

  go(s) {
    const [a, b, c] = s.split(':');
    if (a === 'home') this.home();
    else if (a === 'settings') this.settings();
    else if (a === 'level') this.level(b);
    else if (a === 'run') this.run(b, c);
    else if (a === 'exam') this.exam();
    else if (a === 'review') { this.dyn.review = this.weakest(10).map(w => w.id); this.level('review'); }
    else if (a === 'wrong') this.level('wrong');
  },

  /* ---- havuzlar ---- */
  poolWords(id) {
    const L = LEVELS.find(l => l.id === id);
    if (L) return L.words;
    if (id === 'review' || id === 'wrong') return this.dyn[id].map(x => WORD_BY_ID[x]);
    if (id === 'exam') return this.dyn.exam.map(x => WORD_BY_ID[x]);
    return [];
  },
  /* Günün tekrarı: önce yanlış/zayıf, sonra hiç görülmemiş, sonra bilinenler */
  weakest(n) {
    const score = w => { const r = Store.w(w.id); return (r.seen === 0 ? 2.5 : r.box) + Math.random() * 0.9; };
    return WORDS.slice().sort((a, b) => score(a) - score(b)).slice(0, n);
  },

  /* ---- ANA SAYFA ---- */
  home() {
    Store.checkDay();
    const d = Store.d, goal = 3, done = Math.min(goal, d.daily.done);
    const learned = Store.learned();
    const levels = LEVELS.map(L => {
      const mastered = L.words.filter(w => Store.w(w.id).box >= 3).length;
      const star = Store.stars(L.id, 'quiz');
      const dots = ACTS.map(a => `<i class="${Store.stars(L.id, a.k) ? 'on' : ''}"></i>`).join('');
      return `<button class="lvl" data-go="level:${L.id}" style="--c:${L.color}">
        <span class="lic">${L.icon}</span>
        <span class="lmid"><b>${L.name}</b><small>${mastered}/10 kelime öğrenildi</small><span class="dots6">${dots}</span></span>
        <span class="lst">${'★'.repeat(star)}${'☆'.repeat(3 - star)}</span></button>`;
    }).join('');
    const badges = Object.entries(BADGES).map(([k, b]) => `<span class="bdg ${d.badges[k] ? 'on' : ''}" title="${b.n}: ${b.d}">${b.i}</span>`).join('');

    this.root.innerHTML = `<div class="wrap">
      <header class="hero"><div class="mascot">🦊</div>
        <div><div class="hello">Merhaba ${esc(d.name)}!</div><div class="sub">Bugün hangi kelimeleri öğrenelim?</div></div></header>
      <div class="chips"><span class="chip">⭐ ${d.xp} XP</span><span class="chip">🔥 ${d.streak} gün</span><span class="chip">📚 ${learned}/${WORDS.length}</span></div>
      <div class="goal"><div class="gtxt">Bugünün görevi: <b>${done}/${goal}</b> oyun ${done >= goal ? '🎉' : ''}</div>
        <div class="gbar"><i style="width:${done / goal * 100}%"></i></div></div>
      <button class="cta review" data-go="review"><span>🔁</span><span><b>Günün Tekrarı</b><small>Seni en çok zorlayan 10 kelime</small></span></button>
      <h3>Macera Yolu</h3>
      <div class="levels">${levels}</div>
      <button class="cta exam" data-go="exam"><span>📝</span><span><b>Sınav Provası</b><small>25 soru · gerçek sınav gibi${d.exam.tries ? ' · en iyi ' + d.exam.best + '/25' : ''}</small></span></button>
      <h3>Rozetler</h3><div class="badges">${badges}</div>
      <footer><button class="link" data-go="settings">⚙️ Ayarlar &amp; Ebeveyn</button></footer>
    </div>`;
  },

  /* ---- SEVİYE / HAVUZ EKRANI ---- */
  level(id) {
    const L = LEVELS.find(l => l.id === id);
    const meta = L || (id === 'review' ? { name: 'Günün Tekrarı', icon: '🔁', color: '#6c5ce7' } : { name: 'Yanlışlarım', icon: '🎯', color: '#ff6b6b' });
    const ws = this.poolWords(id);
    const chips = ws.map(w => `<button class="wchip" data-say="${esc(w.en)}"><b>${esc(w.en)}</b><small>${esc(w.tr)}</small></button>`).join('');
    const acts = ACTS.map(a => {
      const s = Store.stars(id, a.k);
      return `<button class="act" data-go="run:${id}:${a.k}"><span class="aic">${a.icon}</span>
        <span class="amid"><b>${a.name}</b><small>${a.desc}</small></span>
        <span class="ast ${s ? 'on' : ''}">${s ? '★'.repeat(s) : '▶'}</span></button>`;
    }).join('');
    this.root.innerHTML = `<div class="wrap" style="--c:${meta.color}">
      <div class="bar2"><button class="btn ghost" data-go="home">← Geri</button></div>
      <div class="ltitle"><span>${meta.icon}</span><h2>${meta.name}</h2></div>
      <div class="wchips">${chips}</div>
      <h3>Etkinlikler</h3><div class="acts">${acts}</div></div>`;
    $$('.wchip', this.root).forEach(b => b.onclick = () => { Snd.unlock(); Say.say(b.dataset.say); });
  },

  /* ---- OYUN ÇALIŞTIR ---- */
  exam() {
    this.dyn.exam = shuffle(WORDS).slice(0, 25).map(w => w.id);
    this.run('exam', 'quiz', { exam: true });
  },
  run(poolId, act, opts = {}) {
    Snd.unlock();
    const pool = this.poolWords(poolId);
    Store.gained = 0;
    const title = (ACTS.find(a => a.k === act) || {}).name || '';
    this.root.innerHTML = `<div class="game"><div class="top"><button class="btn-icon" id="quit" aria-label="Çık">✕</button>
      <div class="pbar"><i id="pfill"></i></div><div class="hearts" id="hearts"></div></div>
      <div class="stage" id="stage"></div></div>`;
    $('#quit').onclick = () => { if (confirm('Oyundan çıkılsın mı?')) { speechSynthesis && speechSynthesis.cancel(); this.back(poolId); } };
    const ctx = {
      pool, stage: $('#stage'), exam: opts.exam,
      progress: f => { const p = $('#pfill'); if (p) p.style.width = Math.round(f * 100) + '%'; },
      hearts: n => { const h = $('#hearts'); if (h) h.textContent = '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, 3 - n)); },
      finish: res => this.result(poolId, act, res)
    };
    Games[act](ctx);
  },
  back(poolId) { poolId === 'exam' ? this.home() : this.level(poolId); },

  /* ---- SONUÇ ---- */
  result(poolId, act, res) {
    const { score, total } = res, ratio = total ? score / total : 0;
    const stars = act === 'learn' ? 3 : (res.early && ratio < 1 ? Math.min(2, ratio >= .8 ? 2 : ratio >= .5 ? 1 : 0) : (ratio >= 1 ? 3 : ratio >= .8 ? 2 : ratio >= .5 ? 1 : 0));
    const isExam = poolId === 'exam';
    if (stars >= 1) {
      Store.setAct(poolId, act, stars); Store.addXp(stars * 10); Store.touch();
    }
    if (isExam) { const e = Store.d.exam; e.tries++; e.best = Math.max(e.best, score); Store.save(); }

    /* rozetler */
    const got = [];
    const give = k => { if (Store.badge(k)) got.push(BADGES[k]); };
    if (stars >= 1) give('first');
    if (stars === 3) give('star3');
    if (Store.d.streak >= 3) give('streak3');
    if (Store.d.streak >= 7) give('streak7');
    if (Store.learned() >= 30) give('master30');
    if (isExam && score >= 20) give('exam20');
    if (isExam && score >= 25) give('exam25');

    const msg = res.early ? 'Canların bitti! Bir daha dene, olacak! 💪'
      : ratio >= 1 ? 'Mükemmel!! Hepsini bildin! 🎉'
      : ratio >= .8 ? 'Harika gidiyorsun! 🌟'
      : ratio >= .5 ? 'İyi iş! Biraz daha tekrar edelim 👍'
      : 'Sorun değil, tekrar edince öğrenirsin! 💪';
    if (ratio >= .8) { Snd.win(); confetti(); } else if (ratio >= .5) Snd.ok();

    const wrong = (res.wrong || []).filter(Boolean);
    const wrongHTML = wrong.length ? `<div class="wrongbox"><b>Tekrar edelim:</b>${wrong.map(w => `<span>${esc(w.en)} = ${esc(w.tr)}</span>`).join('')}</div>` : '';
    const idx = ACTS.findIndex(a => a.k === act), nextAct = !isExam && stars >= 1 && ACTS[idx + 1];
    const gained = Store.gained;

    this.root.innerHTML = `<div class="wrap result">
      <div class="mascot xl pop">${ratio >= .8 ? '🦊' : '🦊'}</div>
      <div class="rmsg">${msg}</div>
      <div class="stars">${[1, 2, 3].map(n => `<i class="${n <= stars ? 'on' : ''}" style="animation-delay:${n * .18}s">★</i>`).join('')}</div>
      <div class="rscore">${score} / ${total} doğru · +${gained} XP</div>
      ${isExam ? `<div class="rscore">En iyi: ${Store.d.exam.best} / 25</div>` : ''}
      ${wrongHTML}
      ${got.length ? `<div class="newbadge">🏅 Yeni rozet: ${got.map(b => b.i + ' ' + b.n).join(', ')}</div>` : ''}
      <div class="rbtns">
        ${nextAct ? `<button class="btn primary" data-go="run:${poolId}:${nextAct.k}">Sıradaki: ${nextAct.icon} ${nextAct.name}</button>` : ''}
        ${wrong.length > 0 ? `<button class="btn warn" id="wr">🎯 Yanlışlarımı çalış</button>` : ''}
        <button class="btn ${nextAct ? 'ghost' : 'primary'}" data-go="${isExam ? 'exam' : `run:${poolId}:${act}`}">↺ Tekrar oyna</button>
        <button class="btn ghost" data-go="${isExam ? 'home' : 'level:' + poolId}">${isExam ? 'Ana sayfa' : 'Seviyeye dön'}</button>
      </div></div>`;
    const wr = $('#wr');
    if (wr) wr.onclick = () => { this.dyn.wrong = wrong.map(w => w.id); this.level('wrong'); };
  },

  /* ---- AYARLAR / EBEVEYN ---- */
  settings() {
    const d = Store.d;
    const groups = LEVELS.map(L => `<div class="tgroup"><h4>${L.icon} ${L.name}</h4>${L.words.map(w => {
      const r = Store.w(w.id);
      return `<div class="trow"><span>${esc(w.en)} – ${esc(w.tr)}</span><span class="meter m${r.box}">${'●'.repeat(r.box)}${'○'.repeat(5 - r.box)}</span></div>`;
    }).join('')}</div>`).join('');
    this.root.innerHTML = `<div class="wrap">
      <div class="bar2"><button class="btn ghost" data-go="home">← Geri</button></div>
      <h2>Ayarlar &amp; Ebeveyn</h2>
      <label class="set">Çocuğun adı <input id="nm" value="${esc(d.name)}" maxlength="20"></label>
      <label class="set chk"><input type="checkbox" id="sn" ${d.sound ? 'checked' : ''}> Ses efektleri</label>
      <label class="set chk"><input type="checkbox" id="sp" ${d.speak ? 'checked' : ''}> İngilizce sesli okuma</label>
      <button class="btn ghost" id="tst">🔊 Sesli okumayı dene</button>
      <div class="info" id="diag">Ses durumu: dene butonuna bas.</div>
      ${this.installEvt ? '<button class="btn primary" id="inst">📲 Uygulamayı telefona yükle</button>' : ''}
      <div class="info"><b>Ana ekrana ekleme:</b><br>Android (Chrome): ⋮ menü → "Ana ekrana ekle" / "Uygulamayı yükle".<br>iPhone/iPad (Safari): Paylaş ⬆️ → "Ana Ekrana Ekle".<br>Bir kez internetle açıldıktan sonra internetsiz de çalışır.</div>
      <h3>Kelime ilerlemesi</h3>
      <div class="legend">● = kaç kez üst üste doğru bildi (3 ve üstü: öğrenildi) · ${Store.learned()}/${WORDS.length} öğrenildi</div>
      ${groups}
      <button class="btn danger" id="rst">İlerlemeyi sıfırla</button></div>`;
    $('#nm').onchange = e => { d.name = e.target.value.trim() || 'Eylül'; Store.save(); };
    $('#sn').onchange = e => { d.sound = e.target.checked; Store.save(); };
    $('#sp').onchange = e => { d.speak = e.target.checked; Store.save(); };
    $('#tst').onclick = () => {
      const dg = $('#diag'); dg.textContent = 'Deneniyor…';
      Say.say('Hello! Let us learn English.', (ok, err) => {
        dg.innerHTML = (ok ? '✅ Ses başladı.' : '❌ Ses başlamadı' + (err ? ' (' + esc(err) + ')' : '') + '. Telefonun yan sessiz düğmesini kapat, ses seviyesini aç, Safari\'yi tamamen kapatıp yeniden aç.')
          + '<br><small>İngilizce ses sayısı: ' + Say.voices + (Say.voice ? ' · ' + esc(Say.voice.name) : '') + ' · ' + (IS_IOS ? 'iOS' : 'diğer') + '</small>';
      });
    };
    const inst = $('#inst'); if (inst) inst.onclick = () => { this.installEvt.prompt(); };
    $('#rst').onclick = () => { if (confirm('Tüm ilerleme silinecek. Emin misin?')) { Store.reset(); this.home(); } };
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
