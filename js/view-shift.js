'use strict';
/* ---------- смена ---------- */
function vSwipe(label, done, muted){
  return `<div class="swipe raise ${muted?'muted-swipe':''}" data-done="${done}"><div class="swipe-fill"></div><span class="swipe-label">${label}</span><span class="swipe-hint">Проведите вправо →</span><button class="knob" aria-label="${label}: проведите вправо">${I.right}</button></div>`;
}
function vShift(){
  const sh = S.shift;
  const side = [['Х-отчет','X-отчёт'],['Продажи','Продажи'],['Открыть денежный ящик','Денежный ящик'],['Фискальная информация','Фискальная информация']]
    .map(([n,l])=>`<button class="side-btn raise" data-a="dev" data-label="${l}">${n}</button>`).join('');
  let main;
  if (!sh.open){
    main = `<div class="clock"><div class="time" data-t="time"></div><div class="date" data-t="date"></div><div class="wd" data-t="wd"></div></div>
      <div style="margin-top:14px"><div class="cash-big">${rub(sh.cash)}</div><div class="muted">наличных в кассе</div></div>
      <div style="height:10px"></div>
      ${vSwipe('открыть смену','openShiftAsk')}
      <div class="note">Проведите кнопку вправо, чтобы открыть смену</div>`;
  } else {
    const s = sh.sales, rev = s.card+s.cash+s.sbp, demo = sh.checks.filter(c=>c.demo).length;
    main = `<div class="shift-top">
        <div class="clock-sm"><b data-t="time"></b><span data-t="date"></span><span data-t="wd"></span></div>
        <div class="shift-status"><b>Смена открыта</b><span data-t="elapsed"></span><span class="note">кассир: ${esc(sh.openedBy||userName())}</span></div>
      </div>
      <div><div class="rev">${rubKop(rev)}</div><div class="muted">Выручка за день · ${sh.checks.length} ${plural(sh.checks.length,'чек','чека','чеков')}</div></div>
      <div class="split3">
        <div class="split raise"><b>${rubKop(s.card)}</b><span>безналичные</span></div>
        <div class="split raise"><b>${rubKop(s.cash)}</b><span>наличные</span></div>
        <div class="split raise"><b>${rubKop(s.sbp)}</b><span>СБП</span></div>
      </div>
      <div class="cash-row">
        <div class="cv"><b>${rubKop(sh.cash)}</b><span>наличных в кассе</span></div>
        <button class="btn ghost sm" data-a="dev" data-label="Изъять">изъять</button>
        <button class="btn ghost sm" data-a="dev" data-label="Внести">внести</button>
      </div>
      ${sh.discrepancy?`<div class="note">Расхождение при открытии: ${rub(sh.discrepancy)}</div>`:''}
      ${demo?`<div class="note">В т.ч. ${demo} демо-чека из макета (стартовые данные)</div>`:''}
      ${vSwipe('закрыть смену','closeShiftDev',true)}
      <button class="btn primary" data-a="goPos">${I.home}Вернуться на главную</button>`;
  }
  return `<div class="screen posx"><div class="pp-bg" aria-hidden="true">${KX_SPOTS}</div><div class="pp-frame kx-frame">
    ${vKxTop('shift')}
    <div class="pp-eyebrow kx-eyebrow">СМЕНА${sh.open?' · ОТКРЫТА':' · НЕ ОТКРЫТА'}</div>
    <section class="kx-panel kx-pad">
      <div class="panel-head"><button class="back raise" data-a="goPos">${I.left}<span>Главная</span></button><div class="ph-title">Смена</div><div class="ph-act"></div></div>
      <div class="shift-grid"><div class="side-btns">${side}</div><div class="shift-main">${main}</div></div>
    </section></div></div>`;
}
