'use strict';
/* =========================================================
   Иконки
   ========================================================= */
const sv = (p, vb='0 0 24 24') => `<svg class="ic" viewBox="${vb}" aria-hidden="true">${p}</svg>`;
const I = {
  gear: sv('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.6v2.8M12 18.6v2.8M2.6 12h2.8M18.6 12h2.8M5.4 5.4l2 2M16.6 16.6l2 2M5.4 18.6l2-2M16.6 7.4l2-2"/>'),
  wifi: sv('<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.7 15.9a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19.2" r=".9"/>'),
  monitor: sv('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  bag: sv('<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
  user: sv('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1-3.8 3.8-5.5 7-5.5s6 1.7 7 5.5"/>'),
  users: sv('<circle cx="9" cy="9" r="3"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><circle cx="17" cy="8" r="2.4"/><path d="M16.5 13.5c2.3 0 4 1.3 4.5 3.5"/>'),
  receipt: sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  x: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  left: sv('<path d="M15 5l-7 7 7 7"/>'),
  right: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  up: sv('<path d="M6 15l6-6 6 6"/>'),
  down: sv('<path d="M6 9l6 6 6-6"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  dots: sv('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
  home: sv('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
  camera: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  edo: sv('<path d="M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 11.5 3.5 3.5 0 0 1 17.5 18"/><path d="M12 11v8M9.5 16.5 12 19l2.5-2.5"/>'),
  copy: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  pencil: sv('<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 6l3 3"/>'),
  doc: sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  trash: sv('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
  cash: sv('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/>'),
  card: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
  qr: sv('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 19h1M19 14h1"/>'),
  chart: sv('<path d="M5 20V11M10.5 20V5M16 20v-6M3 20h18"/>'),
  logout: sv('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
  reset: sv('<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4 4v4h4"/>'),
  backspace: sv('<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>'),
  phone: sv('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>')
};
/* viewBox 4 5 32 32: рисунок аватара (x 8–32, y 8–34) центрирован в квадрате */
const AVATARS = {
  m1: sv('<circle cx="20" cy="16" r="6.5"/><path d="M13.6 15.2c.4-4.6 3.6-7 6.4-7s6 2.4 6.4 7c-2-1.6-4-2.6-6.4-2.8-2.4.2-4.4 1.2-6.4 2.8z"/><path d="M8 34c1.5-6 6-9 12-9s10.5 3 12 9"/>','4 5 32 32'),
  f:  sv('<circle cx="20" cy="16" r="6.5"/><path d="M13 23c-1.2-3.2-1.6-7.4 0-10.4 1.5-3 4-4.6 7-4.6s5.5 1.6 7 4.6c1.6 3 1.2 7.2 0 10.4"/><path d="M14 13.6c3 0 5-1.6 6-3.6 1 2 3 3.6 6 3.6"/><path d="M8 34c1.5-6 6-9 12-9s10.5 3 12 9"/>','4 5 32 32'),
  m2: sv('<circle cx="20" cy="16" r="6.5"/><path d="M13.6 14.6c1-3.6 3.5-5.2 6.4-5.2s5.4 1.6 6.4 5.2"/><path d="M12.8 16.6h.8M26.4 16.6h.8"/><path d="M8 34c1.5-6 6-9 12-9s10.5 3 12 9"/>','4 5 32 32')
};
const IMG_W = (b)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="64" rx="50" ry="48" fill="#eef1ea" stroke="#d1d8cd" stroke-width="2"/>${b}</svg>`;
const IMGS = {
  glass: IMG_W('<path d="M40 30h40l-5 56a6 6 0 0 1-6 5H51a6 6 0 0 1-6-5z" fill="#fff" stroke="#d1d8cd" stroke-width="2"/><path d="M43 52h34l-2.6 34a4 4 0 0 1-4 3.5H49.6a4 4 0 0 1-4-3.5z" fill="#c49c74"/><path d="M68 18l-6 30" stroke="#7f957d" stroke-width="4" stroke-linecap="round"/>'),
  bread: IMG_W('<path d="M24 70c0-20 16-32 36-32s36 12 36 32c0 6-6 8-12 4-6 5-14 5-24 0-10 5-18 5-24 0-6 4-12 2-12-4z" fill="#e2b678" stroke="#c49c74" stroke-width="2"/><path d="M44 46l6 22M60 42v26M76 46l-6 22" stroke="#c49c74" stroke-width="2.5" stroke-linecap="round"/>'),
  cake: IMG_W('<path d="M30 78V54l60-12v36z" fill="#f3e3c6" stroke="#c49c74" stroke-width="2"/><path d="M30 54l60-12" stroke="#c49c74" stroke-width="2"/><path d="M30 66l60-12" stroke="#d8b98c" stroke-width="2"/><circle cx="82" cy="36" r="6" fill="#cf5f52"/>'),
  plus: IMG_W('<circle cx="60" cy="62" r="26" fill="#fff" stroke="#d1d8cd" stroke-width="2"/><path d="M60 48v28M46 62h28" stroke="#5c7a5a" stroke-width="6" stroke-linecap="round"/>'),
  pack: IMG_W('<path d="M38 36h44l4 52H34z" fill="#c49c74" stroke="#a98059" stroke-width="2"/><path d="M38 36l4-10h36l4 10" fill="#d8b98c" stroke="#a98059" stroke-width="2"/><rect x="44" y="52" width="32" height="22" rx="4" fill="#fff8ee"/><path d="M52 63h16" stroke="#7f957d" stroke-width="3" stroke-linecap="round"/>')
};
const CUP = `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="64" rx="50" ry="48" fill="#eef1ea" stroke="#d1d8cd" stroke-width="2"/><path d="M93 50c12 0 14 20 0 20" fill="none" stroke="#d1d8cd" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="60" r="36" fill="#fff" stroke="#d1d8cd" stroke-width="2"/><circle cx="60" cy="60" r="29" fill="#c49c74"/><circle cx="60" cy="60" r="22" fill="#ead8c1"/><path d="M60 71c-9-6-12.5-10.2-12.5-14.2a6.2 6.2 0 0 1 12.5-1.6 6.2 6.2 0 0 1 12.5 1.6c0 4-3.5 8.2-12.5 14.2z" fill="#fff8ee"/></svg>`;
IMGS.cup = CUP;
const imgOf = p => IMGS[p.img] || CUP;
