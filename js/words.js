'use strict';
/* ------------------------------------------------------------------
   KELİME LİSTESİ  (Theme-2 Word List-1)
   Yeni liste eklemek için buraya satır ekleyin; oyunlar otomatik uyum sağlar.
   W(ingilizce, türkçe, kategori, görsel)
   görsel:  {c:'#renk'} renk örneği | {n:7} büyük rakam | {e:'🎒'} emoji | {s:'anahtar'} çizim (art.js)
------------------------------------------------------------------- */
const W = (en, tr, cat, art) => Object.assign({ id: en, en, tr, cat }, art);

const WORDS = [
  /* --- Colours (10) --- */
  W('black',  'siyah',     'colour', { c: '#1f1f1f' }),
  W('blue',   'mavi',      'colour', { c: '#2f6fed' }),
  W('brown',  'kahverengi','colour', { c: '#8a5a2b' }),
  W('green',  'yeşil',     'colour', { c: '#2fb344' }),
  W('orange', 'turuncu',   'colour', { c: '#ff8a1f' }),
  W('pink',   'pembe',     'colour', { c: '#ff7ab8' }),
  W('purple', 'mor',       'colour', { c: '#8e44ad' }),
  W('red',    'kırmızı',   'colour', { c: '#e53935' }),
  W('white',  'beyaz',     'colour', { c: '#ffffff' }),
  W('yellow', 'sarı',      'colour', { c: '#ffd400' }),

  /* --- School Objects (30) --- */
  W('bag',            'çanta',        'school', { e: '🎒' }),
  W('blackboard',     'kara tahta',   'school', { s: 'blackboard' }),
  W('board',          'tahta',        'school', { s: 'board' }),
  W('board marker',   'tahta kalemi', 'school', { s: 'marker' }),
  W('book',           'kitap',        'school', { e: '📖' }),
  W('bookcase',       'kitaplık',     'school', { s: 'bookcase' }),
  W('box',            'kutu',         'school', { e: '📦' }),
  W('chair',          'sandalye',     'school', { e: '🪑' }),
  W('chalk',          'tebeşir',      'school', { s: 'chalk' }),
  W('clock',          'duvar saati',  'school', { e: '🕐' }),

  W('coloured pencil','renkli kalem', 'school', { s: 'colourpencil' }),
  W('computer',       'bilgisayar',   'school', { e: '🖥️' }),
  W('crayon',         'pastel boya',  'school', { e: '🖍️' }),
  W('desk',           'sıra',         'school', { s: 'desk' }),
  W('door',           'kapı',         'school', { e: '🚪' }),
  W('glue',           'yapıştırıcı',  'school', { s: 'glue' }),
  W('notebook',       'defter',       'school', { e: '📓' }),
  W('pencil',         'kalem',        'school', { e: '✏️' }),
  W('pencil case',    'kalem kutusu', 'school', { s: 'pencilcase' }),
  W('picture',        'resim',        'school', { e: '🖼️' }),

  W('rubber',         'silgi',        'school', { s: 'rubber' }),
  W('ruler',          'cetvel',       'school', { e: '📏' }),
  W('scissors',       'makas',        'school', { e: '✂️' }),
  W('sharpener',      'kalemtıraş',   'school', { s: 'sharpener' }),
  W('smart board',    'akıllı tahta', 'school', { s: 'smartboard' }),
  W('table',          'masa',         'school', { s: 'table' }),
  W('tablet',         'tablet',       'school', { s: 'tablet' }),
  W('wall',           'duvar',        'school', { e: '🧱' }),
  W('whiteboard',     'beyaz tahta',  'school', { s: 'whiteboard' }),
  W('window',         'pencere',      'school', { e: '🪟' }),

  /* --- Numbers 1-20 --- */
  W('one',      'bir',      'number', { n: 1 }),
  W('two',      'iki',      'number', { n: 2 }),
  W('three',    'üç',       'number', { n: 3 }),
  W('four',     'dört',     'number', { n: 4 }),
  W('five',     'beş',      'number', { n: 5 }),
  W('six',      'altı',     'number', { n: 6 }),
  W('seven',    'yedi',     'number', { n: 7 }),
  W('eight',    'sekiz',    'number', { n: 8 }),
  W('nine',     'dokuz',    'number', { n: 9 }),
  W('ten',      'on',       'number', { n: 10 }),

  W('eleven',   'on bir',   'number', { n: 11 }),
  W('twelve',   'on iki',   'number', { n: 12 }),
  W('thirteen', 'on üç',    'number', { n: 13 }),
  W('fourteen', 'on dört',  'number', { n: 14 }),
  W('fifteen',  'on beş',   'number', { n: 15 }),
  W('sixteen',  'on altı',  'number', { n: 16 }),
  W('seventeen','on yedi',  'number', { n: 17 }),
  W('eighteen', 'on sekiz', 'number', { n: 18 }),
  W('nineteen', 'on dokuz', 'number', { n: 19 }),
  W('twenty',   'yirmi',    'number', { n: 20 })
];

const WORD_BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));

/* Macera yolundaki seviyeler: her biri 10 kelime */
const LEVELS = [
  { id: 'colours', name: 'Renkli Ada',        icon: '🎨', color: '#ff7ab8', words: WORDS.slice(0, 10)  },
  { id: 'school1', name: 'Çanta Köyü',        icon: '🎒', color: '#4dabf7', words: WORDS.slice(10, 20) },
  { id: 'school2', name: 'Defter Kalesi',     icon: '🏰', color: '#51cf66', words: WORDS.slice(20, 30) },
  { id: 'school3', name: 'Pencere Kulesi',    icon: '🪟', color: '#ffa94d', words: WORDS.slice(30, 40) },
  { id: 'num1',    name: 'Sayı Dağı 1-10',    icon: '⛰️', color: '#9775fa', words: WORDS.slice(40, 50) },
  { id: 'num2',    name: 'Sayı Dağı 11-20',   icon: '🚀', color: '#ff6b6b', words: WORDS.slice(50, 60) }
];

const ACTS = [
  { k: 'learn',   icon: '📖', name: 'Tanış',        desc: 'Kelimeleri gör ve dinle' },
  { k: 'match',   icon: '🔗', name: 'Eşleştir',     desc: 'İngilizce ↔ Türkçe' },
  { k: 'listen',  icon: '👂', name: 'Dinle & Bul',  desc: 'Duy, doğru resmi seç' },
  { k: 'spell',   icon: '🔤', name: 'Harf Avı',     desc: 'Kelimeyi harflerle kur' },
  { k: 'balloon', icon: '🎈', name: 'Balon Patlat', desc: 'Doğru balonu yakala' },
  { k: 'quiz',    icon: '🏆', name: 'Mini Sınav',   desc: 'Sınav gibi a-b-c-d' }
];
