'use strict';
/* ---------- модальные окна ---------- */
function vModal(){
  const m = ui.modal; let body = '';
  const wrap = (inner, cls='', label='') => `<div class="overlay" data-overlay="1"><div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div></div>`;
  switch (m.type){
    case 'cashCheck':
      if (m.mode!=='mismatch') return wrap(`<h3>Фактический остаток наличных совпадает с суммой?</h3><div class="amount">${rubKop(S.shift.cash)}</div>
        <div class="m-actions"><button class="btn ghost" data-a="cashMismatch">Нет, не совпадает</button><button class="btn primary" data-a="openShift">Да, совпадает</button></div>
        <button class="link center" data-a="closeModal">Отмена</button>`,'','Сверка наличных');
      return wrap(`<h3>Пересчитайте наличные</h3><p>По учёту в кассе: <b>${rubKop(S.shift.cash)}</b></p>
        <div class="field"><label for="factIn">Фактически в кассе, ₽</label><input id="factIn" class="inp big" inputmode="decimal" data-i="factIn" value="${esc(m.raw||'')}" autocomplete="off" placeholder="${kopToInput(S.shift.cash)}"></div>
        <div class="change" data-b="diff"></div><div class="err" data-b="factErr"></div>
        <div class="m-actions"><button class="btn ghost" data-a="cashCheckBack">Назад</button><button class="btn primary" data-a="openShiftFact">Открыть смену</button></div>`,'','Сверка наличных');
    case 'editor': return wrap(vEditor(m),'editor',PRODUCTS[m.pid].name);
    case 'userMenu': { const u=userObj(); return wrap(`<div class="um-head"><span class="ava-c">${AVATARS[u.av]}</span><b>${u.name}</b><span class="muted">кассир</span></div>
        <button class="menu-item raise" data-a="logout">${I.logout}Сменить пользователя</button>
        <button class="menu-item raise" data-a="askReset">${I.reset}Сбросить демо</button>
        <div class="m-actions one"><button class="btn ghost" data-a="closeModal">Закрыть</button></div>`,'','Меню пользователя'); }
    case 'confirm': return wrap(`<h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><div class="m-actions"><button class="btn ghost" data-a="closeModal">Отмена</button><button class="btn ${m.danger?'danger':'primary'}" data-a="${m.act}">${esc(m.ok)}</button></div>`,'',m.title);
    case 'cash': {
      const total = cartTotal();
      const quick = [total, ...[50000,100000,200000,500000].filter(v=>v>total)].concat(Math.ceil(total/50000)*50000).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b).slice(0,4);
      return wrap(`<h3>Оплата наличными</h3><div class="due">К оплате<b>${rub(total)}</b></div>
        <div class="field"><label for="cashIn">Получено от гостя, ₽</label><input id="cashIn" class="inp big" inputmode="decimal" data-i="cashIn" value="${esc(m.raw||'')}" autocomplete="off" placeholder="${kopToInput(total)}"></div>
        <div class="quick">${quick.map(v=>`<button class="chip raise" data-a="cashQuick" data-v="${v}">${v===total?'Без сдачи':rub(v)}</button>`).join('')}</div>
        <div class="change">Сдача: <b data-b="chg">${cashChange().text}</b></div><div class="err" data-b="cashErr"></div>
        <div class="m-actions"><button class="btn ghost" data-a="closeModal">Отмена</button><button class="btn primary" data-a="cashOk">Принять оплату</button></div>`,'','Оплата наличными'); }
    case 'card': return wrap(`<h3>Оплата банковской картой</h3>
        <div class="term ${m.ok?'ok':''}"><div class="term-ic raise">${m.ok?I.check:I.card}</div><div class="due">${rub(cartTotal())}</div>
        <p>${m.ok?'Оплата одобрена':'<span class="spin"></span>Приложите или вставьте карту в терминал…'}</p></div>
        <div class="m-actions one"><button class="btn ghost" data-a="closeModal" ${m.ok?'disabled':''}>Отмена</button></div>`,'','Оплата картой');
    case 'sbp': return wrap(`<h3>Оплата по СБП</h3>
        <div class="term"><div class="qr">${qrSvg()}</div><div class="due">${rub(cartTotal())}</div>
        <p><span class="spin"></span>Гость сканирует QR-код в приложении банка. Ожидаем подтверждение…</p></div>
        <div class="m-actions"><button class="btn ghost" data-a="closeModal">Отмена</button><button class="btn primary" data-a="sbpOk">Оплата получена</button></div>`,'','Оплата по СБП');
  }
  return '';
}
function vEditor(m){
  const d = m.drinks[m.idx]; const pr = PRODUCTS[m.pid], PP = paramsOf(m.pid); const op = PP.find(p=>p.k===m.open); const min = m.done.length+1;
  return `<div class="ed-head"><span class="ed-title raise">${esc(pr.name.toLowerCase())}</span><span class="ed-price">${rub(pr.price)} за 1 шт.</span><button class="icon-btn raise" data-a="closeModal" aria-label="Закрыть">${I.x}</button></div>
    <div class="ed-top"><div class="ed-photo raise" aria-label="Фото">${imgOf(pr)}</div>
      <div class="stp big" aria-label="Количество напитков"><button class="raise" data-a="edQty" data-d="-1" aria-label="Меньше" ${m.qty<=min?'disabled':''}>−</button><span class="stp-v" aria-live="polite">${m.qty}</span><button class="raise" data-a="edQty" data-d="1" aria-label="Больше" ${m.qty>=10?'disabled':''}>+</button></div>
      <div class="ed-hint">Настраиваем позицию <b>${m.idx+1}</b> из ${m.qty}${m.done.length?` · в чеке: ${m.done.length}`:''}</div></div>
    <div class="ed-body">
      <div class="ed-nums" role="group" aria-label="Номер напитка">${m.drinks.map((_,i)=>`<button class="num raise ${i===m.idx?'cur':''} ${m.done.includes(i)?'done':''}" data-a="edNum" data-n="${i}" aria-label="Напиток ${i+1}${m.done.includes(i)?', уже в чеке':''}">${m.done.includes(i)?I.check:i+1}</button>`).join('')}</div>
      <div class="ed-params">${PP.map(p=>`<button class="param raise ${m.open===p.k?'on':''}" data-a="edParam" data-k="${p.k}" aria-expanded="${m.open===p.k}"><span class="pl">${p.label}</span><span class="pv ${d[p.k]?'':'empty'}">${d[p.k]?esc(d[p.k]):'не выбрано'}</span></button>`).join('')}</div>
      <div class="ed-opts">${op ? `<div class="opts-t">${op.label}</div>`+op.opts.map(o=>`<button class="opt raise ${d[op.k]===o?'sel':''}" data-a="edOpt" data-k="${op.k}" data-v="${esc(o)}" aria-pressed="${d[op.k]===o}">${esc(o)}</button>`).join('')
        : `<div class="opts-empty">${PP.every(p=>d[p.k])?'Все параметры выбраны — нажмите OK':'Нажмите на параметр, чтобы выбрать значение'}</div>`}</div>
    </div>
    <div class="ed-foot"><div class="ed-msg" role="alert">${esc(m.msg||'')}</div><button class="btn primary big ok" data-a="edOk">OK</button></div>`;
}
function qrSvg(){
  const n=25, cells=[]; let seed=7;
  const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const finder=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="#2f332e"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#2f332e"/>`;
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const inF=(x<8&&y<8)||(x>n-9&&y<8)||(x<8&&y>n-9); if(!inF && rnd()>.52) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }
  return `<svg viewBox="0 0 ${n} ${n}" width="100%" height="100%" shape-rendering="crispEdges" aria-label="QR-код для оплаты (демо)"><g fill="#2f332e">${cells.join('')}</g>${finder(0,0)}${finder(n-7,0)}${finder(0,n-7)}</svg>`;
}
function cashChange(){
  const total = cartTotal(), m = ui.modal||{}; const k = parseRub(m.raw);
  if (m.raw==null || String(m.raw).trim()==='') return {text:'—', ok:false, err:''};
  if (k==null) return {text:'—', ok:false, err:'Введите сумму цифрами, например 1000'};
  if (k<total) return {text:'—', ok:false, err:`Недостаточно: не хватает ${rub(total-k)}`};
  return {text:rub(k-total), ok:true, err:'', k};
}

