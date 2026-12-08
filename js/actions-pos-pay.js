'use strict';
Object.assign(A, {
  /* касса */
  setCat(el){ ui.cat = el.dataset.id; render(); },
  openProd(el){
    const pr = PRODUCTS[el.dataset.id]; if (!pr) return;
    if (!pr.p.length){ S.cart.push({uid:uid(), pid:pr.id, name:pr.name, price:pr.price, params:{}}); save(); render(); toast(`${pr.name} добавлен в чек`); return; }
    ui.modal={type:'editor', pid:pr.id, qty:1, idx:0, drinks:[{}], done:[], open:pr.p[0], msg:''}; renderModal();
  },
  edQty(el){ const m=ui.modal, n=m.qty+(+el.dataset.d); if (n<m.done.length+1 || n>10) return;
    m.qty=n; while(m.drinks.length<n) m.drinks.push({}); m.drinks.length=n;
    if (m.idx>=n || m.done.includes(m.idx)) m.idx = m.drinks.findIndex((_,i)=>!m.done.includes(i));
    renderModal(); },
  edNum(el){ const m=ui.modal, i=+el.dataset.n; if (m.done.includes(i)){ toast(`Напиток ${i+1} уже в чеке`); return; }
    m.idx=i; const miss=paramsOf(m.pid).find(p=>!m.drinks[i][p.k]); m.open = miss? miss.k : null; m.msg=''; renderModal(); },
  edParam(el){ const m=ui.modal; m.open = m.open===el.dataset.k ? null : el.dataset.k; renderModal(); },
  edOpt(el){ const m=ui.modal, k=el.dataset.k; m.drinks[m.idx][k]=el.dataset.v; m.msg='';
    const PP=paramsOf(m.pid), i=PP.findIndex(p=>p.k===k); const next=PP.slice(i+1).concat(PP.slice(0,i)).find(p=>!m.drinks[m.idx][p.k]);
    m.open = next? next.k : null; renderModal(); },
  edOk(){
    const m=ui.modal, d=m.drinks[m.idx], miss=paramsOf(m.pid).filter(p=>!d[p.k]), pr=PRODUCTS[m.pid];
    if (miss.length){ m.msg='Выберите: '+miss.map(p=>p.label).join(', '); m.open=miss[0].k; renderModal(); return; }
    S.cart.push({uid:uid(), pid:pr.id, name:pr.name, price:pr.price, params:{...d}}); m.done.push(m.idx); save();
    const next = m.drinks.findIndex((_,i)=>!m.done.includes(i));
    if (next<0){ ui.modal=null; render(); toast(m.qty>1?`Добавлено в чек: ${pr.name} × ${m.qty}`:`${pr.name} добавлен в чек`); }
    else { m.idx=next; m.open=paramsOf(m.pid)[0].k; m.msg=''; render(); toast(`Позиция ${m.done.length} в чеке. Настройте позицию ${next+1}`); }
  },
  rmLine(el){ S.cart = S.cart.filter(l=>l.uid!==el.dataset.id); save(); render(); },
  toPay(){
    if (!S.cart.length) return;
    if (!S.shift.open){ ui.modal={type:'confirm', title:'Смена не открыта', text:'Чтобы принять оплату, сначала откройте смену. Заказ сохранится.', ok:'Перейти к смене', act:'goShift'}; renderModal(); return; }
    S.pay = {receipt:'paper', contact:'', done:null}; ui.contactErr=''; go('pay');
  },
  /* оплата */
  rcpt(el){ const r=el.dataset.r; S.pay.receipt = S.pay.receipt===r ? 'paper' : r; ui.contactErr=''; save(); render();
    if (S.pay.receipt==='email') setTimeout(()=>document.getElementById('contact')?.focus(),50); },
  payWith(el){
    const m = el.dataset.m, p = S.pay;
    if (p.receipt==='email'){
      const c = p.contact.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) || /^\+?[\d\s\-()]{10,18}$/.test(c) && c.replace(/\D/g,'').length>=10;
      if (!ok){ ui.contactErr='Укажите телефон (10+ цифр) или e-mail для электронного чека'; render(); document.getElementById('contact')?.focus(); return; }
    }
    ui.contactErr='';
    if (m==='cash'){ ui.modal={type:'cash', raw:''}; renderModal(); setTimeout(()=>document.getElementById('cashIn')?.focus(),60); }
    if (m==='card'){ ui.modal={type:'card', ok:false}; renderModal();
      ui.timers.push(setTimeout(()=>{ if(ui.modal&&ui.modal.type==='card'){ ui.modal.ok=true; renderModal(); ui.timers.push(setTimeout(()=>finalizePayment('card'),800)); } },1800)); }
    if (m==='sbp'){ ui.modal={type:'sbp'}; renderModal(); }
  },
  cashQuick(el){ ui.modal.raw = kopToInput(+el.dataset.v); const i=document.getElementById('cashIn'); if(i){ i.value=ui.modal.raw; i.classList.remove('bad'); } refreshBinds(); },
  cashOk(){ const r=cashChange(); if (!r.ok){ const e=document.querySelector('[data-b="cashErr"]'); if(e) e.textContent = r.err || 'Введите полученную сумму или нажмите «Без сдачи»'; document.getElementById('cashIn')?.classList.add('bad'); return; }
    finalizePayment('cash', {received:r.k, change:r.k-cartTotal()}); },
  sbpOk(){ finalizePayment('sbp'); },
  newOrder(){ S.pay=null; go('pos'); }
});
