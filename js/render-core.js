'use strict';
/* =========================================================
   Рендер
   ========================================================= */
const $app = document.getElementById('app');
const $modal = document.getElementById('modal');

function keepScroll(fn){
  const keep = {}; document.querySelectorAll('[data-keep]').forEach(el=>keep[el.dataset.keep]=el.scrollTop);
  fn();
  document.querySelectorAll('[data-keep]').forEach(el=>{ if(keep[el.dataset.keep]!=null) el.scrollTop = keep[el.dataset.keep]; });
}
function render(){
  if (!S.user) S.screen = 'login';
  if (S.screen==='pay' && !S.pay) S.screen = 'pos';
  keepScroll(()=>{
    const v = {login:vLogin, pos:vPos, shift:vShift, stock:vStock, pay:vPay}[S.screen] || vPos;
    $app.innerHTML = v();
    $modal.innerHTML = ui.modal ? vModal() : '';
  });
  ui.shake = false;
  initSwipes(); tick();
}
function renderModal(){ keepScroll(()=>{ $modal.innerHTML = ui.modal ? vModal() : ''; }); }

/* ---------- часы ---------- */
function tick(){
  const now = new Date();
  const set = (k,v)=>document.querySelectorAll(`[data-t="${k}"]`).forEach(el=>el.textContent=v);
  set('time', now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
  set('date', now.toLocaleDateString('ru-RU',{day:'numeric',month:'long'}));
  set('wd', now.toLocaleDateString('ru-RU',{weekday:'long'}));
  if (S.shift.open){
    const min = Math.max(0, Math.floor((Date.now()-S.shift.openedAt)/60000)), h=Math.floor(min/60), m=min%60;
    set('elapsed', `${h} ${plural(h,'час','часа','часов')} ${String(m).padStart(2,'0')} мин`);
  }
}
setInterval(tick, 10000);

/* ---------- экран входа «Пропуск» ----------
   Два состояния одного кадра 1440×900. Состояние 1 — три карточки,
   клавиатуры нет. Состояние 2 — три строки и большой пропуск с PIN.
   Все ассеты — локальные SVG, выгруженные из Figma. */
const FIG = {
  cup:'81ab3c3dae75e3a6.svg',
  q:'6469bc4af5534462.svg',
  cardAva:'2de614ce329e5675.svg',
  rowAva:'4198de31f747c3c3.svg',
  passAva:'ca30165fb64f62a1.svg',
  check:'7827534187256201.svg',
  dot:'b9ebac452b58b265.svg',
  del:'61126d4624667d16.svg'
};
const FACE_CARD = {vasya:'e06e69bba39897f6.svg',masha:'7c25d81423a61e69.svg',petya:'2ce2f03eda766094.svg'};
const FACE_ROW  = {vasya:'5dbf0ea3d7a34914.svg',masha:'80bc3e67b682afbc.svg',petya:'4db310a0d33b565e.svg'};
const ASSET = f => 'assets/figma/'+f;
const IMG = (cls,f,alt) => `<img class="${cls}" src="${ASSET(f)}" alt="${alt||''}" draggable="false">`;
const ARROW = '<svg class="pp-arrow" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9h12.2M9.6 3.6 15 9l-5.4 5.4"/></svg>';

const BARCODE = (()=>{
  const starts=[2,8,13,20,25,31,36,41,48,54,59,65,72,77,83,88,93,100,106,111,117,122,129,134];
  const widths=[3,2,4,2,3,2,2,4,3,2,3,4,2,3,2,2,4,3,2,3,2,4,2,3];
  const tall=new Set([0,5,10,15,20]);
  const bars=starts.map((x,i)=>`<rect x="${x}" y="0" width="${widths[i]}" height="${tall.has(i)?48:39}" rx=".4"/>`).join('');
  return `<svg viewBox="0 0 136 48" preserveAspectRatio="none" aria-hidden="true"><g fill="#7F957D" fill-opacity=".68">${bars}</g></svg>`;
})();

function vLogin(){
  const cur = USERS.find(u=>u.id===ui.pinUser);
  const num = u => String(USERS.indexOf(u)+1).padStart(2,'0');
  const state = cur ? 2 : 1;

  const card = u => `<button class="pp-card" role="radio" aria-checked="false" data-a="pickUser" data-id="${u.id}" aria-label="Открыть пропуск: ${u.name}, бариста">
    <span class="pp-slot" aria-hidden="true"></span>
    <span class="pp-num">${num(u)}</span>
    <span class="pp-card-head">
      <span class="pp-card-ava">${IMG('a',FIG.cardAva)}${IMG('f',FACE_CARD[u.id])}</span>
      <span class="pp-card-who"><span class="pp-name">${u.name}</span><span class="pp-role">бариста</span></span>
    </span>
    <span class="pp-card-foot"><span class="pp-card-go">открыть пропуск</span>${ARROW}</span>
  </button>`;

  const row = u => {
    const on = cur && cur.id===u.id;
    return `<button class="pp-row ${on?'is-on':''}" data-a="pickUser" data-id="${u.id}" aria-label="Пропуск ${u.name}" aria-pressed="${on}">
      <span class="pp-row-ava">${IMG('a',FIG.rowAva)}${IMG('f',FACE_ROW[u.id])}</span>
      <span class="pp-row-name">${u.name}</span>
      ${on ? `<img class="pp-check" src="${ASSET(FIG.check)}" alt="" draggable="false">` : `<span class="pp-row-num">${num(u)}</span>`}
    </button>`;
  };

  const dots = [0,1,2,3].map(i=>i<ui.pin.length
    ? '<i class="pp-dot is-on"></i>'
    : `<img class="pp-dot" src="${ASSET(FIG.dot)}" alt="" draggable="false">`).join('');
  const key = k => `<button class="pp-key" data-a="key" data-k="${k}" aria-label="Цифра ${k}"><span>${k}</span></button>`;
  const keys = ['1','2','3','4','5','6','7','8','9'].map(key).join('')
    + `<span class="sp" aria-hidden="true"></span>${key('0')}<button class="pp-key fn" data-a="del" aria-label="Стереть">${IMG('',FIG.del)}</button>`;

  const pass = cur ? `<section class="pp-pass${ui.passIn?' is-enter':''}" aria-label="Пропуск ${cur.name}, ввод PIN">
    <span class="pp-pass-slot" aria-hidden="true"></span>
    <div class="pp-left">
      <div class="pp-ava">${IMG('a',FIG.passAva)}${IMG('f',FACE_CARD[cur.id])}</div>
      <div class="pp-id">
        <div class="pp-pass-name">${cur.name}</div>
        <div class="pp-pass-role">бариста · утро</div>
        <div class="pp-pass-code">ПРОПУСК ${num(cur)}</div>
      </div>
      <div class="pp-barcode">${BARCODE}</div>
    </div>
    <div class="pp-perf" aria-hidden="true"></div>
    <div class="pp-pin">
      <h2 class="pp-pin-title">Введите PIN</h2>
      <p class="pp-pin-sub">четыре цифры</p>
      <div class="pp-dots ${ui.shake?'is-err':''}" aria-label="Введено цифр: ${ui.pin.length} из 4">${dots}</div>
      <div class="pp-pad">${keys}</div>
      <p class="pp-err" role="alert">${ui.pinErr?esc(ui.pinMsg||'Неверный PIN'):''}</p>
    </div>
  </section>` : '';

  const tip = ui.demoHint ? '<div class="pp-demo-tip">Демо-PIN: 1111</div>' : '';
  const hint = cur ? '' : '<p class="pp-hint">PIN спросим внутри пропуска — после выбора.</p>';

  return `<div class="screen login" data-state="${state}">
    <div class="pp-bg" aria-hidden="true">
      <img class="pp-b1" src="${ASSET('a37aa9617b8f30ef.svg')}" alt="">
      <img class="pp-b2" src="${ASSET('4fb41a121e3a21ae.svg')}" alt="">
      <img class="pp-b3" src="${ASSET('18f5a25a3b3b78c2.svg')}" alt="">
      <img class="pp-b4" src="${ASSET('3e4e60cd41089c0f.svg')}" alt="">
      <img class="pp-b5" src="${ASSET('738450dcbaacbd10.svg')}" alt="">
      <img class="pp-b6" src="${ASSET('6e4ccf3a7a344f21.svg')}" alt="">
    </div>
    <div class="pp-frame">
      <header class="pp-top">
        <div class="pp-brand">${IMG('',FIG.cup)}<span>КАССА КОФЕЙНИ</span></div>
        <div class="pp-clock"><div class="pp-time" data-t="time"></div><div class="pp-date"><span data-t="wd"></span>, <span data-t="date"></span></div></div>
      </header>
      <div class="pp-eyebrow">ВХОД · СМЕНА</div>
      ${cur ? '' : `<div class="pp-intro"><h1 class="pp-title">Выберите пропуск</h1><p class="pp-sub">Три человека на смене сегодня.</p></div>
      <div class="pp-cards" role="radiogroup" aria-label="Пропуск">${USERS.map(card).join('')}</div>`}
      ${cur ? `<div class="pp-rows">${USERS.map(row).join('')}</div>${pass}` : ''}
      ${hint}
      <footer class="pp-foot">
        <div class="pp-pill-wrap">
          <button class="pp-pill" data-a="demoInfo" aria-expanded="${!!ui.demoHint}">${IMG('',FIG.q)}<span class="pp-pill-q">?</span><span class="pp-pill-t">Демо-доступ</span></button>
          ${tip}
        </div>
        <div class="pp-status">касса №1 · смена ${S.shift.open?'открыта':'не открыта'}</div>
      </footer>
    </div>
  </div>`;
}

/* ---------- верхняя панель ---------- */
function vTopbar(active){
  const it = (id,label,icon,act,badge)=>`<button class="tb-item ${active===id?'on':''}" data-a="${act}" data-label="${label}"><span class="tb-ic raise">${icon}</span><span>${label}</span>${badge||''}</button>`;
  const u = userObj();
  return `<header class="topbar">
    <button class="tb-user" data-a="userMenu" aria-label="Пользователь ${u.name}: меню"><span class="ava-c sm">${AVATARS[u.av]}</span><span class="nm-txt">${u.name.toLowerCase()}</span></button>
    <nav class="tb-nav" aria-label="Разделы">
      ${it('params','параметры',I.gear,'dev')}
      ${it('net','сеть',I.wifi,'dev')}
      ${it('shift','смена',I.monitor,'goShift', S.shift.open?'<span class="badge ok" aria-label="смена открыта"></span>':'<span class="badge" aria-label="смена не открыта">!</span>')}
      ${it('stock','склад',I.bag,'goStock')}
      ${it('msg','сообщения',I.mail,'dev','<span class="badge" aria-label="1 новое">1</span>')}
    </nav>
  </header>`;
}
