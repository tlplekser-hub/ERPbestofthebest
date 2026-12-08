'use strict';
/* ---------- касса ---------- */
function vPos(){
  const groups = cartGroups(), total = cartTotal(), cnt = S.cart.length;
  return `<div class="screen pos ${ui.sheet?'sheet-open':''}">
    <section class="glass pos-main">
      ${vTopbar('pos')}
      <div class="pos-body">
        <nav class="cats" aria-label="Категории меню">${POS_CATS.map(c=>`<button class="cat raise ${c.id===ui.cat?'on':''}" data-a="setCat" data-id="${c.id}" data-label="${c.name}" aria-pressed="${c.id===ui.cat}">${c.name}</button>`).join('')}</nav>
        <div class="prod-wrap" data-keep="prods">
          ${!S.shift.open?`<div class="banner raise"><div><b>Смена не открыта</b><span>Заказ можно собрать, но оплату примем только после открытия смены</span></div><button class="btn primary sm" data-a="goShift">Открыть смену</button></div>`:''}
          <div class="prods">${(CATALOG[ui.cat]||[]).map(p=>`<div class="tile raise">
            <button class="tile-main" data-a="openProd" data-id="${p.id}" data-label="${p.name}"><span class="tile-img">${imgOf(p)}</span><span class="tile-name">${p.name}</span><span class="tile-price">${rub(p.price)}</span></button>
            <button class="tile-i" data-a="dev" data-label="Карточка «${p.name}»" aria-label="Информация: ${p.name}"><span>i</span></button></div>`).join('')}</div>
        </div>
      </div>
    </section>
    ${vReceipt(groups,total)}
    <div class="sheet-backdrop" data-a="sheet"></div>
    <div class="sheet-bar">
      <button class="sb-sum" data-a="sheet" aria-label="Открыть чек"><span class="sb-cnt">${cnt? `Чек · ${cnt} ${plural(cnt,'позиция','позиции','позиций')}`:'Чек пуст'}</span><b>${rub(total)}</b>${I.up}</button>
      <button class="btn primary" data-a="toPay" ${cnt?'':'disabled'}>Оплатить</button>
    </div>
  </div>`;
}
function vReceipt(groups,total){
  return `<aside class="glass receipt" aria-label="Чек">
    <div class="grabber"><button data-a="sheet" aria-label="Свернуть чек">${I.down}</button></div>
    <div class="rc-head">
      <button class="rc-guests raise" data-a="dev" data-label="Кол-во гостей">${I.users}<span>Кол-во гостей</span></button>
      <button class="rc-btn raise" data-a="dev" data-label="Профиль гостя (CRM)" aria-label="Профиль гостя">${I.user}</button>
      <button class="rc-btn raise" data-a="dev" data-label="Скидка вручную" aria-label="Скидка">%</button>
      <button class="rc-btn raise" data-a="dev" data-label="Архив чеков" aria-label="Архив чеков">${I.receipt}</button>
    </div>
    <div class="rc-order">Заказ № ${S.orderNo}</div>
    <div class="rc-list" data-keep="rc">${groups.length ? groups.map(g=>`<div class="rc-group">
        <div class="rc-gh"><b>${esc(g.name)} × ${g.lines.length}</b><b>${rub(g.total)}</b></div>
        ${g.lines.map((l,i)=>`<div class="rc-line"><span class="rc-n">${i+1}.</span><span class="rc-d">${esc(drinkDesc(l.params))}</span><span class="rc-p">${rub(l.price)}</span><button class="rm" data-a="rmLine" data-id="${l.uid}" aria-label="Удалить напиток ${i+1}">${I.x}</button></div>`).join('')}
      </div>`).join('') : `<div class="empty">Чек пуст.<br>Выберите напиток в меню.</div>`}</div>
    <div class="rc-foot">
      <div class="rc-total"><span>Итого</span><b>${rub(total)}</b></div>
      <button class="btn primary big" data-a="toPay" ${groups.length?'':'disabled'}>Оплатить</button>
      <div class="rc-row"><button class="btn ghost sm" data-a="dev" data-label="Без оплаты">без оплаты</button><button class="btn ghost sm" data-a="dev" data-label="Пречек">пречек</button></div>
    </div>
  </aside>`;
}

