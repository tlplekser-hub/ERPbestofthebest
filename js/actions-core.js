'use strict';
/* =========================================================
   Точечное обновление вычисляемых полей (без перерисовки)
   ========================================================= */
function binds(){
  const b = {};
  if (S.screen==='stock' && S.stockView==='supply' && S.draft){
    const d = S.draft, c = calcDoc(draftLines(d), d.delivery);
    for (const id in ITEMS){ const ln=d.lines[id]; b['isum:'+id] = ln? rub(ln.price*ln.qty) : '—'; }
    for (const gid in GROUPS){ const n=groupCount(gid,d); b['gb:'+gid] = n? String(n):''; }
    for (const t in SUPPLY){ const n=typeCount(t,d); b['tb:'+t] = n? String(n):''; }
    b.cnt = String(c.qty); b.cntw = plural(c.qty,'позиция','позиции','позиций'); b.goods = rub(c.goods);
    c.rows.forEach(r=>{ b['sum:'+r.id]=rub(r.sum); b['share:'+r.id]=rub(r.share); b['tot:'+r.id]=rub(r.total); });
    b.dpill = `${c.qty} ${plural(c.qty,'позиция','позиции','позиций')} на ${rub(c.goods)}`;
    b.dtotal = rub(c.total); b.dnote = delivNote(c);
  }
  if (ui.modal && ui.modal.type==='cash'){ const r=cashChange(); b.chg=r.text; b.cashErr=r.err; }
  if (ui.modal && ui.modal.type==='cashCheck'){
    const k = parseRub(ui.modal.raw);
    b.diff = k==null ? '' : (k===S.shift.cash ? 'Расхождения нет' : `Расхождение: ${rub(k-S.shift.cash)}`);
    b.factErr = '';
  }
  return b;
}
function refreshBinds(){
  const b = binds();
  document.querySelectorAll('[data-b]').forEach(el=>{ const k=el.dataset.b; if (k in b){ el.textContent=b[k]; if (el.classList.contains('cnt')) el.hidden=!b[k]; } });
  if (S.draft) document.querySelectorAll('.it-tbl tr[data-row]').forEach(tr=>tr.classList.toggle('has', !!S.draft.lines[tr.dataset.row]));
  const nx = document.querySelector('[data-a="toDoc"]'); if (nx && S.draft) nx.disabled = !Object.keys(S.draft.lines).length;
}

/* =========================================================
   Действия
   ========================================================= */
let toastT;
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2400); }
function clearTimers(){ ui.timers.forEach(clearTimeout); ui.timers=[]; }
function go(screen){ S.screen=screen; ui.sheet=false; ui.modal=null; clearTimers(); save(); render(); }
function newDraft(){ return {supplier:'', no:'', date:todayISO(), wh:WAREHOUSES[0], delivery:null, deliveryRaw:null, step:'req', lines:{}, nav:{level:'root',type:null,group:null}}; }

function finalizePayment(method, extra={}){
  clearTimers();
  const total = cartTotal(), sh = S.shift, no = S.orderNo;
  sh.sales[method] += total;
  if (method==='cash') sh.cash += total;
  const rec = {no, method, total, at:Date.now(), cashier:userName(), receipt:S.pay.receipt, contact:S.pay.contact.trim(), lines:S.cart.map(l=>({...l})), ...extra};
  sh.checks.push({no, method, total, at:rec.at, receipt:rec.receipt});
  S.pay.done = rec; S.orderNo++; S.cart = []; ui.modal = null; save(); render();
  toast(`Заказ № ${no} оплачен`);
}

const A = {
  noop(){},
  dev(el){ const l = el && el.dataset.label; toast(l ? `«${l}» — в разработке` : 'В разработке'); }
};
