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
   Кадр Figma 1440×900: шапка (бренд и часы), заголовок, три стеклянных пропуска в ряд.
   Выбранный пропуск раскрывается: внутри его карточки появляется PIN.
   Клавиатуры до выбора пропуска нет. */
function vLogin(){
  const cur = USERS.find(u=>u.id===ui.pinUser);
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.2.9 1.5.9 2.8M12 3.5c0 1.2.9 1.5.9 2.8"/></svg>';
  const dots = [0,1,2,3].map(i=>`<i class="${i<ui.pin.length?'f':''}"></i>`).join('');
  const keys = ['1','2','3','4','5','6','7','8','9'].map(k=>`<button class="key" data-a="key" data-k="${k}" aria-label="${k}">${k}</button>`).join('')
    + `<span></span><button class="key" data-a="key" data-k="0" aria-label="0">0</button><button class="key fn" data-a="del" aria-label="Стереть">${I.backspace}</button>`;
  const pin = cur ? `<div class="lg-pin">
      <p class="pin-msg ${ui.pinErr?'err':''}" role="alert">${esc(ui.pinMsg || 'Введите PIN')}</p>
      <div class="dots ${ui.shake?'shake':''}" aria-label="Введено цифр: ${ui.pin.length} из 4">${dots}</div>
      <div class="pad">${keys}</div>
    </div>` : '';
  const passes = USERS.map((u,i)=>{
    const on = ui.pinUser===u.id, num = String(i+1).padStart(2,'0');
    const head = `<span class="lg-head"><span class="ava-c">${AVATARS[u.av]}</span><span class="who"><span class="pname">${u.name}</span><span class="role">бариста</span></span></span>`;
    if (on) return `<div class="lg-pass glass open" role="group" aria-label="${u.name}: ввод PIN"><span class="slot" aria-hidden="true"></span><span class="num">${num}</span>${head}${pin}</div>`;
    return `<button class="lg-pass glass" role="radio" aria-checked="false" data-a="pickUser" data-id="${u.id}"><span class="slot" aria-hidden="true"></span><span class="num">${num}</span>${head}<span class="lg-go"><span>открыть пропуск</span>${ARROW}</span></button>`;
  }).join('');
  return `<div class="screen login">
    <header class="lg-top">
      <div class="lg-brand">${CUP}<span>КАССА КОФЕЙНИ</span></div>
      <div class="lg-clock"><div class="time" data-t="time"></div><div class="date"><span data-t="wd"></span>, <span data-t="date"></span></div></div>
    </header>
    <main class="lg-stage">
      <div class="lg-intro">
        <p class="eyebrow">ВХОД · СМЕНА</p>
        <h1 class="lg-title">Выберите пропуск</h1>
        <p class="lg-sub">Три человека на смене сегодня.</p>
      </div>
      <div class="lg-passes" role="radiogroup" aria-label="Пропуск">${passes}</div>
      <p class="lg-note ${cur?'hide':''}">${ui.demoHint ? 'Демо-PIN для всех: 1111' : 'PIN спросим внутри пропуска — после выбора.'}</p>
    </main>
    <footer class="lg-foot">
      <button class="lg-pill" data-a="demoInfo" aria-expanded="${!!ui.demoHint}"><span class="q">?</span>Демо-доступ</button>
      <div class="lg-kassa"><span>касса №1 · смена ${S.shift.open?'открыта':'не открыта'}</span><button class="link" data-a="askReset">сбросить демо</button></div>
    </footer>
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
