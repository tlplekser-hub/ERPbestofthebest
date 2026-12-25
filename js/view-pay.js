'use strict';
/* ---------- оплата ---------- */
function vPay(){
  const p = S.pay;
  if (p.done) return `<div class="screen posx"><div class="pp-bg" aria-hidden="true">${KX_SPOTS}</div><div class="pp-frame kx-frame">${vKxTop('pay')}<div class="pp-eyebrow kx-eyebrow">ОПЛАТА · ПРИНЯТА</div><section class="kx-panel"><div class="pay-scroll">${vPaid(p.done)}</div></section></div></div>`;
  const groups = cartGroups(), total = cartTotal();
  return `<div class="screen posx"><div class="pp-bg" aria-hidden="true">${KX_SPOTS}</div><div class="pp-frame kx-frame">
    ${vKxTop('pay')}
    <div class="pp-eyebrow kx-eyebrow">ОПЛАТА · ЗАКАЗ № ${S.orderNo}</div>
    <section class="kx-panel"><div class="pay-scroll"><div class="pay-grid">
      <div class="pay-left">
        <div style="align-self:flex-start"><button class="back raise" data-a="goPos">${I.left}<span>К заказу</span></button></div>
        <div class="methods3" role="group" aria-label="Способ оплаты">
          ${[['cash',I.cash],['card',I.card],['sbp',I.qr]].map(([m,ic])=>`<button class="pm" data-a="payWith" data-m="${m}"><span class="pm-ic raise">${ic}</span><span>${m==='card'?'Банковской<br>картой':METHODS[m]}</span></button>`).join('')}
        </div>
        <div class="toggles">
          <button class="tgl raise ${p.receipt==='email'?'on':''}" data-a="rcpt" data-r="email" aria-pressed="${p.receipt==='email'}"><span class="box">${I.check}</span>Электронный чек</button>
          <button class="tgl raise ${p.receipt==='none'?'on':''}" data-a="rcpt" data-r="none" aria-pressed="${p.receipt==='none'}"><span class="box">${I.check}</span>Не печатать чек</button>
        </div>
        ${p.receipt==='email'?`<div class="field contact"><label for="contact">Телефон или e-mail гостя</label><input id="contact" class="inp ${ui.contactErr?'bad':''}" data-i="contact" value="${esc(p.contact)}" inputmode="email" autocomplete="off" placeholder="+7 900 000-00-00 или guest@mail.ru">${ui.contactErr?`<div class="err">${esc(ui.contactErr)}</div>`:''}</div>`:''}
        <div class="rc-mode">${p.receipt==='paper'?'Будет напечатан бумажный чек':p.receipt==='email'?'Чек будет отправлен гостю, бумажный не печатается':'Чек печататься не будет'}</div>
      </div>
      <aside class="pay-right">
        <div class="po">Заказ № ${S.orderNo}</div>
        <div class="pay-lines">${groups.map(g=>`<b>${esc(g.name)} × ${g.lines.length}</b><br>${g.lines.map((l,i)=>`${i+1}. ${esc(drinkDesc(l.params))} — ${rub(l.price)}`).join('<br>')}`).join('<br>')}</div>
        <div class="sum-l">Сумма</div>
        <div class="sum-big">${rubWords(total)}</div>
      </aside>
    </div></div></section></div></div>`;
}
function vPaid(x){
  const rcText = x.receipt==='paper' ? 'Чек напечатан' : x.receipt==='email' ? `Электронный чек отправлен: ${esc(x.contact)}` : 'Чек не печатался';
  const dt = new Date(x.at);
  const slip = x.receipt==='none' ? '' : `<div class="slip" aria-label="Чек">
    <div class="c"><b>КОФЕЙНЯ</b><br>Кассовый чек · Приход</div><hr>
    <div class="r"><span>Заказ № ${x.no}</span><span>${dt.toLocaleDateString('ru-RU')} ${dt.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</span></div>
    <div>Кассир: ${esc(x.cashier)}</div><hr>
    ${x.lines.map(l=>`<div class="r"><span>${esc(l.name)}${Object.keys(l.params||{}).length?` (${esc(drinkDesc(l.params))})`:''}</span><span>${rub(l.price)}</span></div>`).join('')}
    <hr><div class="r"><b>ИТОГО</b><b>${rub(x.total)}</b></div>
    <div class="r"><span>${x.method==='cash'?'Наличными':x.method==='card'?'Безналичными (карта)':'СБП'}</span><span>${rub(x.method==='cash'?x.received:x.total)}</span></div>
    ${x.method==='cash'?`<div class="r"><span>Сдача</span><span>${rub(x.change)}</span></div>`:''}
    <hr><div class="c">Демо-прототип · не фискальный документ</div></div>`;
  return `<div class="paid raise">
    <div class="ok-big">${I.check}</div>
    <h2>Заказ № ${x.no} оплачен</h2>
    <div class="paid-sum">${rub(x.total)} · ${METHODS[x.method]}</div>
    ${x.method==='cash'?`<div class="paid-rc">Получено ${rub(x.received)} · сдача ${rub(x.change)}</div>`:''}
    <div class="paid-rc">${rcText}</div>
    ${slip}
    <div class="row"><button class="btn ghost" data-a="goShift">Смена и выручка</button><button class="btn primary big" data-a="newOrder">Новый заказ</button></div>
  </div>`;
}
