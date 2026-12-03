// @ts-nocheck
/* eslint-disable */
const STORAGE_KEY = 'hamz_modular_cms_v7';
const ADMIN_AUTH_KEY = 'hamz_admin_session_persist';
const FIREBASE_URL_KEY = 'hamz_firebase_db_url';
const FIREBASE_TOKEN_KEY = 'hamz_fb_id_token';
const FIREBASE_REFRESH_KEY = 'hamz_fb_refresh_token';
const FIREBASE_DIRTY_KEY = 'hamz_firebase_local_dirty';

let appData = {
  adminCreds: {
    avatar: ''
  },
  texts: {},
  theme: {
    accent: '#00e5ff',
    bg: '#080c14',
    card: '#131a28',
    text: '#f1f5f9',
    bgImage: '',
    bgOpacity: 90,
    bgBlur: 0,
    fontStyle: 'sans',
    cardRadius: 14,
    showGrid: true
  },
  pages: [
    { id: 'beranda', title: 'Beranda', subs: [{ id: 'sec-hero', title: 'Utama' }, { id: 'sec-stats', title: 'Sorotan Bidang' }] },
    { id: 'tentang', title: 'Tentang', subs: [{ id: 'sub-profil', title: 'Profil Singkat' }, { id: 'sub-keahlian', title: 'Bidang Keahlian' }] },
    { id: 'proyek', title: 'Proyek & Tugas', subs: [{ id: 'sub-proyek-utama', title: 'Proyek Pilihan' }, { id: 'sub-tugas-praktikum', title: 'Arsip Tugas' }] },
    { id: 'kontak', title: 'Kontak', subs: [{ id: 'sub-kontak-form', title: 'Form Pesan' }] }
  ],
  topbarLinks: [],
  elementStyles: {},
  photoFrames: {},
  hiddenBlocks: [],
  pageHeights: {},
  heroButtons: {
    'hero-btn-proyek': { targetPage: 'proyek', externalUrl: '' },
    'hero-btn-kontak': { targetPage: 'kontak', externalUrl: '' }
  },
  contactConfig: {
    items: [
      { id: 'ci-1', icon: '📧', label: 'Email', value: 'hamztechlab@gmail.com', url: 'mailto:hamztechlab@gmail.com' },
      { id: 'ci-2', icon: '💻', label: 'GitHub', value: 'github.com/ilham-tkj', url: 'https://github.com/ilham-tkj' },
      { id: 'ci-3', icon: '▶️', label: 'YouTube', value: 'HAMZ Techlab (@hamztechlab)', url: 'https://youtube.com/@hamztechlab' }
    ],
    form: {
      heading: 'Kirim Pesan Langsung',
      placeholderNama: 'Nama Anda',
      placeholderEmail: 'Email Anda',
      placeholderPesan: 'Tulis pesan Anda...',
      submitText: 'Kirim Pesan',
      successMessage: 'Terima kasih, {nama}! Pesan Anda telah diterima.',
      targetEmail: ''
    }
  },
  mediaCards: [
    {
      id: 'mc-default-1',
      kind: 'media',
      template: 'bento',
      group: 'proyek',
      badge: 'IoT / ESP32',
      title: 'Kontrol Suhu Otomatis',
      desc: 'Simulasi sistem pengendali suhu ruangan penetas berbasis ESP32 dengan monitoring jarak jauh.',
      mediaType: 'none',
      mediaUrl: '',
      fileName: '',
      linkUrl: '',
      linkLabel: 'Buka Proyek'
    },
    {
      id: 'mc-default-2',
      kind: 'media',
      template: 'fullbleed',
      group: 'proyek',
      badge: 'Hardware PC',
      title: 'Simulasi Rakit PC Custom',
      desc: 'Perancangan konfigurasi PC Office, Gaming, dan Desain beserta estimasi daya komponen.',
      mediaType: 'none',
      mediaUrl: '',
      fileName: '',
      linkUrl: '',
      linkLabel: 'Detail Spesifikasi'
    },
    {
      id: 'mc-default-3',
      kind: 'media',
      template: 'terminal',
      group: 'tugas',
      badge: 'TJKT, Networking, Praktikum',
      title: 'Laporan Praktikum Jaringan & Mikrokontroler',
      desc: 'Dokumentasi tugas konfigurasi topologi jaringan lokal dan pemrograman dasar mikrokontroler.',
      mediaType: 'none',
      mediaUrl: '',
      fileName: 'laporan_tjkt.pdf',
      linkUrl: '',
      linkLabel: 'Lihat Tugas'
    }
  ],
  dynamicSubs: []
};

const THEME_PRESETS = {
  cyber: { accent: '#00e5ff', bg: '#080c14', card: '#131a28', text: '#f1f5f9' },
  matrix: { accent: '#10b981', bg: '#050e0a', card: '#0d1f17', text: '#ecfdf5' },
  sunset: { accent: '#f59e0b', bg: '#120b07', card: '#21150e', text: '#fffbeb' },
  light: { accent: '#2563eb', bg: '#f1f5f9', card: '#ffffff', text: '#0f172a' }
};

const FONT_STACKS = {
  sans: "'Segoe UI', system-ui, -apple-system, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
  editorial: "Georgia, 'Times New Roman', serif"
};

let undoStack = [];
let redoStack = [];
let isAdminLoggedIn = localStorage.getItem(ADMIN_AUTH_KEY) === '1' && Boolean(localStorage.getItem(FIREBASE_REFRESH_KEY) || localStorage.getItem(FIREBASE_TOKEN_KEY));
let isEditorActive = isAdminLoggedIn;
let isSelectorMode = false;
let currentPageId = 'beranda';
let editingMediaCardId = '';
let selectedTargetId = '';

function saveAdminSession() {
  localStorage.setItem(ADMIN_AUTH_KEY, '1');
}

function clearAdminSession() {
  localStorage.removeItem(ADMIN_AUTH_KEY);
}

function updateHistoryButtons() {
  const undoBtn = document.getElementById('undo-btn');
  const redoBtn = document.getElementById('redo-btn');
  if (undoBtn) undoBtn.disabled = undoStack.length === 0;
  if (redoBtn) redoBtn.disabled = redoStack.length === 0;
}

function recordSnapshot() {
  undoStack.push(JSON.stringify(appData));
  if (undoStack.length > 25) undoStack.shift();
  redoStack = [];
  updateHistoryButtons();
}

function applyTheme() {
  const root = document.documentElement;
  root.style.setProperty('--accent', appData.theme.accent);
  root.style.setProperty('--bg-main', appData.theme.bg);
  root.style.setProperty('--bg-card', appData.theme.card);
  root.style.setProperty('--text-main', appData.theme.text);
  root.style.setProperty('--font-stack', FONT_STACKS[appData.theme.fontStyle] || FONT_STACKS.sans);
  root.style.setProperty('--card-radius', (appData.theme.cardRadius ?? 14) + 'px');

  const op = (appData.theme.bgOpacity ?? 90) / 100;
  const blur = (appData.theme.bgBlur ?? 0) + 'px';
  root.style.setProperty('--bg-img-opacity', String(op));
  root.style.setProperty('--bg-img-blur', blur);

  const bgLow = appData.theme.bg.toLowerCase();
  const isLight = bgLow === '#f1f5f9' || bgLow === '#ffffff';
  root.style.setProperty('--text-muted', isLight ? '#475569' : '#94a3b8');
  root.style.setProperty('--border', isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.11)');

  const bgLayer = document.getElementById('custom-bg-layer');
  const hasBg = Boolean(appData.theme.bgImage);
  document.body.classList.toggle('has-custom-bg', hasBg);
  if (bgLayer) {
    bgLayer.style.backgroundImage = hasBg ? 'url("' + appData.theme.bgImage + '")' : 'none';
  }

  const gridLayer = document.querySelector('.cyber-grid-bg');
  if (gridLayer) gridLayer.classList.toggle('hidden', hasBg || appData.theme.showGrid === false);
}

function getYouTubeEmbed(url) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
  return match ? 'https://www.youtube.com/embed/' + match[1] : null;
}

function openLightbox(kind, src, caption) {
  const modal = document.getElementById('lightbox-modal');
  const stage = document.getElementById('lightbox-stage');
  const capEl = document.getElementById('lightbox-caption');
  const dlEl = document.getElementById('lightbox-download');
  if (!modal || !stage) return;

  stage.innerHTML = '';
  if (kind === 'image') {
    const img = document.createElement('img');
    img.src = src;
    img.alt = caption;
    stage.appendChild(img);
  } else {
    const frame = document.createElement('iframe');
    frame.src = src;
    stage.appendChild(frame);
  }
  if (capEl) capEl.textContent = caption;
  if (dlEl) {
    dlEl.href = src;
    dlEl.download = caption || 'file';
  }
  modal.classList.remove('hidden');
}

function compressImageDataUrl(dataUrl, maxW = 1280, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxW ? maxW / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

window.HAMZ_CORE = {
  STORAGE_KEY,
  ADMIN_AUTH_KEY,
  FIREBASE_URL_KEY,
  FIREBASE_TOKEN_KEY,
  FIREBASE_REFRESH_KEY,
  FIREBASE_DIRTY_KEY,
  THEME_PRESETS,
  recordSnapshot,
  applyTheme,
  getYouTubeEmbed,
  openLightbox,
  compressImageDataUrl
};
