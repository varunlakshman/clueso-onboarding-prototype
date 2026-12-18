/* Clueso onboarding prototype — vanilla JS, hash routes:
   #/welcome/goals → profile (incl. workspace name) → ideas → #/home → #/guide/<project> */
(() => {
  'use strict';

  /* ---------- config ---------- */
  const USER = { first: 'Varun', last: 'Lakshman', email: 'varunlakshman96@gmail.com' };
  const ROUTE = 1;                 // which prototype route this copy is (route-1/, route-2/ or route-3/)
  const ROUTES = [1, 2, 3];
  const LOGO = n => `../assets/logo/clueso-${n}.svg`;
  const keyFor = n => `clueso-proto-route-${n}`;
  const KEY = keyFor(ROUTE);       // each route keeps its own saved progress
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEPS = ['goals', 'profile', 'ideas']; // route 1: workspace name lives on the profile step
  const MCP_URL = 'https://connect.clueso.io/mcp';

  /* ---------- state ---------- */
  const fresh = () => ({
    goals: [], first: USER.first, last: USER.last, role: '', avatar: null,
    wsName: `${USER.first}'s Workspace`, wsAvatar: null,
    survey: true, promo: true, getStarted: true, onbHidden: false, newOpen: true, sbCollapsed: false,
    editor: null,
    projects: [{ id: 'welcome', name: 'Welcome to Clueso', dur: 72, hue: 0 }],
  });
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let S = Object.assign(fresh(), read());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full: keep going in memory */ } };

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (...p) => p.map(x => (x || '').trim().charAt(0)).join('').toUpperCase();
  const wsInitials = n => {
    const w = (n || '').replace(/'s\b/i, '').split(/\s+/).filter(Boolean);
    return ((w[0] || '').charAt(0) + (w[1] || '').charAt(0)).toUpperCase() || 'W';
  };
  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const fmtSize = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
  const SMALL = /^(a|an|and|the|of|to|in|on|for|with|or|by|at)$/i;
  const titleCase = s => s.replace(/\w\S*/g, (w, i) => (i && SMALL.test(w)) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1));
  let cleanups = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); cleanups.push(() => clearTimeout(t)); return t; };

  /* ---------- icons (lucide-style strokes) ---------- */
  const P = {
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    chevronsUpDown: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    upload: '<path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/>',
    copy: '<rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    pointer: '<path d="M4.04 4.69a.5.5 0 0 1 .65-.65l16 6.5a.5.5 0 0 1-.06.95l-6.13 1.58a2 2 0 0 0-1.43 1.43l-1.58 6.13a.5.5 0 0 1-.95.06z"/>',
    box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="m7.5 4.27 9 5.15"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 13h6"/><path d="M9 17h6"/>',
    pdf: '<path d="M5 11V4a2 2 0 0 1 2-2h7l5 5v4"/><path d="M14 2v5h5"/><text x="12" y="20.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none" font-family="Geist, Arial, sans-serif">PDF</text>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    spline: '<circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M5 17A12 12 0 0 1 17 5"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    type: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    squarePlay: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 8 6 4-6 4Z"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    wand: '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    send: '<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.63l-19 6.5a.5.5 0 0 0-.02.93l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>',
    sparkle: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="m10 9 5 3-5 3z"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.83-.44-1.12-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/>',
    bars: '<path d="M6 20v-6"/><path d="M12 20V4"/><path d="M18 20v-9"/>',
    sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    panelLeft: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    fileVideo: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="m10 11 5 3-5 3v-6Z"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 10h8"/><path d="M8 14h5"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  };
  const icon = (n, s = 16, cls = '') =>
    `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  // Simple client glyphs (approximations, not the vendors' artwork)
  const burst = (color, n = 12) => `<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><g stroke="${color}" stroke-width="2.3" stroke-linecap="round">${Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, r2 = i % 2 ? 8.2 : 10;
    return `<line x1="${(12 + 2.2 * Math.cos(a)).toFixed(2)}" y1="${(12 + 2.2 * Math.sin(a)).toFixed(2)}" x2="${(12 + r2 * Math.cos(a)).toFixed(2)}" y2="${(12 + r2 * Math.sin(a)).toFixed(2)}"/>`;
  }).join('')}</g></svg>`;
  const G = {
    claude: burst('#D97757'),
    chatgpt: '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><g fill="none" stroke="#111" stroke-width="1.7"><ellipse cx="12" cy="12" rx="9" ry="4.2"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(120 12 12)"/></g></svg>',
    gemini: '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="gm" x1="2" y1="22" x2="22" y2="2"><stop stop-color="#3f7ef6"/><stop offset="1" stop-color="#8b6cf0"/></linearGradient></defs><path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z" fill="url(#gm)"/></svg>',
  };
  const trio = (cls = '') => `<span class="trio ${cls}" aria-hidden="true"><span class="g">${G.claude}</span><span class="g">${G.chatgpt}</span><span class="g">${G.gemini}</span></span>`;
  const chev = (s = 14, cls = '') => icon('chevronDown', s, cls);

  /* ---------- avatars ---------- */
  const userAvatar = (size = 'sm', extra = '') =>
    `<span class="avatar ${size}" data-user-avatar ${extra} style="${S.avatar ? `background-image:url(${S.avatar})` : ''}">${S.avatar ? '' : esc(initials(S.first, S.last))}</span>`;
  const wsAvatar = (cls = '', two = false) =>
    `<span class="avatar ${cls}" data-ws-avatar="${two ? 2 : 1}" style="${S.wsAvatar ? `background-image:url(${S.wsAvatar})` : ''}">${S.wsAvatar ? '' : esc(two ? wsInitials(S.wsName) : (S.wsName.trim().charAt(0).toUpperCase() || 'W'))}</span>`;
  function refreshAvatars() {
    $$('[data-user-avatar]').forEach(el => {
      el.style.backgroundImage = S.avatar ? `url(${S.avatar})` : '';
      el.textContent = S.avatar ? '' : initials(S.first, S.last);
    });
    $$('[data-ws-avatar]').forEach(el => {
      el.style.backgroundImage = S.wsAvatar ? `url(${S.wsAvatar})` : '';
      el.textContent = S.wsAvatar ? '' : (el.dataset.wsAvatar === '2' ? wsInitials(S.wsName) : (S.wsName.trim().charAt(0).toUpperCase() || 'W'));
    });
    const ph = $('[data-b-photo]');
    if (ph) { ph.style.backgroundImage = S.avatar ? `url(${S.avatar})` : ''; ph.textContent = S.avatar ? '' : initials(S.first, S.last); }
  }
  function readImage(file) {
    return new Promise((res, rej) => {
      if (!file || !file.type.startsWith('image/')) return rej(new Error('type'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const s = 320, c = document.createElement('canvas'), r = Math.max(s / img.width, s / img.height);
        c.width = c.height = s;
        c.getContext('2d').drawImage(img, (s - img.width * r) / 2, (s - img.height * r) / 2, img.width * r, img.height * r);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', .86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('load')); };
      img.src = url;
    });
  }

  /* ---------- toast / confetti ---------- */
  function toast(msg, ms = 2800) {
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, ms);
  }
  function confetti(x = innerWidth / 2, y = innerHeight / 2, n = 150) {
    if (RM) return;
    const c = $('#confetti'), ctx = c.getContext('2d'), dpr = devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#FE89EB', '#DA5CC7', '#C12EAF', '#ffffff', '#5672f2', '#ffd166', '#7ee0a8'];
    const ps = Array.from({ length: n }, () => {
      const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * .95, v = 6 + Math.random() * 10;
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * .35, w: 5 + Math.random() * 5, h: 8 + Math.random() * 7, c: cols[Math.random() * cols.length | 0] };
    });
    const start = performance.now();
    (function f(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const k = (t - start) / 3200;
      ps.forEach(p => {
        p.vy += .3; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - k * k);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 1.5); ctx.restore();
      });
      if (k < 1) requestAnimationFrame(f); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(start);
  }

  /* ---------- menu (dropdown) ---------- */
  let menuEl = null, menuAnchor = null, menuOff = null;
  function closeMenu() {
    if (!menuEl) return;
    menuEl.remove(); menuEl = null;
    if (menuAnchor) menuAnchor.setAttribute('aria-expanded', 'false');
    menuOff && menuOff(); menuOff = null; menuAnchor = null;
  }
  function openMenu(anchor, items, onPick, opts = {}) {
    if (menuEl && menuAnchor === anchor) { closeMenu(); return; }
    closeMenu();
    const m = document.createElement('div');
    m.className = 'menu ' + (opts.cls || '');
    m.setAttribute('role', opts.multi ? 'menu' : 'listbox');
    m.innerHTML = items.map((it, i) => it.sep ? '<hr>' : it.heading ? `<div class="menu-lbl">${esc(it.heading)}</div>` :
      `<button type="button" class="menu-it" role="${opts.multi ? 'menuitemcheckbox' : 'option'}" aria-${opts.multi ? 'checked' : 'selected'}="${!!it.checked}" data-i="${i}" ${it.disabled ? 'disabled' : ''}>${it.html || esc(it.label)}${opts.multi ? `<span class="tgl ${it.checked ? 'on' : ''}"></span>` : it.checked ? icon('check', 14, 'menu-check') : ''}</button>`).join('');
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    if (opts.matchWidth) m.style.width = r.width + 'px';
    const mh = m.offsetHeight, mw = m.offsetWidth;
    let top = r.bottom + 4;
    if (opts.up || top + mh > innerHeight - 8) top = Math.max(8, r.top - mh - 4);
    let left = opts.align === 'end' ? r.right - mw : r.left;
    left = Math.max(8, Math.min(left, innerWidth - mw - 8));
    Object.assign(m.style, { top: top + 'px', left: left + 'px' });
    anchor.setAttribute('aria-expanded', 'true');
    const btns = $$('.menu-it:not(:disabled)', m);
    (btns.find(b => b.getAttribute('aria-selected') === 'true') || btns[0])?.focus();
    m.addEventListener('click', e => {
      const b = e.target.closest('.menu-it'); if (!b) return;
      const it = items[+b.dataset.i];
      if (opts.multi) {
        it.checked = !it.checked;
        b.setAttribute('aria-checked', it.checked);
        $('.tgl', b).classList.toggle('on', it.checked);
        onPick(it);
      } else { closeMenu(); onPick(it); }
    });
    m.addEventListener('keydown', e => {
      const i = btns.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); btns[(i + 1) % btns.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(); anchor.focus(); }
      else if (e.key === 'Tab') closeMenu();
    });
    const onDoc = e => { if (!m.contains(e.target) && !anchor.contains(e.target)) closeMenu(); };
    setTimeout(() => document.addEventListener('mousedown', onDoc), 0);
    addEventListener('resize', closeMenu);
    menuEl = m; menuAnchor = anchor;
    menuOff = () => { document.removeEventListener('mousedown', onDoc); removeEventListener('resize', closeMenu); };
  }

  /* ---------- modal ---------- */
  let modalEl = null, lastFocus = null;
  function openModal(inner, { cls = '', label = '', onClose } = {}) {
    closeModal(true);
    lastFocus = document.activeElement;
    const ov = document.createElement('div');
    ov.className = 'm-ov';
    ov.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div>`;
    $('#modal-root').appendChild(ov);
    const m = ov.firstElementChild;
    ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(); });
    ov.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
    ov.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const f = $$('button:not([disabled]), input:not([type=file]):not([disabled]), textarea, [tabindex="0"]', m).filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    modalEl = ov; ov._onClose = onClose;
    requestAnimationFrame(() => ($('[autofocus]', m) || $('textarea, input:not([type=file]), button:not(.m-x)', m))?.focus());
    return m;
  }
  function closeModal(silent) {
    if (!modalEl) return;
    const ov = modalEl; modalEl = null; closeMenu();
    if (silent) ov.remove(); else { ov.classList.add('out'); setTimeout(() => ov.remove(), 160); }
    ov._onClose && ov._onClose(silent);
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  /* ---------- shared bits ---------- */
  const LANGS = [['en', 'English'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'], ['it', 'Italian'], ['nl', 'Dutch'], ['hi', 'Hindi'], ['ja', 'Japanese'], ['ko', 'Korean'], ['zh', 'Chinese'], ['ar', 'Arabic']];
  const langName = c => (LANGS.find(l => l[0] === c) || LANGS[0])[1];
  const flag = c => `<span class="flag">${c.charAt(0).toUpperCase() + c.slice(1)}</span>`;
  const langSelect = (key, code, cls = '') =>
    `<button type="button" class="select ${cls}" data-lang="${key}" data-code="${code}" aria-haspopup="listbox" aria-label="${key === 'out' ? 'Output' : 'Input'} language">${flag(code)}<span class="select-val">${langName(code)}</span>${chev(14)}</button>`;
  function bindLangSelects(root) {
    $$('[data-lang]', root).forEach(b => b.addEventListener('click', () => {
      openMenu(b, LANGS.map(([c, n]) => ({ value: c, html: `${flag(c)}<span>${n}</span>`, checked: c === b.dataset.code })), it => {
        b.dataset.code = it.value;
        b.innerHTML = `${flag(it.value)}<span class="select-val">${langName(it.value)}</span>${chev(14)}`;
        b.dispatchEvent(new CustomEvent('change', { bubbles: true }));
      }, { matchWidth: true });
    }));
  }
  const dropzone = (formats, multi) => `
    <div class="dz" tabindex="0" role="button" aria-label="Upload files. Supported formats: ${formats}">
      <span class="dz-ic">${icon('upload', 14)}</span>
      <p class="dz-t">Drag &amp; drop your files here or click to select</p>
      <p class="dz-f">Supported formats: ${formats}</p>
      <input type="file" hidden accept="${formats.replace(/\s/g, '')}" ${multi ? 'multiple' : ''}>
    </div>
    <div class="files"></div>`;
  function bindDropzone(root, onChange) {
    const dz = $('.dz', root), inp = $('input[type=file]', dz), list = $('.files', root);
    const exts = inp.accept.split(',');
    const multi = inp.multiple;
    let files = [];
    const ok = f => exts.some(x => f.name.toLowerCase().endsWith(x));
    function add(fs) {
      fs = [...fs];
      const bad = fs.filter(f => !ok(f));
      if (bad.length) toast(`“${esc(bad[0].name)}” isn't supported. Use ${exts.join(', ')}`);
      const good = fs.filter(ok);
      if (!good.length) return;
      files = multi ? files.concat(good) : [good[0]];
      draw();
    }
    function draw() {
      list.innerHTML = files.map((f, i) => `<div class="file"><span class="fi">${icon(/\.(mp4|mov|webm)$/i.test(f.name) ? 'fileVideo' : 'file', 15)}</span><span class="fn">${esc(f.name)}</span><small>${fmtSize(f.size)}</small><button type="button" class="ib xs" data-rm="${i}" aria-label="Remove ${esc(f.name)}">${icon('x', 13)}</button></div>`).join('');
      dz.hidden = !multi && files.length > 0;
      onChange(files);
    }
    dz.addEventListener('click', () => inp.click());
    dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
    inp.addEventListener('change', () => { add(inp.files); inp.value = ''; });
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('over'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); add(e.dataTransfer.files); });
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      files.splice(+b.dataset.rm, 1); draw();
      if (!files.length) dz.focus();
    });
    return { get files() { return files; }, reset() { files = []; draw(); } };
  }
  const soon = (m, fn, ms) => later(() => { if (m.isConnected) fn(); }, ms);
  function busy(btn, label) { btn.disabled = true; btn.innerHTML = `<span class="spin"></span>${label}`; }
  function newProject(name, dur = 60) {
    const p = { id: 'p' + Date.now().toString(36), name: name.slice(0, 60) || 'Untitled video', dur, hue: (S.projects.length * 47) % 360 };
    S.projects.unshift(p); save();
    return p;
  }
  function settingsMenu(btn) {
    const items = [
      { label: 'Generate step-by-step article', checked: true },
      { label: 'Remove filler words', checked: true },
      { label: 'Auto-zoom on clicks', checked: true },
      { label: 'AI voiceover', checked: true },
    ];
    openMenu(btn, items, () => {}, { multi: true, align: 'end', up: true });
  }
  const chatFab = () => `<button class="chat-fab" data-act="chat" aria-label="Chat with Clueso support">${icon('chat', 20)}</button>`;

  /* ---------- goals → recommendations ---------- */
  const GOALS = [
    { id: 'demos', t: 'Product demos and walkthroughs', d: 'Show your customers how your product works', ic: 'pointer', tint: '#e46ad5' },
    { id: 'training', t: 'Training videos', d: 'Train your team on any tool or process', ic: 'box', tint: '#93a9f0' },
    { id: 'marketing', t: 'Marketing videos', d: 'Create fast-paced videos for your product launches', ic: 'megaphone', tint: '#ea9850' },
    { id: 'sops', t: 'SOPs or step-by-step guides', d: 'Get step-by-step documentation from any video', ic: 'fileText', tint: '#e66a62' },
    { id: 'slides', t: 'Videos from slide decks', d: 'Convert your PPTs or documents into narrated videos', ic: 'pdf', tint: '#e4a043' },
    { id: 'translate', t: 'Translate videos', d: 'Localize your videos into any other language', ic: 'languages', tint: '#4cc583' },
    { id: 'motion', t: 'Motion graphics', d: 'Build standalone animations from simple prompts', ic: 'spline', tint: '#8f9cff' },
    { id: 'courses', t: 'Coursework and lessons', d: 'Present projects, explain concepts, or teach a class', ic: 'book', tint: '#43c07e' },
  ];
  const IDEAS = [
    { id: 'record', t: 'Record screen', d: 'Turn your rough screen recording into a polished video', ic: 'record', tint: '#e5483f' },
    { id: 'prompt', t: 'Create with a prompt', d: 'Describe the video you want and let Clueso build it', ic: 'type', tint: '#e2588a' },
    { id: 'upload', t: 'Upload screen recording', d: 'Bring your existing footage and get a studio quality video', ic: 'squarePlay', tint: '#5b8cff' },
    { id: 'slides', t: 'Upload slide decks', d: 'Turn your PDF or PPT slides into a narrated video', ic: 'file', tint: '#47c27c' },
    { id: 'translate', t: 'Translate an existing video', d: 'Translate your videos in 40+ languages', ic: 'languages', tint: '#e8954b' },
    { id: 'mcp', t: 'Create from Claude, ChatGPT, or Gemini', d: 'Make videos straight from your AI assistant with the Clueso MCP' },
  ];
  function recommended() {
    const g = S.goals;
    if (['demos', 'training', 'sops', 'marketing'].some(x => g.includes(x))) return 'record';
    if (g.includes('slides')) return 'slides';
    if (g.includes('translate')) return 'translate';
    if (g.includes('motion') || g.includes('courses')) return 'prompt';
    return 'record';
  }
  const MCP_PROMPTS = {
    motion: ['Motion graphics', 'Using the Clueso MCP, create a clean, modern motion graphic for the idea I describe below.'],
    demos: ['Product demo', 'Using the Clueso MCP, turn the feature I describe below into a 60-second product walkthrough.'],
    marketing: ['Marketing video', 'Using the Clueso MCP, create a punchy 30-second launch video for the feature I describe below.'],
    training: ['Training video', 'Using the Clueso MCP, create a short training video that teaches the process I describe below.'],
    sops: ['Step-by-step guide', 'Using the Clueso MCP, turn the process I describe below into a step-by-step guide with a matching video.'],
    slides: ['Slide deck', 'Using the Clueso MCP, turn the outline below into a narrated slide video.'],
    translate: ['Translation', 'Using the Clueso MCP, translate my latest Clueso video into Spanish and French.'],
    courses: ['Lesson', 'Using the Clueso MCP, create a 2-minute lesson that explains the concept I describe below.'],
  };
  const mcpPrompt = () => MCP_PROMPTS[['motion', ...S.goals].find(g => S.goals.includes(g) && MCP_PROMPTS[g]) || 'motion'];

  /* ---------- routing ---------- */
  let prevStepIdx = -1;
  function go(path) { if (location.hash === '#' + path) render(); else location.hash = path; }
  function render() {
    closeModal(true); closeMenu();
    cleanups.forEach(f => f()); cleanups = [];
    $('.prev-bar')?.remove(); $$('.gs-pop').forEach(p => p.remove());
    const r = location.hash.replace(/^#/, '') || '/welcome/goals';
    // No workspace step in this route (e.g. arriving from route 2's): show the profile step instead.
    if (r === '/welcome/workspace') { history.replaceState(null, '', '#/welcome/profile'); return render(); }
    const m = r.match(/^\/welcome\/(goals|profile|ideas)$/);
    app.onclick = app.oninput = app.onchange = app.onkeydown = null;
    if (m) { document.title = 'Clueso Platform'; renderOnboarding(m[1]); }
    else if (r === '/home') { document.title = 'Clueso Platform'; prevStepIdx = -1; renderHome(); }
    else if (r.startsWith('/guide')) { prevStepIdx = -1; renderEditor(r.split('/')[2]); }
    else go('/welcome/goals');
  }
  addEventListener('hashchange', render);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (menuEl) { closeMenu(); return; }
      if (modalEl) closeModal();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && $('#h-search')) { e.preventDefault(); $('#h-search').focus(); }
  });

  /* =========================================================
     ONBOARDING
     ========================================================= */
  /* Switches between the prototype's routes. Switching starts over: every route's saved
     progress is erased and the other route opens on its first step. */
  const routeLabel = n => (n === 3 ? 'Original' : `Route ${n}`); // route-3 is labelled "Original" in the switcher
  function routeSwitch() {
    return `<nav class="route-switch" aria-label="Prototype route">${ROUTES.map(n => n === ROUTE
      ? `<span class="rs-tab on" aria-current="page">${routeLabel(n)}</span>`
      : `<a class="rs-tab" href="../route-${n}/#/welcome/goals" data-route-switch>${routeLabel(n)}</a>`).join('')}</nav>`;
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-route-switch]')) return;
    ROUTES.forEach(n => { try { localStorage.removeItem(keyFor(n)); } catch (err) { /* storage blocked: nothing saved to erase */ } });
  });

  function renderOnboarding(step) {
    const idx = STEPS.indexOf(step), V = VIEWS[step];
    app.innerHTML = `
      <div class="ob ob-${step}">
        <header class="ob-top">
          <div class="ob-nav">
            ${idx > 0
              ? `<button class="btn btn-sec btn-back" data-act="back">${icon('chevronLeft', 14)}Back</button>`
              : `<span class="btn btn-sec btn-back is-ph" aria-hidden="true">${icon('chevronLeft', 14)}Back</span>`}
            ${routeSwitch()}
          </div>
          <div class="ob-id">
            ${idx < STEPS.length - 1 ? `<button class="link-skip" data-act="skip">Skip</button>` : ''}
            <span class="ob-email">${esc(USER.email)}</span>
            ${userAvatar('sm')}
          </div>
        </header>
        <main class="ob-left"><div class="ob-col enter">
          <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="${STEPS.length}" aria-valuenow="${idx + 1}" aria-label="Onboarding progress">
            ${STEPS.map((_, i) => `<i class="${i < idx || (i === idx && prevStepIdx >= idx) ? 'on' : ''}" data-seg="${i}"></i>`).join('')}
          </div>
          ${V.left()}
        </div></main>
        <aside class="ob-right pr-${step} enter-r" aria-label="Preview">${V.right()}</aside>
        ${chatFab()}
      </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $(`[data-seg="${idx}"]`)?.classList.add('on')));
    prevStepIdx = idx;
    const next = () => go('/welcome/' + STEPS[idx + 1]);
    app.onclick = e => {
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'back') go('/welcome/' + STEPS[idx - 1]);
      else if (a === 'skip') next();
      else if (a === 'chat') toast('Support chat opens here in the live product.');
      V.click && V.click(a, e, next);
    };
    V.bind && V.bind(next);
  }

  const VIEWS = {};

  /* ---- step 1: goals → sample clips ----
     Each goal you pick adds a looping sample clip to the right panel.
     The clips are built in HTML/CSS (6s loops). To use a real file instead,
     set `media` to a .gif, .mp4 or .webm path, e.g. media: 'clips/demos.mp4'. */
  const GOAL_CLIPS = {
    demos: { t: 'Product demos', d: 'One rough recording becomes a polished walkthrough with zooms, captions and an AI voice.', sets: ['Demo templates', 'Auto-zoom on clicks', 'AI voiceover'] },
    training: { t: 'Training videos', d: 'Turn any process into a clear lesson with chapters, checklists and a friendly narrator.', sets: ['Training templates', 'Chapters', 'Narrator voices'] },
    marketing: { t: 'Marketing videos', d: 'Punchy launch videos with kinetic text, music and your brand colours.', sets: ['Launch templates', 'Kinetic text', 'Brand kit'] },
    sops: { t: 'Step-by-step guides', d: 'Every click in your recording becomes a written step with an annotated screenshot.', sets: ['Guide export', 'Annotated screenshots', 'PDF & docs'] },
    slides: { t: 'Videos from slide decks', d: 'Upload a PPT or PDF and get a narrated video, with your speaker notes as the script.', sets: ['PPT & PDF import', 'Script from notes', 'AI voiceover'] },
    translate: { t: 'Translated videos', d: 'Dub and subtitle a video in other languages, keeping the voice and the timing.', sets: ['Auto-translate', 'AI dubbing', 'Subtitles'] },
    motion: { t: 'Motion graphics', d: 'Describe it in a sentence and get an animated chart, explainer or logo reveal.', sets: ['Prompt to video', 'Animated charts', 'Logo reveals'] },
    courses: { t: 'Lessons and coursework', d: 'Explain a concept with animated diagrams, then check understanding with a quick quiz.', sets: ['Lesson templates', 'Diagrams', 'Quizzes'] },
  };
  const CLIP_CURSOR = '<svg viewBox="0 0 24 24"><path d="M4.04 4.69a.5.5 0 0 1 .65-.65l16 6.5a.5.5 0 0 1-.06.95l-6.13 1.58a2 2 0 0 0-1.43 1.43l-1.58 6.13a.5.5 0 0 1-.95.06z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const PERSON = '<svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="7.5" fill="currentColor"/><path d="M5 41c0-9 6.5-14 15-14s15 5 15 14z" fill="currentColor"/></svg>';
  const CLIP_SCENES = {
    demos: () => `
      <div class="dm-cam">
        <div class="dm-win">
          <div class="dm-bar"><i></i><i></i><i></i></div>
          <div class="dm-side"><b></b><b></b><b></b><b></b></div>
          <div class="dm-main"><div class="dm-h"></div><div class="dm-rows"><i></i><i></i><i></i></div></div>
          <span class="dm-btn">+ New project</span>
          <div class="dm-pop"><i></i><i></i><i></i></div>
        </div>
        <span class="dm-ring"></span>
        <span class="dm-cur">${CLIP_CURSOR}</span>
      </div>
      <p class="clip-cap dm-cap">Click <b>New project</b> to get started</p>`,
    training: () => `
      <div class="tr-slide">
        <span class="tr-chip">Module 2 · Expenses</span>
        <h4>Submitting an expense report</h4>
        <ul class="tr-list">
          <li><i>${icon('check', 10)}</i>Snap a photo of the receipt</li>
          <li><i>${icon('check', 10)}</i>Pick the right category</li>
          <li><i>${icon('check', 10)}</i>Send it for approval</li>
        </ul>
      </div>
      <div class="tr-host"><span class="tr-face">${PERSON}</span><span class="tr-wave"><i></i><i></i><i></i><i></i><i></i></span></div>
      <div class="tr-ch"><i></i><i></i></div>`,
    marketing: () => `
      <span class="mk-blob a"></span><span class="mk-blob b"></span>
      <h4 class="mk-w w1">Launch day.</h4>
      <h4 class="mk-w w2">Ship <em>faster.</em></h4>
      <div class="mk-w w3"><span class="mk-logo"></span><span>Acme 2.0</span><small>Now live</small></div>
      <span class="mk-sweep"></span>`,
    sops: () => `
      <div class="sp-doc">
        <h4>How to issue a refund</h4>
        <p class="sp-meta">3 steps · made from your recording</p>
        ${[1, 2, 3].map(n => `<div class="sp-step s${n}"><b>${n}</b><span class="sp-txt"><i></i><i></i></span><span class="sp-shot"><i></i><i></i><em></em></span></div>`).join('')}
      </div>
      <p class="sp-toast"><span class="a"><i class="sp-spin"></i>Writing your guide…</span><span class="b">${icon('check', 10)}Guide ready</span></p>`,
    slides: () => `
      <div class="sl-deck">${[1, 2, 3].map(n => `<span class="sl-th t${n}"><i></i><i></i></span>`).join('')}<span class="sl-file">PPTX</span></div>
      <div class="sl-player">
        <div class="sl-s s1"><h5>Q3 Business Review</h5><p>All-hands · October</p><span class="sl-shape"></span></div>
        <div class="sl-s s2"><h6>Revenue by region</h6><div class="sl-bars"><i></i><i></i><i></i><i></i></div></div>
        <div class="sl-s s3"><h6>What's next</h6><ul><li></li><li></li><li></li></ul></div>
        <span class="sl-live">${icon('play', 8)}Narrated</span>
      </div>
      <div class="sl-caps">
        <p class="clip-cap c1">Welcome to our Q3 business review.</p>
        <p class="clip-cap c2">Revenue grew 32% across every region.</p>
        <p class="clip-cap c3">Here's what we're focusing on next.</p>
      </div>`,
    translate: () => `
      <div class="tl-app"><div class="tl-nav"></div><div class="tl-card a"></div><div class="tl-card b"></div><div class="tl-card c"></div></div>
      <span class="tl-cam">${PERSON}</span>
      <div class="tl-lang">${icon('languages', 10)}<span class="tl-names"><span class="l1">English</span><span class="l2">Español</span><span class="l3">Deutsch</span><span class="l4">日本語</span></span></div>
      <div class="tl-subs">
        <p class="clip-cap l1">Let's walk through your new dashboard.</p>
        <p class="clip-cap l2">Veamos tu nuevo panel de control.</p>
        <p class="clip-cap l3">Sehen wir uns Ihr neues Dashboard an.</p>
        <p class="clip-cap l4">新しいダッシュボードを見ていきましょう。</p>
      </div>`,
    motion: () => `
      <span class="mo-prompt">${icon('sparkle', 9)}<span>“Show our Q3 growth”</span></span>
      <div class="mo-bars"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="mo-ring"><svg viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="15" pathLength="100"/><circle class="fg" cx="18" cy="18" r="15" pathLength="100"/></svg><b>+148%</b></div>
      <span class="mo-shape c"></span><span class="mo-shape s"></span><span class="mo-shape t"></span>`,
    courses: () => `
      <h4 class="cs-title">The water cycle</h4>
      <svg class="cs-art" viewBox="0 0 160 84" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g class="cs-sun"><circle cx="24" cy="18" r="7" fill="#ffd66b" stroke="none"/><path d="M24 5v3M24 28v3M11 18h3M34 18h3M15 9l2 2M31 25l2 2M15 27l2-2M31 11l2-2" stroke="#ffd66b" stroke-width="1.6"/></g>
        <path class="cs-cloud cs-draw" pathLength="1" d="M92 26a7 7 0 0 1 1-14 10 10 0 0 1 19-2 8 8 0 0 1 11 9 6 6 0 0 1-2 12H96a6 6 0 0 1-4-5z" stroke="#f3f6f1" stroke-width="1.6"/>
        <path class="cs-hill cs-draw" pathLength="1" d="M112 70l18-26 10 12 8-8 10 22" stroke="#bfe3b0" stroke-width="1.6"/>
        <path class="cs-sea cs-draw" pathLength="1" d="M4 72c6-4 12 4 18 0s12 4 18 0 12 4 18 0 12 4 18 0 12 4 18 0" stroke="#8fd3ff" stroke-width="1.8"/>
        <path class="cs-arrow up cs-draw" pathLength="1" d="M44 64C42 50 54 36 80 26m-6-3 6 3-4 5" stroke="#f3f6f1" stroke-width="1.4"/>
        <path class="cs-rain" d="M100 38v5M108 36v5M116 38v5M104 47v5M112 46v5" stroke="#8fd3ff" stroke-width="1.6"/>
        <text x="52" y="60" class="cs-lbl l1">evaporation</text>
        <text x="127" y="12" class="cs-lbl l2">condensation</text>
        <text x="86" y="48" class="cs-lbl l3">rain</text>
      </svg>
      <div class="cs-quiz">
        <small>Quick check</small>
        <p>What powers evaporation?</p>
        <span>Wind</span><span class="ok">The sun ${icon('check', 9)}</span><span>The moon</span>
      </div>`,
  };
  function clipCard(id) {
    const c = GOAL_CLIPS[id], g = GOALS.find(x => x.id === id);
    if (!c || !g) return '';
    const media = !c.media ? CLIP_SCENES[id]()
      : /\.(mp4|webm)$/i.test(c.media) ? `<video src="${esc(c.media)}" autoplay muted loop playsinline></video>`
      : `<img src="${esc(c.media)}" alt="">`;
    return `<article class="gp-card" data-clip="${id}" style="--tint:${g.tint}">
      <div class="gp-vid ${c.media ? 'is-file' : 'sc-' + id}" role="img" aria-label="Sample clip: ${esc(c.t)}">${media}</div>
      <div class="gp-cap">
        <h3 class="gp-t"><span class="gp-ic">${icon(g.ic, 12)}</span>${c.t}</h3>
        <p class="gp-d">${c.d}</p>
        <ul class="gp-sets" aria-label="What Clueso sets up">${c.sets.map(s => `<li>${s}</li>`).join('')}</ul>
      </div>
    </article>`;
  }
  // Keeps the panel's clips in step with S.goals (in the order picked); scrolls a newly added one into view.
  function syncClips(addedId) {
    const panel = $('.pr-goals'), list = $('.gp-list'), scroller = $('.gp');
    if (!panel || !list) return;
    panel.classList.toggle('has-clips', S.goals.length > 0);
    goalField?.setActive(!S.goals.length); // the dot field rests while clips cover it
    $$('.gp-card:not(.out)', list).forEach(card => {
      if (S.goals.includes(card.dataset.clip)) return;
      card.classList.add('out');
      card.style.height = card.offsetHeight + 'px';
      void card.offsetHeight;
      card.style.height = '0px';
      setTimeout(() => card.remove(), 320);
    });
    S.goals.forEach(id => {
      if (!$(`.gp-card[data-clip="${id}"]:not(.out)`, list)) list.insertAdjacentHTML('beforeend', clipCard(id));
    });
    if (!addedId) return;
    const card = $(`.gp-card[data-clip="${addedId}"]:not(.out)`, list);
    if (!card) return;
    requestAnimationFrame(() => {
      const top = card.offsetTop - 16, bottom = card.offsetTop + card.offsetHeight + 24;
      const view = scroller.scrollTop, h = scroller.clientHeight;
      if (bottom > view + h || top < view) scroller.scrollTo({ top: Math.max(0, Math.min(top, bottom - h)), behavior: RM ? 'auto' : 'smooth' });
    });
  }

  /* Goals panel background: a dot grid that fades out toward the edges, with waves pulsing
     out from the Clueso mark on a loop. While a goal is hovered, focus(tint) colours the
     waves with that goal's tint and sends them out faster. */
  let goalField = null;
  const HINT_IDLE = 'Pick a goal and a sample plays here.';
  function dotField(canvas, mark, hero) {
    const ctx = canvas.getContext('2d');
    const GAP = 17, DOT = 1.15, SIGMA = 30, TRAVEL = 3.6; // grid px, dot radius px, wave width px, seconds to cross
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const BRAND = rgb('#f08ee2'), GREY = 165;
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    let W = 0, H = 0, ox = 0, oy = 0, maxR = 1, dots = [];
    let raf = 0, running = false, active = true, offAt = 0, dead = false;
    let col = BRAND.slice(), colTo = BRAND, amp = 1, ampTo = 1, every = 2.8, everyTo = 2.8;
    let waves = [], nextAt = 0, lastT = 0;

    function layout() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; dots = [];
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const m = mark.getBoundingClientRect();
      ox = m.left + m.width / 2 - r.left; oy = m.top + m.height / 2 - r.top;
      maxR = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
      // Dots behind the mark and copy are dimmed so the text stays easy to read.
      const boxes = [...hero.children].map(e => e.getBoundingClientRect());
      const L = Math.min(...boxes.map(b => b.left)) - r.left, R = Math.max(...boxes.map(b => b.right)) - r.left;
      const T = Math.min(...boxes.map(b => b.top)) - r.top, B = Math.max(...boxes.map(b => b.bottom)) - r.top;
      const tx = (L + R) / 2, ty = (T + B) / 2, rx = (R - L) / 2 + 34, ry = (B - T) / 2 + 30;
      for (let y = oy % GAP; y < H; y += GAP) for (let x = ox % GAP; x < W; x += GAP) {
        const dx = x - ox, dy = y - oy;
        const edge = 1 - ss(.5, 1.02, Math.hypot(dx / (W * .56), dy / (H * .52)));
        const clear = .16 + .84 * ss(.8, 1.25, Math.hypot((x - tx) / rx, (y - ty) / ry));
        if (edge > .01) dots.push({ x, y, d: Math.hypot(dx, dy), base: edge * clear });
      }
    }

    function draw(t, rings) {
      ctx.clearRect(0, 0, W, H);
      const since = waves.length ? t - waves[waves.length - 1] : 9;
      const bump = since < .7 ? Math.sin(since / .7 * Math.PI) : 0;
      const c = col.map(v => v | 0).join(',');
      const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, maxR * .5);
      glow.addColorStop(0, `rgba(${c},${(.085 + .045 * bump * amp).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      for (const p of dots) {
        let k = 0;
        for (const R of rings) {
          const q = (p.d - R) / SIGMA;
          if (q > -3 && q < 3) k += Math.exp(-q * q) * (1 - R / (maxR + 60));
        }
        k = Math.min(1, k * amp);
        const amb = .5 + .5 * Math.sin(p.d / 30 - t * 2.1); // a slow ripple that never stops
        const a = p.base * (.3 + .12 * amb + .6 * k);
        if (a < .01) continue;
        ctx.fillStyle = `rgba(${(GREY + (col[0] - GREY) * k) | 0},${(GREY + (col[1] - GREY) * k) | 0},${(GREY + (col[2] - GREY) * k) | 0},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, DOT * (1 + .25 * amb + 1.1 * k), 0, 6.2832); ctx.fill();
      }
      mark.style.scale = (1 + .06 * bump * amp).toFixed(4);
    }

    function frame(now) {
      raf = 0;
      if (dead) return;
      if ((!active && now > offAt) || !dots.length) { running = false; return; }
      const t = now / 1000; lastT = t;
      col = col.map((v, i) => v + (colTo[i] - v) * .08);
      amp += (ampTo - amp) * .06; every += (everyTo - every) * .06;
      if (t >= nextAt) { waves.push(t); nextAt = t + every; }
      const speed = maxR / TRAVEL;
      waves = waves.filter(w0 => (t - w0) * speed < maxR + 60);
      draw(t, waves.map(w0 => (t - w0) * speed));
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (dead || running || !active || !dots.length) return;
      running = true; nextAt = Math.min(nextAt, performance.now() / 1000 + .2);
      raf = requestAnimationFrame(frame);
    }
    // Reduced motion: one still frame with a single ring, re-drawn when the tint changes.
    const still = () => { if (dots.length) { col = colTo.slice(); draw(1.2, [maxR * .38]); mark.style.scale = ''; } };

    const ro = new ResizeObserver(() => { layout(); RM ? still() : start(); });
    ro.observe(canvas);
    document.fonts?.ready.then(() => { if (!dead) { layout(); if (RM) still(); } });

    return {
      setActive(on) {
        if (on === active) return;
        active = on;
        if (on) { if (!RM) start(); } else offAt = performance.now() + 600; // keep animating while the panel fades out
      },
      focus(tint) {
        colTo = tint ? rgb(tint) : BRAND; ampTo = tint ? 1.45 : 1; everyTo = tint ? 1.5 : 2.8;
        if (RM) return still();
        if (tint && lastT - (waves[waves.length - 1] ?? -9) > .45) nextAt = 0; // answer the hover with a wave now
      },
      destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); },
    };
  }

  VIEWS.goals = {
    left: () => `
      <h1 class="ob-h1">What brings you here?</h1>
      <p class="ob-sub">Select all that fits your goals, so Clueso feels made for you.</p>
      <div class="ob-body opt-list" role="group" aria-label="What you want to create">
        ${GOALS.map(g => `<button type="button" class="opt" role="checkbox" aria-checked="${S.goals.includes(g.id)}" data-goal="${g.id}" style="--tint:${g.tint}">
          <span class="opt-ic">${icon(g.ic, 17)}</span>
          <span class="opt-txt"><span class="opt-t">${g.t}</span><span class="opt-d">${g.d}</span></span>
          <span class="opt-cb" aria-hidden="true">${icon('check', 11)}</span>
        </button>`).join('')}
      </div>
      <div class="ob-foot foot-2">
        <button class="btn btn-sec" data-act="explore">I'm just exploring</button>
        <button class="btn btn-primary" data-act="next" ${S.goals.length ? '' : 'disabled'}>Continue</button>
      </div>`,
    right: () => `
      <canvas class="pr-dots" aria-hidden="true"></canvas>
      <div class="pr-hero">
        <img class="pr-mark" src="${LOGO('mark-solid-darkbg')}" alt="Clueso">
        <h2 class="pr-h">Make something beautiful</h2>
        <p class="pr-hint">${HINT_IDLE}</p>
      </div>
      <div class="gp">
        <div class="gp-head">
          <img class="gp-mark" src="${LOGO('mark-solid-darkbg')}" alt="">
          <p class="gp-eyebrow">Preview</p>
          <h2 class="gp-h">Here's what you'll make</h2>
          <p class="gp-sub">Each pick adds its templates and tools to your workspace. Add any others that fit.</p>
        </div>
        <div class="gp-list"></div>
      </div>`,
    bind() {
      goalField = dotField($('.pr-dots'), $('.pr-mark'), $('.pr-hero'));
      cleanups.push(() => { goalField.destroy(); goalField = null; });
      syncClips();
      // Hovering (or tabbing to) a goal names it in the panel and tints the waves.
      const hint = $('.pr-hint');
      let hov = null, foc = null, shown = null;
      const show = () => {
        const id = hov || foc;
        if (id === shown) return;
        shown = id;
        goalField.focus(id ? GOALS.find(g => g.id === id).tint : null);
        hint.innerHTML = id ? `Click to preview <b>${GOAL_CLIPS[id].t}</b>` : HINT_IDLE;
        hint.classList.remove('swap'); void hint.offsetWidth; hint.classList.add('swap');
      };
      $$('.opt').forEach(o => {
        o.addEventListener('pointerenter', () => { hov = o.dataset.goal; show(); });
        o.addEventListener('pointerleave', () => { hov = null; show(); });
        o.addEventListener('focus', () => { if (o.matches(':focus-visible')) { foc = o.dataset.goal; show(); } });
        o.addEventListener('blur', () => { foc = null; show(); });
      });
    },
    click(a, e, next) {
      const opt = e.target.closest('[data-goal]');
      if (opt) {
        const id = opt.dataset.goal, on = !S.goals.includes(id);
        S.goals = on ? [...S.goals, id] : S.goals.filter(g => g !== id);
        opt.setAttribute('aria-checked', on); save();
        $('[data-act="next"]').disabled = !S.goals.length;
        syncClips(on ? id : null);
      }
      if (a === 'next' || a === 'explore') next();
    },
  };

  /* ---- step 2: profile ---- */
  const ROLES = ['Designer', 'Product manager', 'Marketer', 'Founder / Executive', 'Engineer', 'Customer success', 'Sales', 'Operations', 'Educator / Trainer', 'Student', 'Other'];
  const picRow = kind => {
    const has = kind === 'user' ? S.avatar : S.wsAvatar;
    return `<div class="pic-row" data-pic="${kind}">
      ${kind === 'user' ? userAvatar('md') : wsAvatar('md')}
      <button type="button" class="btn btn-sec sm" data-pic-replace>${icon('refresh', 13)}Replace</button>
      <button type="button" class="btn btn-sec sm" data-pic-remove ${has ? '' : 'hidden'}>${icon('trash', 13)}Remove</button>
      <input type="file" accept="image/*" hidden data-pic-input aria-label="Upload picture">
    </div>`;
  };
  function bindPic(kind, after) {
    const row = $(`[data-pic="${kind}"]`), inp = $('[data-pic-input]', row), rm = $('[data-pic-remove]', row);
    const set = v => { if (kind === 'user') S.avatar = v; else S.wsAvatar = v; save(); refreshAvatars(); rm.hidden = !v; after && after(); };
    $('[data-pic-replace]', row).addEventListener('click', () => inp.click());
    inp.addEventListener('change', async () => {
      const f = inp.files[0]; inp.value = '';
      try { set(await readImage(f)); } catch (err) { toast('Pick a PNG, JPG or GIF image.'); }
    });
    rm.addEventListener('click', () => set(null));
  }
  const stripes = `<svg class="badge-stripes" viewBox="33 0 67 67" aria-hidden="true"><defs><linearGradient id="bsg" x1="100" y1="0" x2="40" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#FE89EB"/><stop offset="1" stop-color="#C12EAF"/></linearGradient></defs><path d="M69.7071 1.70711L98.2929 30.2929C98.9229 30.9229 100 30.4767 100 29.5858V3C100 1.34315 98.6569 0 97 0H70.4142C69.5233 0 69.0771 1.07714 69.7071 1.70711Z" fill="url(#bsg)"/><path d="M50.5858 0.585788L99.4142 49.4142C99.7893 49.7893 100 50.298 100 50.8284V65.5858C100 66.4767 98.9229 66.9229 98.2929 66.2929L33.7071 1.70711C33.0771 1.07714 33.5233 0 34.4142 0H49.1716C49.702 0 50.2107 0.210716 50.5858 0.585788Z" fill="url(#bsg)"/></svg>`;
  let pendulum = null;
  VIEWS.profile = {
    left: () => `
      <h1 class="ob-h1">Set your profile</h1>
      <p class="ob-sub">Help us personalize your experience, we pre-filled some details for you.</p>
      <div class="ob-body form">
        <div class="row2">
          <div class="field"><span class="lbl">Profile picture</span>${picRow('user')}</div>
          <div class="field"><span class="lbl">Workspace picture</span>${picRow('ws')}</div>
        </div>
        <div class="row2">
          <label class="field" data-req="first"><span class="lbl">First name</span><input class="inp" id="fn" value="${esc(S.first)}" autocomplete="given-name" aria-required="true"></label>
          <label class="field"><span class="lbl">Last name</span><input class="inp" id="ln" value="${esc(S.last)}" autocomplete="family-name"></label>
        </div>
        <div class="field" data-req="role">
          <span class="lbl" id="role-lbl">Your role</span>
          <button type="button" class="select" id="role" aria-labelledby="role-lbl" aria-haspopup="listbox"><span class="select-val">${esc(S.role || 'Select role')}</span>${chev(14)}</button>
        </div>
        <label class="field" data-req="ws"><span class="lbl">Workspace name</span><input class="inp" id="wsn" value="${esc(S.wsName)}" maxlength="60" autocomplete="organization" aria-required="true"></label>
      </div>
      <div class="ob-foot"><button class="btn btn-primary block" data-act="next">Looks good, continue</button></div>`,
    right: () => `
      <div class="lan-drop"><div class="lanyard" id="lanyard">
        <div class="strap" aria-hidden="true"><div class="strap-txt">${`<span>Clueso</span><img src="${LOGO('mark-neutral-darkbg')}" alt="">`.repeat(4)}</div></div>
        <div class="clip" aria-hidden="true"></div>
        <div class="cord" aria-hidden="true"></div>
        <div class="badge" id="badge" aria-label="Your Clueso badge preview">
          <span class="badge-hole"></span>${stripes}
          <div class="badge-name"><span data-b-first>${esc(S.first)}</span><span data-b-last>${esc(S.last)}</span></div>
          <div class="badge-role" data-b-role>${esc(S.role)}</div>
          <div class="badge-ws">${wsAvatar('badge-ws-pic')}<span class="badge-ws-name" data-b-ws>${esc(S.wsName.trim())}</span></div>
          <div class="badge-photo" data-b-photo style="${S.avatar ? `background-image:url(${S.avatar})` : ''}">${S.avatar ? '' : esc(initials(S.first, S.last))}</div>
        </div>
      </div></div>
      <button class="btn btn-sec sm pop show" data-act="confetti">Pop confetti</button>`,
    bind() {
      const nextBtn = $('[data-act="next"]');
      // Continue needs a first name, a role and a workspace name; each one still missing gets a pink outline.
      const check = () => {
        const pending = { first: !S.first.trim(), role: !S.role, ws: !S.wsName.trim() };
        Object.entries(pending).forEach(([k, on]) => $(`[data-req="${k}"]`).classList.toggle('pending', on));
        nextBtn.disabled = Object.values(pending).some(Boolean);
      };
      check();
      later(() => $('.pop')?.classList.remove('show'), 4500);
      bindPic('user', () => pendulum?.nudge(.5));
      bindPic('ws', () => pendulum?.nudge(.5)); // refreshAvatars() also updates the badge's workspace picture
      [['fn', 'first', 'b-first'], ['ln', 'last', 'b-last']].forEach(([id, k, b]) => {
        $('#' + id).addEventListener('input', e => {
          S[k] = e.target.value; save();
          $(`[data-${b}]`).textContent = S[k];
          refreshAvatars(); check(); pendulum?.nudge(.12);
        });
      });
      $('#role').addEventListener('click', e => {
        const btn = e.currentTarget;
        openMenu(btn, ROLES.map(r => ({ label: r, value: r, checked: r === S.role })), it => {
          S.role = it.value; save();
          $('.select-val', btn).textContent = it.value;
          const rl = $('[data-b-role]'); rl.textContent = S.role; rl.style.animation = 'none'; void rl.offsetWidth; rl.style.animation = '';
          check(); pendulum?.nudge(.9); btn.focus();
        }, { matchWidth: true });
      });
      $('#wsn').addEventListener('input', e => {
        S.wsName = e.target.value; save();
        $('[data-b-ws]').textContent = S.wsName.trim();
        refreshAvatars(); check(); pendulum?.nudge(.12);
      });
      pendulum = startPendulum();
    },
    click(a, e, next) {
      if (a === 'next') next();
      if (a === 'confetti') { const r = $('#badge').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 40); pendulum?.nudge(1.4); }
    },
  };
  function startPendulum() {
    const lan = $('#lanyard'), badge = $('#badge'), panel = $('.ob-right');
    if (!lan) return null;
    let th = RM ? 0 : .34, w = 0, drag = false, off = 0, last = performance.now(), lastT = 0, raf;
    const K = 24, C = 1.5, MAX = 1.05;
    const anchor = () => { const r = panel.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - 28 }; };
    const angleAt = (x, y) => { const a = anchor(); return Math.atan2(x - a.x, y - a.y); };
    function frame(t) {
      const dt = Math.min(.033, (t - last) / 1000); last = t;
      if (!drag && !RM) { w += (-K * Math.sin(th) - C * w) * dt; th += w * dt; }
      lan.style.transform = `rotate(${(-th * 180 / Math.PI).toFixed(3)}deg)`;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    const down = e => {
      drag = true; badge.setPointerCapture(e.pointerId);
      off = th - angleAt(e.clientX, e.clientY); lastT = performance.now(); w = 0;
    };
    const move = e => {
      if (!drag) return;
      const now = performance.now(), nt = Math.max(-MAX, Math.min(MAX, angleAt(e.clientX, e.clientY) + off));
      const dt = Math.max(.008, (now - lastT) / 1000);
      w = w * .5 + ((nt - th) / dt) * .5; th = nt; lastT = now;
    };
    const up = () => { if (!drag) return; drag = false; w = Math.max(-7, Math.min(7, w)); };
    badge.addEventListener('pointerdown', down);
    badge.addEventListener('pointermove', move);
    badge.addEventListener('pointerup', up);
    badge.addEventListener('pointercancel', up);
    cleanups.push(() => cancelAnimationFrame(raf));
    return { nudge: v => { if (!RM) w += v * (Math.random() < .5 ? -1 : 1); } };
  }

  /* ---- step 3: ideas ---- */
  const cursorSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.04 4.69a.5.5 0 0 1 .65-.65l16 6.5a.5.5 0 0 1-.06.95l-6.13 1.58a2 2 0 0 0-1.43 1.43l-1.58 6.13a.5.5 0 0 1-.95.06z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  const TEMPLATES = [
    { t: 'Product Update Announcement', d: 'Announce a feature update with a fast, kinetic teaser. Type slides in, a cursor clicks, and the feature name lands — no recording or narration needed.',
      prev: `<div class="tpl-prev tp-launch"><div class="tl-row"><span class="tl-tile a"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#fff"/></svg></span><span class="tl-tile b">${burst('#fff', 14)}</span><span class="tl-tile c"><span class="tl-ring"></span></span></div><span class="tl-cursor">${cursorSVG}</span></div>` },
    { t: 'Hero Product Marketing Video', d: 'A professional product marketing video template featuring a hook, demo, proof & close. A complete product story in 72 seconds. Record your screen once, drop in customer logos, and walk away with a launch-ready video. Ideal for SaaS teams.',
      prev: '<div class="tpl-prev tp-hero"><div class="grid"></div><div class="cell"><span>Unorganized Data?</span><span>Too many tabs?</span><span>Meet Acme.</span></div></div>' },
    { t: 'SaaS Feature Walkthrough', d: 'Walk through a feature in a polished product frame: branded intro, zooms on every click, and a clean outro with your logo.',
      prev: '<div class="tpl-prev tp-acme"><div class="acme-logo"><i></i>Acme</div><div class="acme-win"><div class="aw-side"><b>Acme</b><span></span><span></span><span></span><span></span></div><div class="aw-main"><b>Overview</b><div class="aw-cards"><i></i><i></i><i></i></div><div class="aw-chart"></div></div></div></div>' },
    { t: 'AI Evaluation Explainer', d: 'Explain how your team evaluates model quality — rubric, scoring and examples — narrated in a calm, technical voice.',
      prev: `<div class="tpl-prev tp-ai"><h5>AI Evaluation</h5><p>Scoring model outputs, consistently</p><div class="bars">${[62, 80, 45, 92, 70, 55, 86, 74].map((h, i) => `<i style="height:${h}%;animation-delay:${i * .2}s"></i>`).join('')}</div></div>` },
    { t: 'Workplace Safety & OSHA Training', d: 'A compliance training template with chapters, knowledge checks and clear on-screen callouts for every rule.',
      prev: '<div class="tpl-prev tp-osha"><h5>Workplace Safety &amp; OSHA</h5><div class="haz"></div></div>' },
    { t: 'How-to Tutorial', d: 'Record the steps once — Clueso adds zooms, highlights and a voiceover that explains every click.',
      prev: `<div class="tpl-prev tp-tables"><h5>How to Insert &amp; Edit Tables</h5><div class="doc"><i style="width:70%"></i><i></i><i style="width:85%"></i><div class="tbl">${'<span></span>'.repeat(9)}</div></div></div>` },
    { t: 'Build an App Teaser', d: 'A cinematic opener for product launches: bold type, warm gradients and a soundtrack that lands on the reveal.',
      prev: '<div class="tpl-prev tp-app"><h5>Build an app</h5><p>From idea to launch in a weekend</p></div>' },
    { t: 'How Your Heart Pumps Blood', d: 'Teach a concept step by step with illustrated scenes, labels and a friendly narrator.',
      prev: '<div class="tpl-prev tp-heart"><h5>How Your Heart Pumps Blood</h5><svg viewBox="0 0 100 90"><path d="M50 84C20 62 6 46 6 28 6 14 17 5 29 5c9 0 16 5 21 13C55 10 62 5 71 5c12 0 23 9 23 23 0 18-14 34-44 56Z" fill="none" stroke="#a8432f" stroke-width="3"/><path d="M50 18v40M38 34h24" stroke="#a8432f" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg></div>' },
  ];
  VIEWS.ideas = {
    left: () => {
      const rec = recommended();
      return `
      <h1 class="ob-h1">Let's make your first video</h1>
      <p class="ob-sub">Based on what you want to make, here are a few ways to start. Pick one to continue.</p>
      <div class="ob-body idea-list">
        ${IDEAS.map(i => `<button type="button" class="idea ${i.id === rec ? 'rec' : ''}" data-idea="${i.id}">
          ${i.id === 'mcp' ? trio() : `<span class="idea-ic" style="--tint:${i.tint}">${icon(i.ic, 18)}</span>`}
          <span><span class="idea-t">${i.t}${i.id === rec ? '<span class="rec-badge">Recommended for you</span>' : ''}</span><span class="idea-d">${i.d}</span></span>
        </button>`).join('')}
      </div>
      <div class="later"><button class="link-later" data-act="later">I'll create a video later</button></div>`;
    },
    right: () => {
      const cards = TEMPLATES.map(t => `<article class="tpl" data-tpl>${t.prev}<div class="tpl-cap"><h4>${t.t}</h4><p>${t.d}</p></div></article>`).join('');
      return `<div class="gal" id="gal"><div class="gal-set">${cards}</div><div class="gal-set" aria-hidden="true">${cards}</div></div>`;
    },
    bind() { startAutoScroll($('#gal')); },
    click(a, e) {
      const idea = e.target.closest('[data-idea]')?.dataset.idea;
      if (idea) CREATE[idea]();
      if (a === 'later') go('/home');
      if (e.target.closest('[data-tpl]')) CREATE.prompt(`Use the “${e.target.closest('[data-tpl]').querySelector('h4').textContent}” template for `);
    },
  };
  function startAutoScroll(el) {
    if (!el || RM) return;
    const sets = $$('.gal-set', el);
    let pos = 0, hover = false, last = performance.now(), raf;
    el.addEventListener('mouseenter', () => { hover = true; });
    el.addEventListener('mouseleave', () => { hover = false; pos = el.scrollTop; });
    function f(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (!hover && !document.hidden) {
        const H = sets[1].offsetTop - sets[0].offsetTop;
        pos += 16 * dt;
        if (pos >= sets[1].offsetTop) pos -= H;
        el.scrollTop = pos;
      }
      raf = requestAnimationFrame(f);
    }
    raf = requestAnimationFrame(f);
    cleanups.push(() => cancelAnimationFrame(raf));
  }

  /* =========================================================
     CREATE FLOWS (modals) — shared by ideas + home
     ========================================================= */
  const headRow = (title, sub, xl) => `<div class="m-headrow"><div><h3 class="m-title ${xl ? 'xl' : ''}">${title}</h3>${sub ? `<p class="m-sub">${sub}</p>` : ''}</div><button class="m-x" data-close aria-label="Close">${icon('x', 15)}</button></div>`;
  const toEditor = (p, msg) => { closeModal(true); if (msg) toast(msg); go('/guide/' + p.id); };

  const CLIENTS = {
    claude: { name: 'Claude', g: G.claude, steps: ['In Claude, open <b>Settings → Connectors</b>.', 'Click <b>Add custom connector</b>.', 'Paste the Connection URL above into the URL field, name it <b>Clueso</b>, then click <b>Add</b>.', 'In the browser tab that opens, sign in to Clueso and click <b>Allow</b>. Clueso now appears in the tools menu of every chat.'] },
    chatgpt: { name: 'ChatGPT', g: G.chatgpt, steps: ['In ChatGPT, open <b>Settings → Apps &amp; Connectors</b>.', 'Under <b>Advanced settings</b>, turn on <b>Developer mode</b>.', 'Click <b>Create</b>, paste the Connection URL above, name it <b>Clueso</b> and save.', 'Sign in to Clueso when prompted and click <b>Allow</b>. Pick Clueso from the <b>+</b> menu in any chat.'] },
    gemini: { name: 'Gemini CLI', g: G.gemini, steps: ['Open <code>~/.gemini/settings.json</code>.', `Under <code>mcpServers</code>, add <code>"clueso": { "httpUrl": "${MCP_URL}" }</code>.`, 'Restart Gemini CLI and run <code>/mcp auth clueso</code>.', 'Sign in to Clueso in the browser tab that opens and click <b>Allow</b>.'] },
    claudecode: { name: 'Claude Code', g: '>_', term: true, steps: [`In your terminal, run <code>claude mcp add --transport http clueso ${MCP_URL}</code>.`, 'Start Claude Code and run <code>/mcp</code>.', 'Pick <b>clueso</b> and choose <b>Authenticate</b>.', 'Sign in to Clueso and click <b>Allow</b>.'] },
    cursor: { name: 'Cursor', g: '⌘', term: true, steps: ['In Cursor, open <b>Settings → MCP &amp; Integrations</b>.', 'Click <b>New MCP server</b>.', `Add <code>"clueso": { "url": "${MCP_URL}" }</code> to <code>mcp.json</code> and save.`, 'Click <b>Needs login</b> next to Clueso, sign in and click <b>Allow</b>.'] },
  };
  const ctab = (k, sel) => `<button type="button" class="ctab" role="tab" aria-selected="${k === sel}" data-client="${k}"><span class="g ${CLIENTS[k].term ? 'term' : ''}">${CLIENTS[k].g}</span>${CLIENTS[k].name}</button>`;
  async function copyText(btn, text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    const html = btn.innerHTML;
    btn.classList.add('ok'); btn.innerHTML = `${icon('check', 13)}Copied`;
    setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = html; }, 1600);
  }

  const CREATE = {
    /* Create from Claude, ChatGPT, or Gemini */
    mcp() {
      const [plabel, ptext] = mcpPrompt();
      const m = openModal(`
        <div class="m-headrow"><div>${trio('lg')}</div><button class="m-x" data-close aria-label="Close">${icon('x', 15)}</button></div>
        <h3 class="m-title">Make videos from Claude, ChatGPT or Gemini</h3>
        <p class="m-sub">Create videos straight from the AI client you work in.</p>
        <div class="m-sec"><span class="lbl">Connection URL</span>
          <div class="copy-field"><code>${MCP_URL}</code><button class="btn-copy" data-copy="url">${icon('copy', 13)}Copy</button></div></div>
        <div class="m-sec"><span class="lbl">Connect your client</span>
          <div class="client-tabs" role="tablist">${['claude', 'chatgpt', 'gemini'].map(k => ctab(k, 'claude')).join('')}<button type="button" class="more-clients" data-act="more">More clients ${icon('arrowRight', 12)}</button></div>
          <ol class="steps" id="mcp-steps"></ol></div>
        <div class="m-sec"><span class="lbl">Try this prompt · ${plabel}</span>
          <div class="copy-field prompt"><p>${ptext}</p><button class="btn-copy" data-copy="prompt">${icon('copy', 13)}Copy</button></div></div>
        <div class="m-actions end"><button class="btn btn-primary" data-act="setup">Set up Clueso MCP</button></div>`, { label: 'Make videos from Claude, ChatGPT or Gemini' });
      const steps = k => { $('#mcp-steps', m).innerHTML = CLIENTS[k].steps.map(s => `<li><span>${s}</span></li>`).join(''); };
      steps('claude');
      m.addEventListener('click', e => {
        const t = e.target.closest('[data-client]');
        if (t) { $$('[data-client]', m).forEach(x => x.setAttribute('aria-selected', x === t)); steps(t.dataset.client); }
        const c = e.target.closest('[data-copy]');
        if (c) copyText(c, c.dataset.copy === 'url' ? MCP_URL : ptext);
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'more') { e.target.closest('[data-act]').insertAdjacentHTML('beforebegin', ctab('claudecode') + ctab('cursor')); e.target.closest('[data-act]').remove(); }
        if (a === 'setup') { closeModal(); toast('Waiting for your AI client to connect… Finish the steps there.'); later(() => go('/home'), 900); }
      });
    },

    /* Translate an existing video */
    translate() {
      let pick = null, fileCount = 0;
      const m = openModal(`
        ${headRow('Translator', 'Upload a video you\'d like to translate, or choose from your existing projects.')}
        <div class="lang-row">
          <div class="field"><span class="lbl">Input</span>${langSelect('in', 'en')}</div>
          <span class="lang-arrow">${icon('arrowRight', 13)}</span>
          <div class="field"><span class="lbl">Output</span>${langSelect('out', 'es')}</div>
        </div>
        <div id="tr-up">${dropzone('.mp4, .mov, .webm')}</div>
        <div id="tr-pick" hidden><div class="pick-list">${S.projects.map(p => `<button type="button" class="pick" role="radio" aria-checked="false" data-p="${p.id}"><span class="th"><img src="${LOGO('mark-neutral-darkbg')}" alt=""></span><span><b>${esc(p.name)}</b><small>${fmtTime(p.dur)} · English</small></span></button>`).join('')}</div></div>
        <p class="or-line" id="tr-or">or <button class="link-pink" data-act="existing">choose from an existing project</button></p>
        <div class="rules" id="tr-rules" hidden>
          <button type="button" class="menu-it" data-rule>Keep brand and product names untranslated<span class="tgl on"></span></button>
          <button type="button" class="menu-it" data-rule>Translate on-screen text<span class="tgl on"></span></button>
          <button type="button" class="menu-it" data-rule>Clone the original speaker's voice<span class="tgl"></span></button>
          <textarea placeholder="Glossary, e.g. “Workspace” → “Espacio de trabajo”" aria-label="Glossary"></textarea>
        </div>
        <div class="m-actions">
          <button class="btn btn-sec" data-act="rules" aria-expanded="false">Customize translation rules</button><span class="sp"></span>
          <button class="btn btn-sec" data-close>Cancel</button>
          <button class="btn btn-primary" data-act="go" disabled>Translate</button>
        </div>`, { label: 'Translator' });
      const goBtn = $('[data-act="go"]', m);
      const dz = bindDropzone($('#tr-up', m), fs => { fileCount = fs.length; sync(); });
      const sync = () => { goBtn.disabled = !(fileCount || pick); };
      bindLangSelects(m);
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'existing') {
          const showPick = $('#tr-pick', m).hidden;
          $('#tr-pick', m).hidden = !showPick; $('#tr-up', m).hidden = showPick;
          e.target.textContent = showPick ? 'upload a new video instead' : 'choose from an existing project';
          if (showPick) dz.reset(); else { pick = null; $$('.pick', m).forEach(x => x.setAttribute('aria-checked', 'false')); }
          sync();
        }
        const p = e.target.closest('[data-p]');
        if (p) { pick = p.dataset.p; $$('.pick', m).forEach(x => x.setAttribute('aria-checked', x === p)); sync(); }
        if (a === 'rules') { const r = $('#tr-rules', m); r.hidden = !r.hidden; e.target.setAttribute('aria-expanded', !r.hidden); }
        const rule = e.target.closest('[data-rule]');
        if (rule) $('.tgl', rule).classList.toggle('on');
        if (a === 'go') {
          const out = langName($('[data-lang="out"]', m).dataset.code);
          const base = pick ? S.projects.find(x => x.id === pick).name : dz.files[0].name.replace(/\.[^.]+$/, '');
          busy(goBtn, 'Translating…');
          soon(m, () => toEditor(newProject(`${base} (${out})`, 72), `Your ${out} version is ready to review.`), 1400);
        }
      });
    },

    /* Upload slide decks */
    slides() {
      const m = openModal(`
        ${headRow('Upload files to create a video', 'Upload a slide deck, document, or image to create a video.')}
        ${dropzone('.pdf, .ppt, .pptx, .png, .jpg, .jpeg', true)}
        <button class="btn btn-sec block drive" data-act="drive">${icon('cloud', 16)}Choose from Google Drive</button>
        <textarea class="ta" placeholder="(optional) Enter any additional context or instructions for creating the video. This affects the script and voiceover generation." aria-label="Additional context"></textarea>
        <div class="m-actions">
          <span class="lbl-inline">Input language</span>${langSelect('in', 'en', 'auto')}
          <button class="info-dot" data-tip="The language your slides are written in. The voiceover uses it too." aria-label="About input language">i</button>
          <span class="sp"></span>
          <button class="btn btn-sec" data-act="settings">${icon('gear', 14)}Settings</button>
          <button class="btn btn-primary" data-act="go" disabled>Create</button>
        </div>`, { label: 'Upload files to create a video' });
      const goBtn = $('[data-act="go"]', m);
      const dz = bindDropzone(m, fs => { goBtn.disabled = !fs.length; });
      bindLangSelects(m);
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'drive') toast('The Google Drive picker opens here in the live product.');
        if (a === 'settings') settingsMenu(e.target.closest('[data-act]'));
        if (a === 'go') {
          busy(goBtn, 'Creating…');
          soon(m, () => toEditor(newProject(dz.files[0].name.replace(/\.[^.]+$/, ''), 95), 'Script and voiceover drafted from your slides.'), 1500);
        }
      });
    },

    /* Upload screen recording */
    upload() {
      const m = openModal(`
        ${headRow('Upload videos', 'Upload a screen recording. Get a studio-quality video and a step-by-step article.')}
        ${dropzone('.mp4, .mov, .webm')}
        <button class="btn btn-sec block drive" data-act="drive">${icon('cloud', 16)}Choose from Google Drive</button>
        <div class="m-actions">
          <span class="lbl-inline">Input language</span>${langSelect('in', 'en', 'auto')}
          <button class="info-dot" data-tip="The language spoken in your recording. Clueso writes the script in it." aria-label="About input language">i</button>
          <span class="sp"></span>
          <button class="btn btn-sec" data-act="settings">${icon('gear', 14)}Settings</button>
          <button class="btn btn-primary" data-act="go" disabled>Create</button>
        </div>`, { label: 'Upload videos' });
      const goBtn = $('[data-act="go"]', m);
      const dz = bindDropzone(m, fs => { goBtn.disabled = !fs.length; });
      bindLangSelects(m);
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'drive') toast('The Google Drive picker opens here in the live product.');
        if (a === 'settings') settingsMenu(e.target.closest('[data-act]'));
        if (a === 'go') {
          busy(goBtn, 'Uploading…');
          soon(m, () => toEditor(newProject(dz.files[0].name.replace(/\.[^.]+$/, ''), 84), 'Polishing your recording: filler words removed, zooms added.'), 1500);
        }
      });
    },

    /* Create with a prompt */
    prompt(seed = '') {
      const IDEA_PH = ['Make a video explaining how a heart pumps blood', 'Make a launch teaser for our new analytics dashboard', 'Explain how compound interest grows over time', 'Turn our onboarding checklist into a 60-second video'];
      const CHIPS = ['Facts about the Apollo 11 landing', 'Turn my doc into a video', 'How music apps recommend songs', 'Explain black holes simply', 'Pitch my startup in 60 seconds', 'How vaccines train your immune system'];
      const m = openModal(`
        ${headRow('Describe the video you want', 'Clueso writes the script, builds the scenes and narrates it. You can change any of it afterwards.', true)}
        <div class="pbox">
          ${promptField('pr-ta', IDEA_PH[0], seed)}
          <div class="attach" id="pr-att"></div>
          <div class="pb-bar">
            <button class="ib sq" data-act="attach" aria-label="Attach a document">${icon('plus', 15)}</button>
            <button class="ib" data-act="enhance" aria-label="Improve prompt" title="Improve prompt">${icon('wand', 15)}</button>
            <input type="file" hidden id="pr-file" accept=".pdf,.doc,.docx,.txt,.md,.ppt,.pptx">
            <span class="sp"></span>
            <button class="ib" data-act="mic" aria-label="Dictate" aria-pressed="false">${icon('mic', 16)}</button>
            <button class="btn btn-primary sm" data-act="go" disabled>Create</button>
          </div>
        </div>
        <div class="chips"><div class="chips-scroll" id="chips">${CHIPS.map(c => `<button type="button" class="chip">${c}</button>`).join('')}</div><button class="ib sq xs" data-act="chips-next" aria-label="More suggestions">${icon('chevronRight', 13)}</button></div>`,
        { cls: 'wide', label: 'Describe the video you want' });
      const ta = $('#pr-ta', m), goBtn = $('[data-act="go"]', m), att = $('#pr-att', m), fileIn = $('#pr-file', m);
      const attached = [];
      const sync = bindPromptField(ta, IDEA_PH, () => { goBtn.disabled = !(ta.value.trim() || attached.length); }, () => goBtn.click());
      const drawAtt = () => { att.innerHTML = attached.map((f, i) => `<span>${icon('file', 13)}<em>${esc(f.name)}</em><button class="ib xs" data-rm-att="${i}" aria-label="Remove ${esc(f.name)}">${icon('x', 12)}</button></span>`).join(''); sync(); };
      fileIn.addEventListener('change', () => { if (fileIn.files[0]) attached.push(fileIn.files[0]); fileIn.value = ''; drawAtt(); });
      let rec = null;
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        const chip = e.target.closest('.chip');
        if (chip) {
          if (chip.textContent === 'Turn my doc into a video') { fileIn.click(); ta.value = 'Turn the attached doc into a short explainer video'; }
          else ta.value = `Make a video: ${chip.textContent.toLowerCase()}`;
          sync(); ta.focus();
        }
        const rm = e.target.closest('[data-rm-att]');
        if (rm) { attached.splice(+rm.dataset.rmAtt, 1); drawAtt(); }
        if (a === 'attach') fileIn.click();
        if (a === 'chips-next') $('#chips', m).scrollBy({ left: 220 });
        if (a === 'enhance') {
          if (!ta.value.trim()) { toast('Write a prompt first, then I’ll sharpen it.'); ta.focus(); return; }
          ta.value = `${ta.value.trim().replace(/[.\s]+$/, '')}. Open with a one-line hook, keep it under 90 seconds, use clean motion-graphic scenes and a warm, confident voiceover.`;
          sync(); ta.focus();
        }
        if (a === 'mic') {
          const b = e.target.closest('[data-act]');
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          if (rec) { rec.stop(); return; }
          if (!SR) { toast('Voice input needs speech recognition, which this browser doesn’t offer.'); return; }
          rec = new SR(); rec.interimResults = false; rec.lang = 'en-US';
          b.classList.add('rec'); b.setAttribute('aria-pressed', 'true');
          rec.onresult = ev => { ta.value = (ta.value + ' ' + ev.results[0][0].transcript).trim(); sync(); };
          rec.onend = rec.onerror = () => { b.classList.remove('rec'); b.setAttribute('aria-pressed', 'false'); rec = null; };
          rec.start();
        }
        if (a === 'go') {
          const text = ta.value.trim() || `Video from ${attached[0].name}`;
          const name = titleCase(text.replace(/^make (a|an) (video|teaser)( explaining| about|:)?\s*/i, '').split(/\s+/).slice(0, 6).join(' '));
          busy(goBtn, 'Creating…');
          soon(m, () => toEditor(newProject(name, 64), 'Script, scenes and voiceover drafted.'), 1600);
        }
      });
    },

    /* Record screen */
    record() {
      const m = openModal(`
        ${headRow('Install Video Recorder', 'Install the free Clueso extension to capture video recordings of your screen or webcam. We\'ll take you to the web store. Install the extension, then come back here to start a new recording.')}
        <div id="rec-body">
          <div class="store" aria-hidden="true">
            <div class="store-top"><span class="store-logo"><i></i>chrome web store</span><span class="store-search">${icon('search', 10)}Search extensions and themes</span></div>
            <div class="store-tabs"><span>Discover</span><span class="on">Extensions</span><span>Themes</span></div>
            <div class="store-item">
              <span class="store-icon"><img src="${LOGO('mark-neutral-darkbg')}" alt=""></span>
              <h5>Clueso: Create studio-style screen recordings and step-by-step guides.</h5>
              <span class="store-add">Add to Chrome</span>
            </div>
            <div class="store-meta"><span class="v">✓ clueso.io</span><span>5.0 ★ (9 ratings)</span><span class="v">Share</span></div>
            <div class="store-tags"><span>Extension</span><span>Workflow and planning</span><span class="plain">3,000 users</span></div>
            <span class="store-cursor">${cursorSVG.replace('fill="#fff" stroke="#000"', 'fill="#111" stroke="#fff"')}</span>
          </div>
          <button class="btn btn-primary block" style="margin-top:12px;height:38px" data-act="install">Proceed to install ${icon('arrowRight', 14)}</button>
        </div>`, { label: 'Install Video Recorder' });
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'install') {
          busy(e.target.closest('[data-act]'), 'Waiting for the extension…');
          soon(m, () => {
            $('#rec-body', m).innerHTML = `<div class="done-state"><div class="ok">${icon('check', 22)}</div><h3 class="m-title">Clueso Recorder is installed</h3><p class="m-sub">Pick a tab, window or your whole screen. Clueso turns it into a polished video.</p></div>
              <div class="m-actions"><span class="sp"></span><button class="btn btn-sec" data-close>Later</button><button class="btn btn-primary" data-act="start" autofocus>${icon('record', 14)}Start recording</button></div>`;
            $('[data-act="start"]', m).focus();
          }, 1600);
        }
        if (a === 'start') {
          busy(e.target.closest('[data-act]'), 'Starting…');
          soon(m, () => toEditor(newProject('Untitled recording', 48), 'Recording saved. Clueso polished it into a video.'), 1300);
        }
      });
    },
  };

  /* prompt textarea with ghost suggestion + Tab to accept */
  const promptField = (id, ph, value = '') => `
    <div class="pb-field">
      <textarea id="${id}" rows="3" aria-label="Describe the video">${esc(value)}</textarea>
      <div class="ghost" ${value ? 'hidden' : ''}><span class="ghost-t">${esc(ph)}</span><kbd>Tab</kbd></div>
    </div>`;
  function bindPromptField(ta, phs, onChange, onSubmit) {
    const ghost = ta.nextElementSibling, gt = $('.ghost-t', ghost);
    let i = 0;
    const sync = () => { ghost.hidden = !!ta.value; onChange(); };
    ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab' && !e.shiftKey && !ta.value) { e.preventDefault(); ta.value = gt.textContent; sync(); }
      if (e.key === 'Enter' && !e.shiftKey && (e.metaKey || e.ctrlKey || ta.closest('.h-prompt'))) { e.preventDefault(); if (ta.value.trim()) onSubmit(); }
    });
    if (!RM && phs.length > 1) {
      const iv = setInterval(() => {
        if (ta.value || !document.contains(ta)) return;
        i = (i + 1) % phs.length; gt.textContent = phs[i];
        ghost.classList.remove('swap'); void ghost.offsetWidth; ghost.classList.add('swap');
      }, 4000);
      cleanups.push(() => clearInterval(iv));
    }
    sync();
    if (ta.value) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    return sync;
  }

  /* =========================================================
     HOME
     ========================================================= */
  const SURVEY = ['YouTube', 'Newsletter', 'TikTok', 'Conference or event', 'Email', 'Referred by a friend', 'AI search (ChatGPT, Perplexity…)', 'Google search', 'LinkedIn', 'X', 'Instagram', 'Other'];
  const NAV = [['home', 'Home', 'home'], ['projects', 'Projects', 'folder'], ['agent', 'Agent', 'send'], ['chats', 'Chats', 'sparkle'], '-', ['mcp', 'MCP', 'plug'], '-', ['clueprints', 'Clueprints', 'scan'], '-', ['brand', 'Brand kit', 'palette'], ['analytics', 'Analytics', 'bars'], ['settings', 'Settings', 'sliders']];
  const santaHat = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M5 22C8 10 17 3 28 5c5 1 8 6 7 12l-5-3c-3-4-9-4-13 0Z" fill="#d93a3a"/><path d="M28 5c5 1 8 6 7 12" fill="none" stroke="#b02a2a" stroke-width="1.2"/><rect x="2" y="19" width="26" height="7" rx="3.5" fill="#f3f3f3"/><circle cx="35" cy="19" r="4" fill="#f3f3f3"/></svg>';
  const tree = (x, s) => `<path transform="translate(${x} ${120 - 110 * s}) scale(${s})" d="M40 0 58 34H49L68 64H56L78 100H2L24 64H12L31 34H22Z"/><rect x="${x + 36 * s}" y="${120 - 10 * s}" width="${8 * s}" height="${10 * s}"/>`;
  /* "Onboarding" in the sidebar, like "Get started with Clueso": any onboarding question skipped on the
     way in (Skip, "I'm just exploring") is listed here and can be answered right in its popover. */
  const ONB_GOALS = [['demos', 'Product demos'], ['training', 'Training'], ['marketing', 'Marketing'], ['sops', 'SOPs'], ['slides', 'Slide decks'], ['translate', 'Translations'], ['motion', 'Motion graphics'], ['courses', 'Courses']];
  const ONB_QS = [ // [id, question, answered?]
    ['goals', 'What brings you to Clueso?', () => S.goals.length > 0],
    ['name', 'Your name', () => !!S.first.trim()],
    ['role', 'Your role', () => !!S.role],
    ['ws', 'Workspace name', () => !!S.wsName.trim()],
  ];
  const onbLeft = () => ONB_QS.filter(q => !q[2]());
  const onbBar = () => `${Math.round((ONB_QS.length - onbLeft().length) / ONB_QS.length * 100)}%`;
  const onbCard = () => (S.onbHidden || !onbLeft().length) ? '' : `<div class="gs onb">
              <button class="gs-main" data-act="onb" aria-haspopup="dialog" aria-expanded="false">Onboarding<small data-onb-left>${onbLeft().length} left</small><span class="gs-bar"><i style="width:${onbBar()}"></i></span></button>
              <button class="ib xs" data-act="onb-x" aria-label="Hide onboarding checklist">${icon('x', 13)}</button>
            </div>`;
  const onbAnswer = id => ({
    goals: `<div class="onb-chips">${ONB_GOALS.map(([g, t]) => `<button type="button" class="onb-chip" data-onb-goal="${g}" aria-pressed="false">${t}</button>`).join('')}</div>
      <button type="button" class="btn btn-primary sm onb-save" data-onb-save="goals" disabled>Save</button>`,
    role: `<div class="onb-chips">${ROLES.map(r => `<button type="button" class="onb-chip" data-onb-role="${esc(r)}">${esc(r)}</button>`).join('')}</div>`,
    name: `<input class="onb-in" data-onb-in="name" placeholder="First name" aria-label="First name" autocomplete="given-name">
      <button type="button" class="btn btn-primary sm onb-save" data-onb-save="name" disabled>Save</button>`,
    ws: `<input class="onb-in" data-onb-in="ws" placeholder="e.g. Acme Marketing" aria-label="Workspace name">
      <button type="button" class="btn btn-primary sm onb-save" data-onb-save="ws" disabled>Save</button>`,
  })[id];
  // Count and bar on the sidebar card follow the answers given in the popover.
  function syncOnbCard() {
    const n = onbLeft().length, left = $('[data-onb-left]'), bar = $('.onb .gs-bar i');
    if (left) left.textContent = n ? `${n} left` : 'All done';
    if (bar) bar.style.width = onbBar();
  }
  function toggleOnboarding(anchor) {
    if ($('.onb-pop')) { $('.onb-pop').remove(); anchor.setAttribute('aria-expanded', 'false'); return; }
    $$('.gs-pop').forEach(x => x.remove());
    const p = document.createElement('div');
    p.className = 'gs-pop onb-pop';
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Onboarding'); p.tabIndex = -1;
    p.innerHTML = `<h4>Onboarding</h4><p class="onb-sub">You skipped these on the way in. Answer them here and Clueso sets itself up around you.</p>
      <ul>${onbLeft().map(([id, q]) => `<li data-onb-q="${id}"><button type="button" class="onb-qh" aria-expanded="false"><i></i><span>${q}</span>${chev(13)}</button><div class="onb-a" hidden>${onbAnswer(id)}</div></li>`).join('')}</ul>`;
    document.body.appendChild(p);
    anchor.setAttribute('aria-expanded', 'true');
    const r = anchor.getBoundingClientRect(); // opens upwards from the card and grows upwards as a question opens
    Object.assign(p.style, { left: r.left + 'px', bottom: Math.max(8, innerHeight - r.top + 10) + 'px' });
    const close = focus => { p.remove(); anchor.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', off); if (focus) anchor.focus(); };
    const off = e => { if (!p.contains(e.target) && !anchor.contains(e.target)) close(); };
    setTimeout(() => document.addEventListener('mousedown', off), 0);
    cleanups.push(() => document.removeEventListener('mousedown', off));
    $('.onb-qh', p)?.focus({ preventScroll: true });

    const picked = new Set(); // goals, in the order picked
    const answered = li => {
      if (li.classList.contains('done')) return;
      save(); refreshAvatars(); syncOnbCard();
      const qh = $('.onb-qh', li);
      li.classList.add('done'); qh.disabled = true; qh.setAttribute('aria-expanded', 'false');
      $('i', qh).innerHTML = icon('check', 11); $('.onb-a', li).hidden = true;
      p.focus({ preventScroll: true });
      setTimeout(() => { // the answered question folds away
        li.style.height = li.offsetHeight + 'px'; li.classList.add('gone'); void li.offsetHeight; li.style.height = '0px';
        setTimeout(() => {
          li.remove();
          if (onbLeft().length) { $('.onb-qh', p)?.focus({ preventScroll: true }); return; }
          p.innerHTML = `<p class="onb-all">${icon('sparkle', 13)}All answered. Clueso is set up for you.</p>`;
          setTimeout(() => {
            close();
            const card = $('.onb'); if (!card) return;
            card.classList.add('out'); setTimeout(() => { card.remove(); $('.gs-main')?.focus({ preventScroll: true }); }, 300);
          }, 1400);
        }, 320);
      }, 600);
    };
    const commit = id => {
      if (id === 'goals') S.goals = [...picked];
      if (id === 'name') S.first = $('[data-onb-in="name"]', p).value.trim();
      if (id === 'ws') { S.wsName = $('[data-onb-in="ws"]', p).value.trim(); const b = $('.ws-btn .t b'); if (b) b.textContent = S.wsName; }
      answered($(`li[data-onb-q="${id}"]`, p));
    };
    p.onclick = e => {
      const qh = e.target.closest('.onb-qh');
      if (qh) { // one question open at a time
        const opening = qh.getAttribute('aria-expanded') !== 'true';
        $$('li[data-onb-q]', p).forEach(li => { $('.onb-qh', li).setAttribute('aria-expanded', 'false'); $('.onb-a', li).hidden = true; });
        if (opening) { qh.setAttribute('aria-expanded', 'true'); const a = qh.nextElementSibling; a.hidden = false; $('input, button', a)?.focus({ preventScroll: true }); }
        return;
      }
      const g = e.target.closest('[data-onb-goal]');
      if (g) {
        const id = g.dataset.onbGoal;
        if (picked.has(id)) picked.delete(id); else picked.add(id);
        g.setAttribute('aria-pressed', picked.has(id)); $('[data-onb-save="goals"]', p).disabled = !picked.size;
        return;
      }
      const role = e.target.closest('[data-onb-role]');
      if (role) { S.role = role.dataset.onbRole; role.setAttribute('aria-pressed', 'true'); answered(role.closest('li')); return; }
      const s = e.target.closest('[data-onb-save]');
      if (s && !s.disabled) commit(s.dataset.onbSave);
    };
    p.oninput = e => { const i = e.target.closest('[data-onb-in]'); if (i) $(`[data-onb-save="${i.dataset.onbIn}"]`, p).disabled = !i.value.trim(); };
    p.onkeydown = e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(true); }
      else if (e.key === 'Enter' && e.target.matches('[data-onb-in]') && e.target.value.trim()) commit(e.target.dataset.onbIn);
    };
  }
  function renderHome() {
    const projCard = p => `<button class="proj" data-proj="${p.id}">
      <div class="proj-th" style="--h:${p.hue}deg"><img src="${LOGO('mark-neutral-darkbg')}" alt=""><span>${esc(p.name)}</span><em>${fmtTime(p.dur)}</em></div>
      <div class="proj-meta"><b>${esc(p.name)}</b><small>${p.id === 'welcome' ? 'Sample project · Clueso' : 'Edited just now'}</small></div></button>`;
    app.innerHTML = `
    <div class="home ${S.sbCollapsed ? 'collapsed' : ''}">
      ${S.promo ? `<div class="promo"><img src="${LOGO('mark-neutral-lightbg')}" alt=""><span>Our Thanksgiving Sale is live! Get <a href="#/home" data-act="sale">up to 50% off</a> on our Annual Plans.</span><button class="ib" data-act="promo-x" aria-label="Dismiss">${icon('x', 14)}</button></div>` : ''}
      <div class="h-wrap">
        <aside class="sb" aria-label="Sidebar">
          <div class="sb-head"><img class="sb-logo" src="${LOGO('full-gradient-darkbg')}" alt="Clueso"><img class="sb-mark" src="${LOGO('mark-gradient-darkbg')}" alt="Clueso"><button class="ib" data-act="collapse" aria-label="Toggle sidebar">${icon('panelLeft', 16)}</button></div>
          <nav class="sb-nav">${NAV.map(n => n === '-' ? '<hr class="dash">' : `<button class="nav-it ${n[0] === 'home' ? 'on' : ''}" data-nav="${n[0]}" title="${n[1]}">${icon(n[2], 16)}<span>${n[1]}</span></button>`).join('')}</nav>
          <div class="sb-new">
            <button class="sb-new-h" data-act="toggle-new" aria-expanded="${S.newOpen}">${icon('bulb', 15)}New in Clueso${chev(14)}</button>
            <div class="sb-video" ${S.newOpen ? '' : 'hidden'}>
              <button class="sv-thumb" data-act="whatsnew" aria-label="Play: Clueso AI V2"><strong>Clueso AI</strong><span class="play">${icon('play', 12)}</span><img src="${LOGO('mark-neutral-darkbg')}" alt=""></button>
              <span>Clueso AI V2</span>
            </div>
          </div>
          <div class="sb-bottom">
            ${onbCard()}
            ${S.getStarted ? `<div class="gs"><button class="gs-main" data-act="gs">Get started with Clueso<span class="gs-bar"><i></i></span></button><button class="ib xs" data-act="gs-x" aria-label="Hide checklist">${icon('x', 13)}</button></div>` : ''}
            <div class="plan"><b>Get more out of Clueso</b><span>You are on the free plan</span><div class="plan-mins"><b>0 mins</b> / 10 mins</div><div class="plan-bar"></div><button class="btn" data-act="upgrade">Upgrade</button></div>
            <button class="ws-btn" data-act="ws">${wsAvatar('', true)}<span class="t"><b>${esc(S.wsName)}</b><small>Free trial</small></span>${icon('chevronsUpDown', 14)}</button>
          </div>
        </aside>
        <section class="h-main">
          <header class="h-top">
            <label class="h-search">${icon('search', 15)}<input id="h-search" placeholder="Search anything..." aria-label="Search"><kbd>⌘</kbd><kbd>K</kbd></label>
            <span class="sp"></span>
            ${userAvatar('sm', 'data-act="me" role="button" tabindex="0" aria-label="Account menu"')}
            <button class="btn btn-sec sm" data-act="help">${icon('headphones', 14)}Help</button>
            <button class="btn btn-light sm" data-act="new" aria-haspopup="menu">New project ${chev(14)}</button>
          </header>
          <div class="h-canvas">
            <div class="h-grid"></div>
            <div class="snow" aria-hidden="true"></div>
            <div class="h-hero">
              <svg class="trees l" viewBox="0 0 170 120" fill="currentColor" aria-hidden="true">${tree(0, 1)}${tree(70, .7)}${tree(118, .45)}</svg>
              <svg class="trees r" viewBox="0 0 170 120" fill="currentColor" aria-hidden="true">${tree(10, .5)}${tree(50, .8)}${tree(110, .6)}</svg>
              <h1 class="h-title"><span class="santa"><img src="${LOGO('mark-neutral-darkbg')}" alt="">${santaHat}</span>What are we creating today?</h1>
              <div class="pbox h-prompt">
                ${promptField('h-ta', 'Animate how compound interest grows over time')}
                <div class="attach" id="h-att"></div>
                <div class="pb-bar">
                  <button class="ib sq" data-act="attach" aria-label="Attach a file">${icon('plus', 15)}</button>
                  <button class="btn btn-sec sm" data-act="mode" aria-haspopup="listbox"><span>Ask</span>${chev(13)}</button>
                  <button class="btn btn-sec sm" data-act="model" aria-haspopup="listbox">${icon('sparkle', 13)}<span>Auto</span>${chev(13)}</button>
                  <button class="ib sq" data-act="img" aria-label="Add an image">${icon('image', 15)}</button>
                  <button class="ib sq" data-act="vid" aria-label="Add a video">${icon('fileVideo', 15)}</button>
                  <input type="file" hidden id="h-file">
                  <span class="sp"></span>
                  <button class="ib" data-act="mic" aria-label="Dictate">${icon('mic', 16)}</button>
                  <button class="send" data-act="send" aria-label="Create" disabled>${icon('arrowUp', 15)}</button>
                </div>
              </div>
              <div class="or">OR START DIRECTLY</div>
              <div class="h-direct">
                <button class="btn btn-sec" data-act="record"><span style="color:#fff">${icon('record', 15)}</span>Record video</button>
                <button class="btn btn-sec" data-act="upload">${icon('squarePlay', 15)}Upload videos</button>
              </div>
            </div>
            <div class="h-recent"><h2>Recent projects</h2><div class="proj-grid">${S.projects.map(projCard).join('')}</div></div>
          </div>
        </section>
      </div>
      ${S.survey ? `<div class="survey" role="dialog" aria-label="How did you hear about us?">
        <h3>How did you hear about us?</h3>
        <div class="sv-list">${SURVEY.map(o => `<label class="cb"><input type="checkbox" value="${esc(o)}"><span class="box"></span>${esc(o)}</label>`).join('')}</div>
        <div class="sv-act"><button class="btn btn-sec sm" data-act="sv-dismiss">Dismiss</button><button class="btn btn-light sm" data-act="sv-done">Done</button></div>
      </div>` : ''}
      ${chatFab()}
    </div>`;

    // snow
    if (!RM) {
      const snow = $('.snow');
      snow.innerHTML = Array.from({ length: 46 }, () => {
        const s = (Math.random() * 1.8 + .8).toFixed(1);
        return `<i style="left:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;opacity:${(Math.random() * .5 + .25).toFixed(2)};--dx:${(Math.random() * 40 - 20).toFixed(0)}px;animation-duration:${(Math.random() * 14 + 12).toFixed(1)}s;animation-delay:-${(Math.random() * 26).toFixed(1)}s"></i>`;
      }).join('');
    }

    const ta = $('#h-ta'), send = $('[data-act="send"]'), att = $('#h-att'), fileIn = $('#h-file');
    const attached = [];
    const submit = () => {
      const text = ta.value.trim(); if (!text && !attached.length) return;
      send.disabled = true; send.innerHTML = '<span class="spin"></span>';
      const name = titleCase((text || attached[0].name).split(/\s+/).slice(0, 6).join(' '));
      later(() => { toast('Script, scenes and voiceover drafted.'); go('/guide/' + newProject(name, 58).id); }, 1300);
    };
    const sync = bindPromptField(ta, ['Animate how compound interest grows over time', 'Make a 60-second tour of our new dashboard', 'Explain how a heart pumps blood', 'Turn my release notes into a launch video'], () => { send.disabled = !(ta.value.trim() || attached.length); }, submit);
    const drawAtt = () => { att.innerHTML = attached.map((f, i) => `<span>${icon('file', 13)}<em>${esc(f.name)}</em><button class="ib xs" data-rm-att="${i}" aria-label="Remove ${esc(f.name)}">${icon('x', 12)}</button></span>`).join(''); sync(); };
    fileIn.addEventListener('change', () => { if (fileIn.files[0]) attached.push(fileIn.files[0]); fileIn.value = ''; drawAtt(); });

    app.onclick = e => {
      const el = e.target.closest('[data-act]'), a = el?.dataset.act;
      const nav = e.target.closest('[data-nav]');
      if (nav) {
        if (nav.dataset.nav !== 'home') toast(`${nav.title} isn't part of this onboarding prototype.`);
        return;
      }
      const proj = e.target.closest('[data-proj]');
      if (proj) { go('/guide/' + proj.dataset.proj); return; }
      const rm = e.target.closest('[data-rm-att]');
      if (rm) { attached.splice(+rm.dataset.rmAtt, 1); drawAtt(); return; }
      switch (a) {
        case 'send': submit(); break;
        case 'attach': fileIn.accept = ''; fileIn.click(); break;
        case 'img': fileIn.accept = 'image/*'; fileIn.click(); break;
        case 'vid': fileIn.accept = 'video/*'; fileIn.click(); break;
        case 'mode': openMenu(el, ['Ask', 'Agent'].map(v => ({ label: v, checked: $('span', el).textContent === v })), it => { $('span', el).textContent = it.label; }); break;
        case 'model': openMenu(el, ['Auto', 'Fast', 'Quality'].map(v => ({ label: v, checked: $$('span', el).pop().textContent === v })), it => { $$('span', el).pop().textContent = it.label; }); break;
        case 'mic': toast('Voice input is shown in the “Create with a prompt” dialog.'); break;
        case 'record': CREATE.record(); break;
        case 'upload': CREATE.upload(); break;
        case 'new':
          openMenu(el, [
            { html: `${icon('record', 15)}Record screen`, v: 'record' }, { html: `${icon('type', 15)}Create with a prompt`, v: 'prompt' },
            { html: `${icon('squarePlay', 15)}Upload screen recording`, v: 'upload' }, { html: `${icon('file', 15)}Upload slide decks`, v: 'slides' },
            { html: `${icon('languages', 15)}Translate a video`, v: 'translate' }, { sep: true }, { html: `${icon('plug', 15)}Create from your AI assistant`, v: 'mcp' },
          ], it => CREATE[it.v](), { align: 'end' });
          break;
        case 'me': case 'ws':
          openMenu(el, [
            { heading: a === 'me' ? USER.email : 'Workspaces' },
            ...(a === 'ws' ? [{ label: S.wsName, checked: true, v: 'noop' }] : []),
            { html: `${icon('refresh', 14)}Restart onboarding`, v: 'restart' },
          ], it => { if (it.v === 'restart') restart(); }, { align: a === 'me' ? 'end' : 'start', up: a === 'ws' });
          break;
        case 'help': toast('The help center opens here in the live product.'); break;
        case 'chat': toast('Support chat opens here in the live product.'); break;
        case 'upgrade': case 'sale': e.preventDefault(); toast('Plans and pricing open here in the live product.'); break;
        case 'promo-x': S.promo = false; save(); $('.promo').remove(); break;
        case 'collapse': S.sbCollapsed = !S.sbCollapsed; save(); $('.home').classList.toggle('collapsed', S.sbCollapsed); break;
        case 'toggle-new': S.newOpen = !S.newOpen; save(); $('.sb-video').hidden = !S.newOpen; el.setAttribute('aria-expanded', S.newOpen); break;
        case 'whatsnew': toast('Playing “Clueso AI V2”…'); break;
        case 'gs-x': S.getStarted = false; save(); $('.gs').remove(); $('.gs-pop')?.remove(); break;
        case 'gs': toggleChecklist(el); break;
        case 'onb': toggleOnboarding(el); break;
        case 'onb-x': S.onbHidden = true; save(); $('.onb').remove(); $('.onb-pop')?.remove(); break;
        case 'sv-dismiss': case 'sv-done': {
          const n = $$('.survey input:checked').length;
          S.survey = false; save();
          const sv = $('.survey'); sv.style.animation = 'fadeOut .2s ease both'; setTimeout(() => sv.remove(), 200);
          if (a === 'sv-done') toast(n ? 'Thanks for telling us!' : 'Thanks!');
          break;
        }
      }
    };
    app.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act="me"]')) { e.preventDefault(); e.target.click(); } };
  }
  function toggleChecklist(anchor) {
    const ex = $('.gs-pop:not(.onb-pop)'); if (ex) { ex.remove(); return; }
    $('.onb-pop')?.remove(); $('[data-act="onb"]')?.setAttribute('aria-expanded', 'false');
    const p = document.createElement('div');
    p.className = 'gs-pop';
    const items = [['Set up your profile and workspace', true], ['Create your first video', S.projects.length > 1], ['Add your logo and colors to Brand kit', false], ['Invite a teammate', false]];
    p.innerHTML = `<h4>Get started with Clueso</h4><ul>${items.map(([t, d]) => `<li class="${d ? 'done' : ''}"><i>${d ? icon('check', 11) : ''}</i>${t}</li>`).join('')}</ul>`;
    document.body.appendChild(p);
    const r = anchor.getBoundingClientRect();
    Object.assign(p.style, { left: r.left + 'px', top: Math.max(8, r.top - p.offsetHeight - 10) + 'px' });
    const off = e => { if (!p.contains(e.target) && !anchor.contains(e.target)) { p.remove(); document.removeEventListener('mousedown', off); } };
    setTimeout(() => document.addEventListener('mousedown', off), 0);
    cleanups.push(() => document.removeEventListener('mousedown', off));
  }
  function restart() {
    S = fresh(); save();
    prevStepIdx = -1;
    go('/welcome/goals');
  }

  /* =========================================================
     EDITOR (guide) + "We've simplified the editor" dialog
     ========================================================= */
  const PRESETS = {
    classic: { layout: 'classic', script: true, timeline: true, inspector: true, ai: true },
    simplified: { layout: 'simplified', script: false, timeline: false, inspector: true, ai: true },
  };
  const SCENES = [
    { at: 0, end: 16, text: 'Hi there, and welcome to <mark>Clueso</mark>! In the next minute, I\'ll show you how to turn a rough screen recording into a polished video.', cap: 'Hi there, and welcome to Clueso!' },
    { at: 16, end: 36, text: 'Start by recording your screen. Clueso removes filler words, adds <mark>zooms</mark> where you click, and writes a clean script for you.', cap: 'Start by recording your screen.' },
    { at: 36, end: 58, text: 'Edit the script like a doc and the video updates with it. Change the voice, add captions, or <mark>translate</mark> into 40+ languages.', cap: 'Edit the script like a doc.' },
    { at: 58, end: 72, text: 'When you\'re ready, export or share a link. Let\'s make your first video.', cap: 'Let\'s make your first video.' },
  ];
  const edClasses = c => `${c.script ? '' : 'no-script'} ${c.timeline ? '' : 'no-tl'} ${c.inspector ? '' : 'no-insp'} ${c.ai ? '' : 'no-ai'} lay-${c.layout || 'classic'}`;
  function applyLayout(c) { const ed = $('.ed'); if (ed) ed.className = 'ed ' + edClasses(c); }

  function renderEditor(id) {
    const proj = S.projects.find(p => p.id === id) || S.projects[S.projects.length - 1];
    const DUR = proj.dur;
    document.title = proj.name;
    const cfg = S.editor || PRESETS.classic;
    const words = 'Hi there and welcome to Clueso in the next minute I will show you how to turn a rough screen recording into a polished video'.split(' ');
    app.innerHTML = `
    <div class="ed ${edClasses(cfg)}">
      <header class="ed-top">
        <button class="ib" data-act="home" aria-label="Back to home">${icon('chevronLeft', 16)}</button>
        <img class="ed-mark" src="${LOGO('mark-gradient-darkbg')}" alt="Clueso">
        <div class="ed-crumbs"><span class="muted">${esc(S.wsName)}</span><span class="muted">/</span><b>${esc(proj.name)}</b></div>
        <span class="ed-saved">${icon('check', 12)}Saved</span>
        <span class="sp"></span>
        <button class="btn btn-sec sm" data-act="layout">${icon('layout', 14)}Editor layout</button>
        ${userAvatar('sm')}
        <button class="btn btn-sec sm" data-act="share">Share</button>
        <button class="btn btn-primary sm" data-act="export">Export</button>
      </header>
      <div class="ed-body">
        <nav class="ed-rail" aria-label="Editor tools">
          <button class="ib ${cfg.script ? 'on' : ''}" data-act="toggle-script" aria-label="Script" title="Script">${icon('fileText', 17)}</button>
          ${[['image', 'Media'], ['type', 'Text'], ['music', 'Music'], ['languages', 'Translate'], ['palette', 'Brand kit']].map(([i, t]) => `<button class="ib" data-act="tool" title="${t}" aria-label="${t}">${icon(i, 17)}</button>`).join('')}
        </nav>
        <section class="ed-script"><div class="ed-script-in">
          <div class="pane-h"><div class="seg"><button class="on">Script</button><button data-act="article">Article</button></div><button class="ib" data-act="toggle-script" aria-label="Close script">${icon('panelLeft', 15)}</button></div>
          <div class="script-body">${SCENES.map((s, i) => `<div class="scene" data-scene="${i}"><span class="scene-tag">Scene ${i + 1} · ${fmtTime(s.at)}</span><p>${s.text}</p></div>`).join('')}</div>
        </div></section>
        <section class="ed-stage">
          <div class="stage-wrap"><div class="stage" id="stage">
            <div class="stage-bg b0" id="stage-bg"></div>
            <img class="vid-logo" id="vid-logo" src="${LOGO('full-gradient-darkbg')}" alt="Clueso">
            <h2 class="vid-title">${esc(proj.name)}</h2>
            <p class="vid-sub">Turn rough recordings into studio-quality videos</p>
            <div class="vid-cap" id="vid-cap">${SCENES[0].cap}</div>
          </div></div>
          <div class="stage-ctl"><button class="ib" data-act="play" aria-label="Play">${icon('play', 16)}</button><time id="st-time">00:00 / ${fmtTime(DUR)}</time><div class="bar" id="st-bar"><i></i></div></div>
        </section>
        <section class="ed-side">
          <div class="ed-insp">
            <div class="pane-h"><b>Inspector</b><button class="ib" data-act="toggle-insp" aria-label="Toggle inspector">${icon('chevronUp', 15)}</button></div>
            <div class="insp-body">
              <div class="ig"><span class="ig-l">Background</span><div class="swatches">${['linear-gradient(135deg,#da5cc7,#3a1336)', '#0e0e0e', 'linear-gradient(135deg,#6f8ff7,#0b1030)', '#f2efe9'].map((b, i) => `<button class="${i ? '' : 'on'}" data-bg="${i}" style="background:${b}" aria-label="Background ${i + 1}"></button>`).join('')}</div></div>
              <div class="ig"><span class="ig-l">Layout</span><div class="seg" data-seg-group>${['Full', 'Inset', 'Split'].map((l, i) => `<button class="${i ? '' : 'on'}">${l}</button>`).join('')}</div></div>
              <div class="ig"><span class="ig-l">Auto-zoom on clicks</span><span class="tgl on" role="switch" aria-checked="true" tabindex="0"></span></div>
              <div class="ig"><span class="ig-l">Captions</span><span class="tgl on" role="switch" aria-checked="true" tabindex="0" data-captions></span></div>
              <div class="ig"><span class="ig-l">Voice</span><button class="select auto" data-act="voice"><span class="select-val">Ava · Warm</span>${chev(13)}</button></div>
            </div>
          </div>
          <div class="ed-ai">
            <div class="pane-h"><b>${icon('sparkle', 14)}Clueso AI</b><button class="ib" data-act="toggle-ai" aria-label="Toggle Clueso AI">${icon('chevronDown', 15, 'chev')}</button></div>
            <div class="ai-body" id="ai-body">
              <div class="ai-msg">Hi ${esc(S.first || USER.first)}! I can tighten the script, swap the voice, or add a zoom on any click. What should we do first?</div>
              <div class="ai-chips"><button>Make it shorter</button><button>Add an intro hook</button><button>Translate to Spanish</button></div>
            </div>
            <form class="ai-in" id="ai-form"><input placeholder="Ask Clueso AI…" aria-label="Ask Clueso AI"><button class="send" aria-label="Send">${icon('arrowUp', 14)}</button></form>
          </div>
        </section>
      </div>
      <section class="ed-tl" aria-label="Timeline">
        <div class="tl-h"><button class="ib" data-act="play" aria-label="Play">${icon('play', 14)}</button><time><b id="tl-cur">00:00</b> / ${fmtTime(DUR)}</time><span class="sp"></span><button class="ib" data-act="toggle-tl" aria-label="Toggle timeline">${icon('chevronDown', 15, 'chev')}</button></div>
        <div class="tl-body" id="tl-body">
          <div class="tl-ruler">${Array.from({ length: 7 }, (_, i) => `<span>${fmtTime(DUR * i / 6)}</span>`).join('')}</div>
          <div class="tl-track vid">${SCENES.map((s, i) => `<span style="flex:${s.end - s.at}">Scene ${i + 1}</span>`).join('')}</div>
          <div class="tl-track words">${words.map(w => `<span style="flex:${w.length + 2}">${w}</span>`).join('')}</div>
          <div class="tl-track aud">${Array.from({ length: 140 }, (_, i) => `<i style="height:${(18 + Math.abs(Math.sin(i * .37) * 60 + Math.sin(i * 1.3) * 22)).toFixed(0)}%"></i>`).join('')}</div>
          <div class="playhead" id="ph"></div>
        </div>
      </section>
    </div>`;

    // playback
    let cur = 0, playing = false, last = 0, raf;
    const setT = t => {
      cur = Math.max(0, Math.min(DUR, t));
      const f = cur / DUR;
      $('#ph').style.left = `calc(${(f * 100).toFixed(3)}% - 1px)`;
      $('#st-bar i').style.width = (f * 100).toFixed(2) + '%';
      $('#tl-cur').textContent = fmtTime(cur);
      $('#st-time').textContent = `${fmtTime(cur)} / ${fmtTime(DUR)}`;
      const sc = Math.min(SCENES.length - 1, SCENES.findIndex(s => cur * 72 / DUR < s.end));
      const si = sc < 0 ? SCENES.length - 1 : sc;
      $('#vid-cap').textContent = SCENES[si].cap;
      $$('.scene').forEach((el, i) => el.classList.toggle('on', i === si));
    };
    const setPlaying = p => {
      playing = p;
      $$('[data-act="play"]').forEach(b => { b.innerHTML = icon(p ? 'pause' : 'play', b.closest('.tl-h') ? 14 : 16); b.setAttribute('aria-label', p ? 'Pause' : 'Play'); });
      if (p) { if (cur >= DUR) cur = 0; last = performance.now(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf);
    };
    const tick = t => { setT(cur + (t - last) / 1000); last = t; if (cur >= DUR) setPlaying(false); else raf = requestAnimationFrame(tick); };
    cleanups.push(() => cancelAnimationFrame(raf));
    setT(0);
    const seek = (el, x) => { const r = el.getBoundingClientRect(); setT((x - r.left) / r.width * DUR); };
    $('#tl-body').addEventListener('pointerdown', e => seek(e.currentTarget, e.clientX));
    $('#st-bar').addEventListener('pointerdown', e => seek(e.currentTarget, e.clientX));

    const flip = k => { S.editor = { ...(S.editor || PRESETS.classic), [k]: !(S.editor || PRESETS.classic)[k] }; save(); applyLayout(S.editor); $('[data-act="toggle-script"].ib')?.classList.toggle('on', S.editor.script); };
    app.onclick = e => {
      const el = e.target.closest('[data-act]'), a = el?.dataset.act;
      const sc = e.target.closest('[data-scene]');
      if (sc) setT(SCENES[+sc.dataset.scene].at * DUR / 72);
      const bg = e.target.closest('[data-bg]');
      if (bg) {
        $$('[data-bg]').forEach(b => b.classList.toggle('on', b === bg));
        $('#stage-bg').className = 'stage-bg b' + bg.dataset.bg;
        $('#vid-logo').src = LOGO(bg.dataset.bg === '3' ? 'full-gradient-lightbg' : 'full-gradient-darkbg');
      }
      const segBtn = e.target.closest('[data-seg-group] button');
      if (segBtn) $$('button', segBtn.parentElement).forEach(b => b.classList.toggle('on', b === segBtn));
      const tg = e.target.closest('.ig .tgl');
      if (tg) { const on = !tg.classList.contains('on'); tg.classList.toggle('on', on); tg.setAttribute('aria-checked', on); if (tg.hasAttribute('data-captions')) $('#vid-cap').hidden = !on; }
      const chip = e.target.closest('.ai-chips button');
      if (chip) aiSay(chip.textContent);
      switch (a) {
        case 'home': go('/home'); break;
        case 'play': setPlaying(!playing); break;
        case 'layout': editorDialog(); break;
        case 'toggle-script': flip('script'); break;
        case 'toggle-tl': flip('timeline'); break;
        case 'toggle-insp': flip('inspector'); break;
        case 'toggle-ai': flip('ai'); break;
        case 'voice': openMenu(el, ['Ava · Warm', 'Leo · Calm', 'Mia · Upbeat', 'Noah · Narrator'].map(v => ({ label: v, checked: $('.select-val', el).textContent === v })), it => { $('.select-val', el).textContent = it.label; }, { align: 'end' }); break;
        case 'share': case 'export': toast(a === 'share' ? 'Share link copied (prototype).' : 'Export starts here in the live product.'); break;
        case 'article': toast('Clueso also writes a step-by-step article from this video.'); break;
        case 'tool': toast(`${el.title} panel isn't part of this prototype.`); break;
      }
    };
    app.onkeydown = e => {
      if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('.ig .tgl')) { e.preventDefault(); e.target.click(); }
      if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPlaying(!playing); }
    };
    $('#ai-form').addEventListener('submit', e => { e.preventDefault(); const i = $('input', e.target); if (i.value.trim()) { aiSay(i.value.trim()); i.value = ''; } });
    function aiSay(q) {
      const body = $('#ai-body');
      body.insertAdjacentHTML('beforeend', `<div class="ai-msg me">${esc(q)}</div>`);
      body.scrollTop = body.scrollHeight;
      later(() => {
        const r = /short/i.test(q) ? 'Done. I trimmed 9 seconds of pauses and tightened scenes 2 and 3.' : /intro|hook/i.test(q) ? 'Added a 4-second hook: “What if your rough recording edited itself?”' : /spanish|translat/i.test(q) ? 'Started a Spanish version. I\'ll keep “Clueso” untranslated.' : 'On it. I\'ll update the script and you can review every change.';
        body.insertAdjacentHTML('beforeend', `<div class="ai-msg">${r}</div>`);
        body.scrollTop = body.scrollHeight;
      }, 700);
    }

    if (!S.editor) later(editorDialog, 350);
  }

  const WF = {
    classic: [['3%', '4%', '26%', '5%'], ['71%', '4%', '26%', '5%'], ['3%', '13%', '3%', '50%'], ['8%', '13%', '22%', '50%'], ['34%', '21%', '35%', '32%', 'cv'], ['73%', '13%', '24%', '24%'], ['73%', '39%', '24%', '24%'], ['3%', '67%', '94%', '29%']],
    simplified: [['3%', '4%', '26%', '5%'], ['71%', '4%', '26%', '5%'], ['3%', '13%', '3%', '79%'], ['8%', '13%', '19%', '79%'], ['30%', '24%', '40%', '42%', 'cv'], ['73%', '13%', '24%', '38%'], ['73%', '53%', '24%', '39%'], ['3%', '94%', '94%', '2%']],
  };
  const wireframe = k => `<div class="wf" aria-hidden="true">${WF[k].map(([l, t, w, h, c]) => `<i class="${c || ''}" style="left:${l};top:${t};width:${w};height:${h}"></i>`).join('')}</div>`;
  function editorDialog(startSel) {
    let sel = startSel || (S.editor?.layout === 'simplified' ? 'simplified' : 'classic');
    let custom = { ...(S.editor || PRESETS.classic) };
    let mode = 'pick', previewing = false;
    const commit = cfg => { S.editor = { ...cfg }; save(); applyLayout(S.editor); const r = $('[data-act="toggle-script"].ib'); r && r.classList.toggle('on', S.editor.script); };
    const m = openModal('<div id="edlg"></div>', {
      label: 'Editor layout',
      onClose: silent => { if (previewing || silent) return; if (!S.editor) commit(PRESETS[sel]); else applyLayout(S.editor); },
    });
    const box = $('#edlg', m);
    function draw() {
      if (mode === 'pick') {
        box.innerHTML = `
          ${headRow('We\'ve simplified the editor', 'Pick how your editor opens. Use Preview to see it in your editor first.')}
          <div class="lay-opts" role="radiogroup" aria-label="Editor layout">
            <button type="button" class="lay" role="radio" aria-checked="${sel === 'classic'}" data-lay="classic">${wireframe('classic')}<b>Classic</b><p>What you're used to: script and timeline open, the inspector expanded above Clueso AI, and the canvas makes room for panels.</p></button>
            <button type="button" class="lay" role="radio" aria-checked="${sel === 'simplified'}" data-lay="simplified">${wireframe('simplified')}<b>Simplified <span class="new-tag">New</span></b><p>Inspector and Clueso AI open, script closed, timeline tucked away, and the canvas stays where you put it when panels open.</p></button>
          </div>
          <p class="m-note">You can change this anytime from the Clueso menu, under Editor preferences.</p>
          <div class="m-actions"><button class="btn btn-sec" data-act="customize">Customize</button><span class="sp"></span><button class="btn btn-sec" data-act="preview">Preview</button><button class="btn btn-primary" data-act="continue">Continue with ${sel === 'classic' ? 'Classic' : 'Simplified'}</button></div>`;
      } else {
        box.innerHTML = `
          ${headRow('Customize your editor', 'Choose which panels are open when a project loads.')}
          <div class="cust">${[['script', 'Script', 'Edit the voiceover like a doc'], ['timeline', 'Timeline', 'Trim, split and arrange scenes'], ['inspector', 'Inspector expanded', 'Style the selected scene'], ['ai', 'Clueso AI', 'Ask for edits in plain language']].map(([k, t, d]) => `<button type="button" class="cust-row" role="switch" aria-checked="${custom[k]}" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><span class="tgl ${custom[k] ? 'on' : ''}"></span></button>`).join('')}</div>
          <p class="m-note">The editor behind this dialog updates as you go.</p>
          <div class="m-actions"><button class="btn btn-sec" data-act="back">${icon('chevronLeft', 14)}Back</button><span class="sp"></span><button class="btn btn-sec" data-act="preview">Preview</button><button class="btn btn-primary" data-act="save">Save layout</button></div>`;
      }
    }
    draw();
    m.addEventListener('click', e => {
      const lay = e.target.closest('[data-lay]');
      if (lay) { sel = lay.dataset.lay; draw(); $(`[data-lay="${sel}"]`, m).focus(); applyLayout(PRESETS[sel]); }
      const row = e.target.closest('[data-k]');
      if (row) { custom[row.dataset.k] = !custom[row.dataset.k]; custom.layout = 'custom'; row.setAttribute('aria-checked', custom[row.dataset.k]); $('.tgl', row).classList.toggle('on', custom[row.dataset.k]); applyLayout(custom); }
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'customize') { mode = 'custom'; custom = { ...(S.editor || PRESETS[sel]), ...(S.editor ? {} : PRESETS[sel]) }; applyLayout(custom); draw(); }
      if (a === 'back') { mode = 'pick'; applyLayout(PRESETS[sel]); draw(); }
      if (a === 'continue') { commit(PRESETS[sel]); closeModal(); toast(`Editor opens in ${sel === 'classic' ? 'Classic' : 'Simplified'} layout.`); }
      if (a === 'save') { commit(custom); closeModal(); toast('Custom layout saved.'); }
      if (a === 'preview') {
        const cfg = mode === 'pick' ? PRESETS[sel] : custom, label = mode === 'pick' ? (sel === 'classic' ? 'Classic' : 'Simplified') : 'your custom layout';
        previewing = true; closeModal(); applyLayout(cfg);
        const bar = document.createElement('div');
        bar.className = 'prev-bar';
        bar.innerHTML = `<span>Previewing <b>${label}</b></span><button class="btn btn-sec sm" data-pv="back">Back to options</button><button class="btn btn-primary sm" data-pv="use">Use this layout</button>`;
        document.body.appendChild(bar);
        $('[data-pv="use"]', bar).focus();
        bar.addEventListener('click', ev => {
          const v = ev.target.closest('[data-pv]')?.dataset.pv; if (!v) return;
          bar.remove();
          if (v === 'use') { commit(cfg); toast(`Editor opens in ${label}.`); }
          else { applyLayout(S.editor || PRESETS[sel]); editorDialog(mode === 'pick' ? sel : undefined); }
        });
      }
    });
  }

  /* ---------- boot ---------- */
  render();
})();
