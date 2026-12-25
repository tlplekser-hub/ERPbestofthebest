'use strict';
/* ---------- склад ---------- */
const STOCK_MENU = [['supply','Поставка'],['writeoff','Списание'],['move','Перемещение'],['inv','Инвентаризация'],['rest','Остатки']];
function vStock(){
  let v = S.stockView; const d = S.draft;
  if (v==='supply' && !d) v = S.stockView = 'archive';
  if (v==='view' && !S.docs.find(x=>x.id===S.viewDoc)) v = S.stockView = 'archive';
  const step = v==='supply' ? d.step : null;
  const full = step==='items' || step==='doc' || v==='view';
  let back, title, plus=null, content;
  if (v==='home'){ back=['goPos','Главная']; title='Склад'; content=`<div class="placeholder"><div class="ph-ic raise">${I.chart}</div><b>Дашборд по остаткам</b><span>Раздел в разработке. Чтобы внести товарный документ, выберите «Поставка».</span></div>`; }
  else if (v==='archive'){ back=['stockHome','Склад']; title='Поставки · архив документов'; plus='stockMethod'; content=vArchive(); }
  else if (v==='method'){ back=['stockArchive','Поставки']; title='Новая поставка'; plus='stockMethod'; content=vMethod(); }
  else if (v==='view'){ back=['stockArchive','Поставки']; title='Документ поставки'; plus='stockMethod'; content=vDoc(S.docs.find(x=>x.id===S.viewDoc), true); }
  else if (step==='req'){ back=['stockMethod','Способ ввода']; title='Реквизиты ТСД'; plus='stockMethod'; content=vReq(d); }
  else if (step==='items'){ back=['toReq','Реквизиты']; title=docTitle(d); plus='newItemDev'; content=vItems(d); }
  else { back=['toItems','Товары']; title='Товарный документ'; plus='toItems'; content=vDoc(d,false); }
  const menu = `<nav class="stock-menu side-btns ${v==='home'?'':'d-only'}" aria-label="Склад">${STOCK_MENU.map(([id,n])=>`<button class="side-btn raise ${id==='supply'&&v!=='home'?'on':''}" data-a="${id==='supply'?'stockArchive':'dev'}" data-label="${n}">${n}</button>`).join('')}</nav>`;
  return `<div class="screen posx"><div class="pp-bg" aria-hidden="true">${KX_SPOTS}</div><div class="pp-frame kx-frame">
    ${vKxTop('stock')}
    <div class="pp-eyebrow kx-eyebrow">СКЛАД · ${esc(title).toUpperCase()}</div>
    <section class="kx-panel kx-pad">
    <div class="panel-head">
      <button class="back raise" data-a="${back[0]}">${I.left}<span>${back[1]}</span></button>
      <div class="ph-title">${esc(title)}</div>
      <div class="ph-act">
        ${plus?`<button class="icon-btn raise" data-a="${plus}" aria-label="Добавить">${I.plus}</button><button class="icon-btn raise" data-a="stockMore" aria-label="Ещё">${I.dots}</button>`:''}
        ${v!=='home'?`<button class="icon-btn raise" data-a="goPos" aria-label="На главную">${I.home}</button>`:''}
      </div>
    </div>
    <div class="stock-grid ${full?'full':''}">${full?'':menu}<div class="stock-content" data-keep="stock-${v}-${step||''}">${content}</div></div>
    </section></div></div>`;
}
function vArchive(){
  const d = S.draft;
  const banner = d ? `<div class="banner raise"><div><b>Незавершённый документ</b><span>${d.supplier&&d.no?esc(docTitle(d)):'Реквизиты ещё не заполнены'}</span></div><button class="btn ghost sm" data-a="dropDraftAsk">Удалить</button><button class="btn primary sm" data-a="resumeDraft">Продолжить</button></div>` : '';
  return `${banner}<div class="docs">${S.docs.map(doc=>{
      const tot = doc.seed ? null : calcDoc(doc.lines, doc.delivery).total;
      return `<button class="doc-tile ${ui.newDoc===doc.id?'new':''}" data-a="openDoc" data-id="${doc.id}"><span class="doc-ic raise">${I.doc}</span><span>${esc(docLabel(doc))}</span>${tot!=null?`<span class="doc-sum">${rub(tot)}</span>`:''}</button>`;
    }).join('')}</div>`;
}
function vMethod(){
  const m = [['Сканировать',I.camera,'dev'],['ЭДО',I.edo,'dev'],['Дублировать',I.copy,'dev'],['Вручную',I.pencil,'manual']];
  return `<div class="methods4">${m.map(([n,ic,a])=>`<button class="mth ${a==='manual'?'main':''}" data-a="${a}" data-label="${n}"><span class="mth-ic raise">${ic}</span><span>${n}</span></button>`).join('')}</div>`;
}
function vReq(d){
  const e = ui.reqErr || {};
  const delVal = d.deliveryRaw!=null ? d.deliveryRaw : (d.delivery!=null ? kopToInput(d.delivery) : '');
  const sups = [...new Set(['ИП Иванов И.П.', ...S.docs.map(x=>x.supplier)])];
  return `<form class="form-card raise" data-form="req" novalidate onsubmit="return false">
    <h3>Реквизиты ТСД</h3>
    <div class="field"><label for="f-sup">Поставщик</label><input id="f-sup" name="supplier" class="inp ${e.supplier?'bad':''}" value="${esc(d.supplier)}" list="sup-list" autocomplete="off" placeholder="Например, ИП Иванов И.П.">${e.supplier?`<div class="err">${e.supplier}</div>`:''}</div>
    <datalist id="sup-list">${sups.map(s=>`<option value="${esc(s)}">`).join('')}</datalist>
    <div class="grid2">
      <div class="field"><label for="f-date">Дата</label><input id="f-date" name="date" type="date" class="inp ${e.date?'bad':''}" value="${esc(d.date)}">${e.date?`<div class="err">${e.date}</div>`:''}</div>
      <div class="field"><label for="f-no">№ док-та</label><input id="f-no" name="no" class="inp ${e.no?'bad':''}" value="${esc(d.no)}" autocomplete="off" placeholder="123">${e.no?`<div class="err">${e.no}</div>`:''}</div>
      <div class="field"><label for="f-wh">Склад</label><select id="f-wh" name="wh" class="inp">${WAREHOUSES.map(w=>`<option ${w===d.wh?'selected':''}>${w}</option>`).join('')}</select></div>
      <div class="field"><label for="f-del">Цена доставки, ₽</label><input id="f-del" name="delivery" class="inp ${e.delivery?'bad':''}" inputmode="decimal" value="${esc(delVal)}" autocomplete="off" placeholder="0">${e.delivery?`<div class="err">${e.delivery}</div>`:''}</div>
    </div>
    <div class="form-actions"><button type="button" class="btn ghost sm" data-a="fillDemo">Заполнить как в макете</button><button type="button" class="ok-circle" data-a="reqOk" aria-label="ОК, перейти к товарам">ОК</button></div>
  </form>`;
}
function groupCount(gid, d){ return Object.keys(d.lines).filter(id=>ITEMS[id]&&ITEMS[id].group===gid).length; }
function typeCount(t, d){ return Object.keys(d.lines).filter(id=>ITEMS[id]&&ITEMS[id].type===t).length; }
const badge = (n,key) => `<span class="cnt" data-b="${key}" ${n?'':'hidden'}>${n||''}</span>`;
function stepper(id,q,kind,min){
  return `<div class="stp"><button class="raise" data-a="${kind}" data-id="${id}" data-d="-1" aria-label="Уменьшить" ${q<=min?'disabled':''}>−</button><input class="qty-in" inputmode="numeric" value="${q}" data-i="${kind}" data-id="${id}" aria-label="Количество"><button class="raise" data-a="${kind}" data-id="${id}" data-d="1" aria-label="Увеличить">+</button></div>`;
}
function vItems(d){
  const nav = d.nav || (d.nav={level:'root',type:null,group:null});
  const c = calcDoc(draftLines(d), d.delivery);
  let left;
  if (nav.level==='root'){
    left = `<div class="coll-title">Категория</div><div class="coll-h">По типу</div>
      ${['dish','ingr'].map(t=>`<button class="coll-btn sub" data-a="navType" data-t="${t}"><span>${SUPPLY[t].label}</span>${badge(typeCount(t,d),'tb:'+t)}</button>`).join('')}
      ${['По поставщику','По категории','Избранное','Недавнее'].map(n=>`<button class="coll-btn" data-a="dev" data-label="Подборка «${n}»">${n}</button>`).join('')}`;
  } else {
    const T = SUPPLY[nav.type];
    left = `<button class="coll-back" data-a="navRoot">${I.left}Категория</button><div class="coll-title">${T.title}</div>
      ${T.groups.map(g=>g.parent?`<div class="coll-h">${g.name}</div>`:`<button class="coll-btn ${g.sub?'sub':''} ${nav.group===g.id?'on':''}" data-a="navGroup" data-g="${g.id}" aria-pressed="${nav.group===g.id}"><span>${g.name}</span>${badge(groupCount(g.id,d),'gb:'+g.id)}</button>`).join('')}`;
  }
  let right;
  const g = nav.group && GROUPS[nav.group];
  if (g){
    right = `<div class="grp-h">${g.name} ${badge(groupCount(g.id,d),'gb:'+g.id)}</div>
      <table class="tbl it-tbl"><thead><tr><th>Наименование</th><th>кол-во</th><th>ед.изм</th><th class="num">цена</th><th>НДС</th><th class="num">сумма</th></tr></thead><tbody>
      ${g.items.map(([id])=>{ const it=ITEMS[id], ln=d.lines[id], q=ln?ln.qty:0, pr=ln?ln.price:it.price;
        return `<tr data-row="${id}" class="${q?'has':''}">
          <td class="c-name"><button class="nm" data-a="addItem" data-id="${id}">${esc(it.name)}</button><span class="meta m-only">${it.unit} · ${rub(pr)} · НДС 0%</span></td>
          <td class="c-qty">${stepper(id,q,'iq',0)}</td>
          <td class="c-unit">${it.unit}</td><td class="c-price num">${rub(pr)}</td><td class="c-vat">0%</td>
          <td class="c-sum num" data-b="isum:${id}">${q?rub(pr*q):'—'}</td></tr>`; }).join('')}
      </tbody></table>`;
  } else {
    right = `<div class="grp-h">Наименование</div><div class="hint-empty">${nav.level==='root'?'Слева выберите подборку товара/ингредиента':'Выберите группу слева. Товар добавляется одним нажатием на название.'}</div>`;
  }
  return `<div class="supply">
    <div class="items-grid">
      <div class="box-p items-side" data-keep="side-${nav.level}-${nav.type||''}">${left}</div>
      <div class="box-p items-main" data-keep="grp-${nav.group||''}">${right}</div>
    </div>
    <div class="items-foot raise"><div class="tt">Итого: <b data-b="cnt">${c.qty}</b> <span data-b="cntw">${plural(c.qty,'позиция','позиции','позиций')}</span> <b class="big" data-b="goods">${rub(c.goods)}</b></div><button class="btn primary big" data-a="toDoc" ${c.qty?'':'disabled'}>Далее</button></div>
  </div>`;
}
function vDoc(d, ro){
  const lines = ro ? d.lines : draftLines(d);
  const c = calcDoc(lines, d.delivery||0);
  const f = (key,label,val,cls,extra='') => ro
    ? `<div class="field ${cls||''}"><label>${label}</label><div class="req-ro raise">${esc(val)}</div></div>`
    : `<div class="field ${cls||''}"><label for="df-${key}">${label}</label>${extra||`<input id="df-${key}" class="inp" data-i="df" data-f="${key}" value="${esc(val)}" autocomplete="off">`}</div>`;
  const reqs = `<div class="req-row">
    ${f('supplier','поставщик',d.supplier,'f-sup')}
    ${f('no','№ док-та', ro? 'ТН № '+d.no : d.no)}
    ${f('date','дата', ro? fmtDate(d.date) : d.date, '', ro?'':`<input id="df-date" type="date" class="inp" data-i="df" data-f="date" value="${esc(d.date)}">`)}
    ${f('wh','склад', d.wh, '', ro?'':`<select id="df-wh" class="inp" data-i="df" data-f="wh">${WAREHOUSES.map(w=>`<option ${w===d.wh?'selected':''}>${w}</option>`).join('')}</select>`)}
    ${f('delivery','цена доставки', ro? rub(d.delivery||0) : kopToInput(d.delivery||0), '', ro?'':`<input id="df-delivery" class="inp" inputmode="decimal" data-i="df" data-f="delivery" value="${kopToInput(d.delivery||0)}" autocomplete="off">`)}
  </div>`;
  const rows = c.rows.map(l=>`<tr data-row="${l.id}" class="has">
    <td class="c-name"><b>${esc(l.name)}</b><span class="meta m-only">${l.unit} · НДС 0%</span></td>
    <td class="c-qty" ${ro?'data-l="кол-во"':''}>${ro? `${l.qty} ${l.unit}` : stepper(l.id,l.qty,'dq',1)}</td>
    <td class="c-unit">${l.unit}</td>
    <td class="c-price num" data-l="цена">${ro? rub(l.price) : `<div class="money-in"><input class="inp sm" inputmode="decimal" value="${kopToInput(l.price)}" data-i="dp" data-id="${l.id}" aria-label="Цена: ${esc(l.name)}"><span>₽</span></div>`}</td>
    <td class="c-vat">0%</td>
    <td class="c-sum num" data-l="сумма" data-b="sum:${l.id}">${rub(l.sum)}</td>
    <td class="c-share num" data-l="+ доставка" data-b="share:${l.id}">${rub(l.share)}</td>
    <td class="c-total num" data-l="сумма с доставкой" data-b="tot:${l.id}">${rub(l.total)}</td>
    ${ro?'':`<td class="c-del"><button class="icon-btn raise" data-a="delLine" data-id="${l.id}" aria-label="Удалить строку: ${esc(l.name)}">${I.trash}</button></td>`}
  </tr>`).join('');
  return `<div class="supply ${ro?'':'doc'}">
    ${ro?`<div class="doc-title-line">${esc(docTitle(d))} · внёс(ла): ${esc(d.by||'—')}</div>`:''}
    ${reqs}
    <div class="tbl-wrap"><table class="tbl doc-tbl"><thead><tr><th>Наименование</th><th>кол-во</th><th>ед.изм</th><th class="num">цена</th><th>НДС</th><th class="num">сумма</th><th class="num">+ доставка</th><th class="num">сумма с доставкой</th>${ro?'':'<th></th>'}</tr></thead><tbody>${rows||`<tr><td colspan="9" class="hint-empty">Нет строк</td></tr>`}</tbody></table></div>
    <div class="doc-pill raise" data-b="dpill">${c.qty} ${plural(c.qty,'позиция','позиции','позиций')} на ${rub(c.goods)}</div>
    <div class="doc-note" data-b="dnote">${delivNote(c)}</div>
    <div class="doc-foot"><div class="doc-total">Итого: <b data-b="dtotal">${rub(c.total)}</b></div>${ro?`<button class="btn ghost" data-a="stockArchive">К архиву</button>`:`<button class="btn primary big" data-a="saveDoc">сохранить</button>`}</div>
  </div>`;
}
