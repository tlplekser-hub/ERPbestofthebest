'use strict';
/* ---------- касса: кадр 1440×900, тот же язык, что экран входа ---------- */
const KX_SPOTS = `<img class="pp-b1" src="${ASSET('a37aa9617b8f30ef.svg')}" alt="">
  <img class="pp-b2" src="${ASSET('4fb41a121e3a21ae.svg')}" alt="">
  <img class="pp-b3" src="${ASSET('18f5a25a3b3b78c2.svg')}" alt="">
  <img class="pp-b4" src="${ASSET('3e4e60cd41089c0f.svg')}" alt="">
  <img class="pp-b5" src="${ASSET('738450dcbaacbd10.svg')}" alt="">
  <img class="pp-b6" src="${ASSET('6e4ccf3a7a344f21.svg')}" alt="">`;
const KX_BG = `<div class="pp-bg" aria-hidden="true">${KX_SPOTS}</div>`;

function vKxTop(active){
  const open = S.shift.open;
  return `<header class="kx-top">
    <button class="kx-brand" data-a="userMenu" aria-label="Меню кассира: ${esc(userName())}">
      ${IMG('',FIG.cup)}<span>КАССА КОФЕЙНИ</span>
    </button>
    <div class="kx-top-right">
      <nav class="kx-nav" aria-label="Разделы">
        <button class="kx-chip ${open&&active!=='pay'?'is-ok':''}" data-a="goShift" aria-label="Смена"><span class="kx-ic">${I.monitor}</span><span class="kx-chip-t">Смена</span>${open?'<i class="kx-dot" aria-hidden="true"></i>':''}</button>
        <button class="kx-chip kx-chip-stock" data-a="goStock" aria-label="Склад"><span class="kx-ic">${I.bag}</span><span class="kx-chip-t">Склад</span></button>
        <button class="kx-lock" data-a="logout" aria-label="Заблокировать: вернуться к пропуску">${I.logout}</button>
      </nav>
      <div class="pp-clock"><div class="pp-time" data-t="time"></div><div class="pp-date"><span data-t="wd"></span>, <span data-t="date"></span></div></div>
    </div>
  </header>`;
}

function vPos(){
  const open = S.shift.open, total = cartTotal(), cnt = S.cart.length;
  const cat = POS_CATS.find(c=>c.id===ui.cat) || POS_CATS[0];
  const items = CATALOG[cat.id] || [];
  return `<div class="screen posx ${ui.sheet?'sheet-open':''}" data-shift="${open?'open':'closed'}">
    ${KX_BG}
    <div class="pp-frame kx-frame">
      ${vKxTop('pos')}

      <div class="pp-eyebrow kx-eyebrow">КАССА · СМЕНА ${open?'ОТКРЫТА':'НЕ ОТКРЫТА'}</div>
      <div class="kx-intro">
        <h1 class="pp-title kx-title">Заказ № ${S.orderNo}</h1>
        <p class="kx-sub">${esc(userName())} · бариста · ${open?'смена открыта':'смена ещё не открыта'}</p>
      </div>

      <nav class="kx-cats" aria-label="Категории меню">
        ${POS_CATS.map(c=>`<button class="kx-cat ${c.id===ui.cat?'on':''}" data-a="setCat" data-id="${c.id}" aria-pressed="${c.id===ui.cat}">${c.name}</button>`).join('')}
      </nav>

      <section class="kx-menu" aria-label="Меню">
        <div class="kx-menu-head"><span class="kx-menu-cat">${cat.name}</span><span class="kx-menu-n">${items.length} ${plural(items.length,'позиция','позиции','позиций')}</span></div>
        <div class="kx-prods" data-keep="prods">
          ${items.map(p=>`<div class="kx-tile">
            <button class="kx-tile-main" data-a="openProd" data-id="${p.id}" aria-label="${esc(p.name)}, ${rub(p.price)}">
              <span class="kx-tile-img">${imgOf(p)}</span>
              <span class="kx-tile-name">${esc(p.name)}</span>
              <span class="kx-tile-price">${rub(p.price)}</span>
            </button>
            <button class="kx-info" data-a="dev" data-label="Карточка «${esc(p.name)}»" aria-label="Подробнее: ${esc(p.name)}"><span>i</span></button>
          </div>`).join('')}
        </div>
      </section>

      ${vReceipt(total,cnt,open)}

      <footer class="pp-foot">
        <div class="pp-pill-wrap">
          <button class="pp-pill" data-a="demoInfo" aria-expanded="${!!ui.demoHint}">${IMG('',FIG.q)}<span class="pp-pill-q">?</span><span class="pp-pill-t">Демо-доступ</span></button>
          ${ui.demoHint ? '<div class="pp-demo-tip">Демо-PIN: 1111</div>' : ''}
        </div>
        <div class="pp-status">касса №1 · смена ${open?'открыта':'не открыта'}</div>
      </footer>
    </div>

    <div class="kx-sheet-backdrop" data-a="sheet"></div>
    <div class="kx-sheet-bar">
      <button class="kx-sb-sum" data-a="sheet" aria-label="Открыть чек"><span>${cnt?`Чек · ${cnt}`:'Чек пуст'}</span><b>${rub(total)}</b>${I.up}</button>
      <button class="btn primary kx-sb-pay" data-a="${open?'toPay':'goShift'}" ${cnt||!open?'':'disabled'}>${open?'Оплатить':'Открыть смену'}</button>
    </div>
  </div>`;
}

function vReceipt(total,cnt,open){
  return `<aside class="kx-receipt" aria-label="Чек">
    <div class="kx-rc-top">
      <div class="kx-rc-title">Чек${cnt?`<span class="kx-rc-cnt">${cnt} ${plural(cnt,'позиция','позиции','позиций')}</span>`:''}</div>
      <div class="kx-rc-acts">
        <button class="kx-rb" data-a="dev" data-label="Кол-во гостей" aria-label="Кол-во гостей">${I.users}</button>
        <button class="kx-rb" data-a="dev" data-label="Скидка вручную" aria-label="Скидка вручную">%</button>
        <button class="kx-rb" data-a="dev" data-label="Архив чеков" aria-label="Архив чеков">${I.receipt}</button>
        <button class="kx-rb kx-grab" data-a="sheet" aria-label="Свернуть чек">${I.down}</button>
      </div>
    </div>
    <div class="kx-rc-list" data-keep="rc">
      ${S.cart.length ? S.cart.map((l,i)=>`<div class="kx-line">
        <span class="kx-line-n">${i+1}</span>
        <span class="kx-line-t">${esc(l.name)}<span class="kx-line-d">${esc(drinkDesc(l.params))}</span></span>
        <span class="kx-line-p">${rub(l.price)}</span>
        <button class="kx-rm" data-a="rmLine" data-id="${l.uid}" aria-label="Убрать ${esc(l.name)}">${I.x}</button>
      </div>`).join('') : `<div class="kx-empty">Чек пуст.<br>Выберите позицию в меню.</div>`}
    </div>
    <div class="kx-rc-foot">
      <div class="kx-total"><span>Итого</span><b>${rub(total)}</b></div>
      ${open
        ? `<button class="kx-pay" data-a="toPay" ${cnt?'':'disabled'}>Оплатить</button>`
        : `<button class="kx-pay is-warn" data-a="goShift">Открыть смену</button>
           <p class="kx-note">оплату примем после открытия смены</p>`}
      <div class="kx-rc-row">
        <button class="kx-ghost" data-a="dev" data-label="Без оплаты">без оплаты</button>
        <button class="kx-ghost" data-a="dev" data-label="Пречек">пречек</button>
      </div>
    </div>
  </aside>`;
}
