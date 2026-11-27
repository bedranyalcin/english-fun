'use strict';
/* Emojisi olmayan nesneler için basit SVG çizimleri (viewBox 0 0 100 100) */
const ART = {
  blackboard: `<rect x="8" y="16" width="84" height="58" rx="5" fill="#2e6b4a" stroke="#a9743f" stroke-width="5"/>
    <path d="M20 34h34M20 47h52M20 60h26" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>
    <rect x="16" y="78" width="68" height="6" rx="2" fill="#a9743f"/><rect x="60" y="74" width="12" height="4" rx="1" fill="#fff"/>`,
  board: `<rect x="10" y="12" width="80" height="52" rx="4" fill="#eaf3ff" stroke="#6b7a99" stroke-width="4"/>
    <path d="M24 30h30M24 44h44" stroke="#4d7cff" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 64v22M30 90h40" stroke="#6b7a99" stroke-width="5" stroke-linecap="round"/>`,
  whiteboard: `<rect x="8" y="14" width="84" height="56" rx="4" fill="#fff" stroke="#9aa5b8" stroke-width="5"/>
    <path d="M20 30h26" stroke="#e53935" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 44h40" stroke="#2f6fed" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 58h20" stroke="#2fb344" stroke-width="4" stroke-linecap="round"/>
    <rect x="14" y="74" width="72" height="6" rx="2" fill="#9aa5b8"/><rect x="58" y="70" width="14" height="5" rx="2" fill="#2f6fed"/>`,
  smartboard: `<rect x="8" y="10" width="84" height="58" rx="5" fill="#1b2a49" stroke="#5c6b8f" stroke-width="4"/>
    <circle cx="30" cy="32" r="9" fill="#4dd0e1"/><rect x="46" y="24" width="30" height="16" rx="3" fill="#ffd54a"/>
    <path d="M20 55h50" stroke="#a5b4fc" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 68v18M70 68v18M22 90h56" stroke="#5c6b8f" stroke-width="5" stroke-linecap="round"/>
    <text x="62" y="62" font-size="24">👆</text>`,
  marker: `<g transform="rotate(-35 50 50)"><rect x="20" y="40" width="60" height="20" rx="5" fill="#eceff4" stroke="#7b8699" stroke-width="3"/>
    <rect x="62" y="40" width="18" height="20" rx="4" fill="#e53935"/><path d="M20 43l-12 7 12 7z" fill="#e53935"/><rect x="36" y="46" width="18" height="8" rx="2" fill="#7b8699" opacity=".5"/></g>`,
  bookcase: `<rect x="14" y="8" width="72" height="84" rx="3" fill="#b9854a" stroke="#7a5230" stroke-width="3"/>
    <rect x="20" y="14" width="60" height="22" fill="#8a5d30"/><rect x="20" y="42" width="60" height="22" fill="#8a5d30"/><rect x="20" y="70" width="60" height="16" fill="#8a5d30"/>
    <rect x="23" y="18" width="8" height="18" fill="#e53935"/><rect x="33" y="14" width="8" height="22" fill="#2f6fed"/><rect x="43" y="20" width="8" height="16" fill="#ffd54a"/><rect x="55" y="16" width="9" height="20" fill="#2fb344"/><rect x="66" y="22" width="8" height="14" fill="#8e44ad"/>
    <rect x="23" y="48" width="9" height="16" fill="#ff8a1f"/><rect x="34" y="44" width="8" height="20" fill="#2f6fed"/><rect x="46" y="50" width="10" height="14" fill="#e53935"/><rect x="60" y="46" width="8" height="18" fill="#2fb344"/>
    <rect x="24" y="74" width="10" height="12" fill="#ffd54a"/><rect x="38" y="72" width="8" height="14" fill="#8e44ad"/><rect x="50" y="76" width="9" height="10" fill="#2f6fed"/>`,
  chalk: `<rect x="10" y="10" width="80" height="80" rx="10" fill="#2e6b4a"/>
    <g transform="rotate(-35 50 50)"><rect x="18" y="41" width="64" height="18" rx="8" fill="#fff" stroke="#cfd6e0" stroke-width="2"/><rect x="62" y="41" width="20" height="18" rx="8" fill="#f1f3f8"/></g>
    <circle cx="74" cy="78" r="2.5" fill="#fff" opacity=".7"/><circle cx="66" cy="84" r="1.8" fill="#fff" opacity=".7"/><circle cx="80" cy="84" r="1.5" fill="#fff" opacity=".7"/>`,
  colourpencil: `<g transform="rotate(-50 50 50)"><rect x="24" y="30" width="56" height="12" rx="2" fill="#e53935"/><path d="M24 30l-14 6 14 6z" fill="#f2c88f"/><path d="M10 36l5-2v4z" fill="#e53935"/></g>
    <g transform="rotate(-35 50 50)"><rect x="22" y="44" width="58" height="12" rx="2" fill="#2f6fed"/><path d="M22 44l-14 6 14 6z" fill="#f2c88f"/><path d="M8 50l5-2v4z" fill="#2f6fed"/></g>
    <g transform="rotate(-20 50 50)"><rect x="24" y="60" width="56" height="12" rx="2" fill="#2fb344"/><path d="M24 60l-14 6 14 6z" fill="#f2c88f"/><path d="M10 66l5-2v4z" fill="#2fb344"/></g>`,
  desk: `<path d="M12 36h76l-6 12H18z" fill="#d9a066" stroke="#9a6a35" stroke-width="3" stroke-linejoin="round"/>
    <rect x="22" y="48" width="4" height="36" fill="#7b8699"/><rect x="74" y="48" width="4" height="36" fill="#7b8699"/>
    <rect x="22" y="64" width="56" height="4" fill="#9aa5b8"/><rect x="30" y="76" width="40" height="8" rx="2" fill="#4dabf7"/>`,
  glue: `<rect x="38" y="8" width="24" height="16" rx="3" fill="#ff7043"/><rect x="43" y="24" width="14" height="8" fill="#ffb199"/>
    <path d="M30 34h40l6 54H24z" fill="#fff" stroke="#9aa5b8" stroke-width="3" stroke-linejoin="round"/>
    <rect x="32" y="52" width="36" height="22" rx="4" fill="#2f6fed"/><text x="50" y="68" font-size="12" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">GLUE</text>`,
  pencilcase: `<rect x="26" y="26" width="8" height="22" fill="#ffd54a" transform="rotate(-12 30 40)"/><path d="M24 22l3-8 4 8z" fill="#f2c88f" transform="rotate(-12 30 40)"/>
    <rect x="42" y="24" width="8" height="24" fill="#e53935"/><rect x="58" y="26" width="8" height="22" fill="#2f6fed" transform="rotate(10 62 40)"/>
    <rect x="8" y="42" width="84" height="36" rx="14" fill="#7e57c2"/><path d="M16 60h68" stroke="#d1c4e9" stroke-width="3" stroke-dasharray="5 3" stroke-linecap="round"/><circle cx="78" cy="60" r="5" fill="#ffd54a"/>`,
  rubber: `<g transform="rotate(-20 50 50)"><rect x="14" y="34" width="72" height="32" rx="7" fill="#ff8fb1"/><rect x="46" y="34" width="40" height="32" rx="6" fill="#3b6fd4"/><path d="M52 44h28M52 56h28" stroke="#fff" stroke-width="2" opacity=".6"/></g>`,
  sharpener: `<path d="M16 38h52l16 12-16 12H16z" fill="#42a5f5" stroke="#1976d2" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="36" cy="50" r="9" fill="#0d47a1"/><circle cx="36" cy="50" r="4" fill="#90caf9"/><rect x="52" y="45" width="14" height="10" rx="2" fill="#bbdefb"/>
    <path d="M70 76c8-4 14 0 10 6s-12 2-8-4" fill="none" stroke="#f2c88f" stroke-width="3" stroke-linecap="round"/>`,
  table: `<ellipse cx="50" cy="38" rx="42" ry="14" fill="#d9a066" stroke="#9a6a35" stroke-width="3"/>
    <rect x="22" y="44" width="5" height="40" fill="#9a6a35"/><rect x="73" y="44" width="5" height="40" fill="#9a6a35"/><rect x="44" y="50" width="5" height="34" fill="#b58250"/>`,
  tablet: `<rect x="22" y="8" width="56" height="84" rx="8" fill="#37474f"/><rect x="27" y="16" width="46" height="62" rx="3" fill="#80deea"/>
    <circle cx="40" cy="36" r="8" fill="#ffd54a"/><rect x="34" y="52" width="32" height="6" rx="3" fill="#fff" opacity=".8"/><rect x="34" y="63" width="22" height="6" rx="3" fill="#fff" opacity=".6"/><circle cx="50" cy="85" r="3" fill="#90a4ae"/>`
};

/* Bir kelimenin görselini HTML olarak döndürür */
function Art(w) {
  if (w.c) return `<span class="swatch" style="background:${w.c}"></span>`;
  if (w.n != null) return `<span class="bignum">${w.n}</span>`;
  if (w.e) return `<span class="emoji">${w.e}</span>`;
  return `<svg class="svgart" viewBox="0 0 100 100" aria-hidden="true">${ART[w.s] || ''}</svg>`;
}
