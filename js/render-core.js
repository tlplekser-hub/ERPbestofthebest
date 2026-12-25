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
   Полоса профилей на всю ширину. Выбранный профиль раскрывается:
   внутри его карточки появляется PIN. Клавиатуры до выбора профиля нет. */
function vLogin(){
  const cur = USERS.find(u=>u.id===ui.pinUser);
  const dots = [0,1,2,3].map(i=>`<i class="${i<ui.pin.length?'f':''}"></i>`).join('');
  const keys = ['1','2','3','4','5','6','7','8','9'].map(k=>`<button class="key" data-a="key" data-k="${k}" aria-label="${k}">${k}</button>`).join('')
    + `<span></span><button class="key" data-a="key" data-k="0" aria-label="0">0</button><button class="key fn" data-a="del" aria-label="Стереть">${I.backspace}</button>`;
  const pin = cur ? `<div class="lg-pin">
      <div class="dots ${ui.shake?'shake':''}" aria-label="Введено цифр: ${ui.pin.length} из 4">${dots}</div>
      <div class="pad">${keys}</div>
    </div>` : '';
  const passes = USERS.map(u=>{
    const on = ui.pinUser===u.id;
    return `<div class="lg-pass glass ${on?'open':''}">
      <button class="lg-head" role="radio" aria-checked="${on}" data-a="pickUser" data-id="${u.id}"><span class="tilebox raise"><span class="ava-c">${AVATARS[u.av]}</span></span><span class="pname">${u.name}</span></button>
      ${on ? pin : ''}
    </div>`;
  }).join('');
  return `<div class="screen login">
    <div class="lg-clock"><div class="time" data-t="time"></div><div class="date" data-t="date"></div><div class="wd" data-t="wd"></div></div>
    <main class="lg-stage">
      <p class="pin-msg ${ui.pinErr?'err':''}" role="alert">${esc(ui.pinMsg || (cur?'Введите PIN':'Выберите профиль'))}</p>
      <div class="lg-passes" role="radiogroup" aria-label="Профиль">${passes}</div>
      <p class="lg-demo">Демо-доступ · Демо-PIN для всех: <b>1111</b></p>
    </main>
    <button class="link lg-foot" data-a="askReset">Сбросить демо</button>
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
