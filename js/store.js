'use strict';
/* ---------- küçük yardımcılar ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- ilerleme kaydı (localStorage) ---------- */
const BADGES = {
  first:    { i: '🌱', n: 'İlk Adım',            d: 'İlk oyunu bitir' },
  streak3:  { i: '🔥', n: '3 Gün Seri',          d: 'Üst üste 3 gün çalış' },
  streak7:  { i: '🌟', n: '7 Gün Seri',          d: 'Üst üste 7 gün çalış' },
  star3:    { i: '🥇', n: 'Üç Yıldız',           d: 'Bir oyundan 3 yıldız al' },
  master30: { i: '🧠', n: 'Kelime Ustası',       d: '30 kelimeyi öğren' },
  exam20:   { i: '📝', n: 'Sınav Yıldızı',       d: 'Sınav provasında 20+ doğru' },
  exam25:   { i: '👑', n: 'Tam Puan!',           d: 'Sınav provasında 25/25' }
};

const Store = (() => {
  const KEY = 'eylul-eng-v1';
  let d;
  const def = () => ({ name: 'Eylül', xp: 0, streak: 0, lastDay: '', words: {}, acts: {}, sound: true, speak: true,
                       daily: { day: '', done: 0 }, exam: { best: 0, tries: 0 }, badges: {} });
  const dayStr = dt => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  const today = () => dayStr(new Date());
  const yesterday = () => { const t = new Date(); t.setDate(t.getDate() - 1); return dayStr(t); };

  function load() {
    try { d = Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { d = def(); }
    checkDay();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* özel mod vb. */ } }
  function checkDay() {
    if (d.daily.day !== today()) { d.daily = { day: today(), done: 0 }; save(); }
    if (d.lastDay && d.lastDay !== today() && d.lastDay !== yesterday() && d.streak) { d.streak = 0; save(); }
  }

  return {
    get d() { return d; },
    load, save, checkDay,
    reset() { d = def(); save(); },
    /* Kelime kaydı: box 0-5 (Leitner kutusu). 3+ = öğrenildi */
    w(id) { return d.words[id] || (d.words[id] = { box: 0, seen: 0, ok: 0, bad: 0 }); },
    seen(id) { this.w(id).seen++; save(); },
    answer(id, ok) {
      const r = this.w(id); r.seen++;
      if (ok) { r.ok++; r.box = Math.min(5, r.box + 1); d.xp += 10; this.gained += 10; }
      else { r.bad++; r.box = Math.max(0, r.box - 2); }
      save();
    },
    gained: 0,
    addXp(n) { d.xp += n; this.gained += n; save(); },
    learned() { return WORDS.filter(w => this.w(w.id).box >= 3).length; },
    touch() {
      if (d.lastDay !== today()) {
        d.streak = d.lastDay === yesterday() ? d.streak + 1 : 1;
        d.lastDay = today();
      }
      d.daily.done++; save();
    },
    setAct(pool, act, stars) {
      const k = pool + ':' + act;
      d.acts[k] = Math.max(d.acts[k] || 0, stars); save();
    },
    stars(pool, act) { return d.acts[pool + ':' + act] || 0; },
    badge(id) { if (d.badges[id]) return false; d.badges[id] = today(); save(); return true; }
  };
})();

/* ---------- ses efektleri (WebAudio) ---------- */
const Snd = (() => {
  let ctx;
  const ensure = () => {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function play(notes, type = 'sine', vol = 0.18) {
    if (!Store.d.sound) return;
    const c = ensure(); if (!c) return;
    notes.forEach(([f, t, dur]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f;
      const t0 = c.currentTime + t;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.05);
    });
  }
  return {
    unlock: ensure,
    ok:  () => play([[660, 0, .12], [880, .1, .2]]),
    bad: () => play([[240, 0, .16], [180, .14, .24]], 'sawtooth', .1),
    pop: () => play([[520, 0, .06], [980, .04, .09]], 'triangle', .22),
    tap: () => play([[600, 0, .04]], 'sine', .08),
    win: () => play([[523, 0, .14], [659, .13, .14], [784, .26, .14], [1047, .39, .35]])
  };
})();

/* ---------- İngilizce sesli okuma ---------- */
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const Say = {
  voice: null, voices: 0, cur: null, started: false, err: '', warned: false,
  init() {
    /* iOS Safari 16.4+: sesi "medya" sayarak yan sessiz düğmesini yok say */
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* geç */ }
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      this.voices = vs.length;
      this.voice = vs.find(v => /en[-_]US/i.test(v.lang) && /(Google|Samantha|Natural|Aria|Jenny)/i.test(v.name))
        || vs.find(v => /en[-_]US/i.test(v.lang)) || vs[0] || null;
    };
    pick(); speechSynthesis.onvoiceschanged = pick;
    /* iOS: ilk dokunuşta konuşma motorunu "uyandır" (sessiz boş cümle) */
    const warm = () => {
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* geç */ }
      ['touchend', 'click'].forEach(ev => document.removeEventListener(ev, warm, true));
    };
    ['touchend', 'click'].forEach(ev => document.addEventListener(ev, warm, true));
  },
  say(text, onResult) {
    if (!Store.d.speak || !('speechSynthesis' in window)) { if (onResult) onResult(false, 'desteklenmiyor'); return; }
    try {
      const ss = speechSynthesis;
      if (ss.speaking || ss.pending) ss.cancel();   // iOS'ta boşken cancel() konuşmayı yutabiliyor
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.8; u.pitch = 1;
      if (this.voice && !IS_IOS) u.voice = this.voice;  // iOS'ta sistem varsayılanı daha güvenilir
      this.started = false; this.err = '';
      u.onstart = () => { this.started = true; };
      u.onerror = e => { this.err = e.error || 'hata'; };
      this.cur = u;                                  // çöp toplayıcı yutmasın
      ss.resume();
      ss.speak(u);
      setTimeout(() => {
        if (onResult) onResult(this.started, this.err);
        else if (!this.started && !this.warned) {
          this.warned = true;
          toast('🔇 Ses gelmiyorsa: telefonun yan sessiz düğmesini kapat ve ses seviyesini aç');
        }
      }, 1500);
    } catch (e) { if (onResult) onResult(false, String(e)); }
  }
};

/* ---------- konfeti ---------- */
function confetti(n = 42) {
  const fx = $('#fx'); if (!fx) return;
  const cols = ['#ff6b6b', '#ffd54a', '#51cf66', '#4dabf7', '#cc5de8', '#ffa94d'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.6}s;transform:rotate(${Math.random() * 360}deg)`;
    fx.appendChild(p);
    setTimeout(() => p.remove(), 4200);
  }
}

function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 3200);
}
