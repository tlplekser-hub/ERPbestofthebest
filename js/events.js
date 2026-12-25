'use strict';
/* ---------- поля ввода (обновление без перерисовки) ---------- */
const INPUTS = {
  iq(el){ const v=el.value.trim(), id=el.dataset.id; if (!/^\d{1,4}$/.test(v)){ el.classList.add('bad'); return; } el.classList.remove('bad');
    const n=+v; if (n===0) delete S.draft.lines[id]; else if (S.draft.lines[id]) S.draft.lines[id].qty=n; else S.draft.lines[id]={qty:n, price:ITEMS[id].price};
    save(); refreshBinds(); },
  dq(el){ const v=el.value.trim(), ln=S.draft.lines[el.dataset.id]; if (!ln) return; if (!/^\d{1,4}$/.test(v) || +v<1){ el.classList.add('bad'); return; } el.classList.remove('bad'); ln.qty=+v; save(); refreshBinds(); },
  dp(el){ const k=parseRub(el.value), ln=S.draft.lines[el.dataset.id]; if (!ln) return; if (k==null){ el.classList.add('bad'); return; } el.classList.remove('bad'); ln.price=k; save(); refreshBinds(); },
  df(el){ const f=el.dataset.f, d=S.draft;
    if (f==='delivery'){ const v=el.value.trim(), k = v===''?0:parseRub(v); if (k==null){ el.classList.add('bad'); return; } el.classList.remove('bad'); d.delivery=k; }
    else { d[f]=el.value; const bad = (f==='supplier'||f==='no') ? !el.value.trim() : f==='date' ? !/^\d{4}-\d{2}-\d{2}$/.test(el.value) : false; el.classList.toggle('bad', bad); }
    save(); refreshBinds(); },
  contact(el){ S.pay.contact=el.value; if (ui.contactErr){ el.classList.remove('bad'); } save(); },
  cashIn(el){ ui.modal.raw=el.value; el.classList.remove('bad'); refreshBinds(); },
  factIn(el){ ui.modal.raw=el.value; el.classList.remove('bad'); refreshBinds(); }
};

/* =========================================================
   Обработчики
   ========================================================= */
document.addEventListener('click', e=>{
  if (e.target.dataset && e.target.dataset.overlay){ const t=ui.modal&&ui.modal.type; if (t && t!=='card') A.closeModal(); return; }
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = A[el.dataset.a]; if (fn) fn(el, e);
});
document.addEventListener('input', e=>{ const el=e.target.closest('[data-i]'); if (el && INPUTS[el.dataset.i]) INPUTS[el.dataset.i](el); });
document.addEventListener('change', e=>{ const el=e.target; if (el.tagName==='SELECT' && el.dataset.i && INPUTS[el.dataset.i]) INPUTS[el.dataset.i](el); });
document.addEventListener('keydown', e=>{
  if (e.key==='Escape' && ui.modal && ui.modal.type!=='card'){ A.closeModal(); return; }
  if (e.key==='Enter'){
    const t = e.target;
    if (t.closest && t.closest('form[data-form="req"]') && t.tagName==='INPUT'){ e.preventDefault(); A.reqOk(); return; }
    if (t.id==='cashIn'){ e.preventDefault(); A.cashOk(); return; }
    if (t.id==='factIn'){ e.preventDefault(); A.openShiftFact(); return; }
  }
  /* PIN-клавиатура работает только после выбора профиля */
  if (S.screen==='login' && ui.pinUser && !ui.modal && !(e.target.tagName==='INPUT')){
    if (/^\d$/.test(e.key)) A.key({dataset:{k:e.key}});
    else if (e.key==='Backspace') A.del();
  }
});
