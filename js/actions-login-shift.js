'use strict';
Object.assign(A, {
  /* вход */
  pickUser(el){ ui.pinUser=el.dataset.id; ui.pin=''; ui.pinMsg=''; ui.pinErr=false; ui.passIn=true; render(); setTimeout(()=>{ui.passIn=false},600); },
  demoInfo(){ ui.demoHint=!ui.demoHint; render(); },
  key(el){
    if (!ui.pinUser){ ui.pinMsg='Сначала выберите профиль'; ui.pinErr=true; ui.shake=true; render(); return; }
    if (ui.pin.length>=4) return;
    ui.pin += el.dataset.k; ui.pinErr=false; ui.pinMsg='';
    if (ui.pin.length===4){
      if (ui.pin===PIN){ S.user=ui.pinUser; S.screen='pos'; ui.pin=''; ui.pinUser=null; save(); render(); toast(`Здравствуйте, ${userName()}!`); return; }
      ui.pin=''; ui.pinErr=true; ui.shake=true; ui.pinMsg='Неверный PIN. Демо-PIN: 1111';
    }
    render();
  },
  del(){ ui.pin=ui.pin.slice(0,-1); ui.pinErr=false; ui.pinMsg=''; render(); },
  userMenu(){ ui.modal={type:'userMenu'}; renderModal(); },
  logout(){ S.user=null; S.screen='login'; ui.modal=null; ui.sheet=false; save(); render(); },
  askReset(){ ui.modal={type:'confirm', title:'Сбросить демо?', text:'Смена, выручка, заказы и поставки вернутся к исходным данным из макета.', ok:'Сбросить', act:'doReset', danger:true}; renderModal(); },
  doReset(){ clearTimers(); try{ localStorage.removeItem(LS_KEY); }catch(e){} S=initialState(); Object.assign(ui,{pin:'',pinUser:null,pinMsg:'',pinErr:false,modal:null,sheet:false,reqErr:null,contactErr:'',newDoc:null}); render(); toast('Демо сброшено'); },
  closeModal(){ const t = ui.modal && ui.modal.type; clearTimers(); ui.modal=null; (t==='cashCheck') ? render() : renderModal(); },
  /* навигация */
  goPos(){ go('pos'); },
  goShift(){ if (S.screen==='pay' && S.pay && S.pay.done) S.pay=null; go('shift'); },
  goStock(){ if (S.screen==='pay' && S.pay && S.pay.done) S.pay=null; S.stockView='home'; go('stock'); },
  sheet(){ ui.sheet=!ui.sheet; document.querySelector('.posx')?.classList.toggle('sheet-open', ui.sheet); },
  /* смена */
  openShiftAsk(){ ui.modal={type:'cashCheck'}; renderModal(); },
  cashMismatch(){ ui.modal={type:'cashCheck', mode:'mismatch', raw:''}; renderModal(); setTimeout(()=>document.getElementById('factIn')?.focus(),50); },
  cashCheckBack(){ ui.modal={type:'cashCheck'}; renderModal(); },
  openShift(){ openShift(null); },
  openShiftFact(){
    const k = parseRub(ui.modal.raw);
    if (k==null){ const e=document.querySelector('[data-b="factErr"]'); if(e) e.textContent='Введите фактическую сумму цифрами'; document.getElementById('factIn')?.classList.add('bad'); return; }
    openShift(k);
  },
  closeShiftDev(){ toast('«Закрытие смены» — в разработке'); render(); }
});

function openShift(fact){
  const sh = S.shift;
  sh.discrepancy = (fact!=null && fact!==sh.cash) ? fact-sh.cash : null;
  if (fact!=null) sh.cash = fact;
  sh.open = true; sh.openedAt = Date.now(); sh.openedBy = userName();
  for (const s of DEMO_SALES){ sh.sales[s.m]+=s.t; if (s.m==='cash') sh.cash+=s.t; sh.checks.push({no:s.no, method:s.m, total:s.t, demo:true, at:Date.now()}); }
  ui.modal=null; save(); render(); toast('Смена открыта');
}
