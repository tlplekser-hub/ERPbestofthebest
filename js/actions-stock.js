'use strict';
Object.assign(A, {
  /* склад */
  stockHome(){ S.stockView='home'; save(); render(); },
  stockArchive(){ S.stockView='archive'; save(); render(); },
  stockMethod(){ S.stockView='method'; save(); render(); },
  manual(){ if (S.draft){ toast('Продолжаем незавершённый документ'); } else { S.draft=newDraft(); ui.reqErr=null; } S.stockView='supply'; save(); render(); },
  resumeDraft(){ S.stockView='supply'; save(); render(); },
  dropDraftAsk(){ ui.modal={type:'confirm', title:'Удалить незавершённый документ?', text:'Введённые реквизиты и товары будут удалены.', ok:'Удалить', act:'dropDraft', danger:true}; renderModal(); },
  dropDraft(){ S.draft=null; S.stockView='archive'; ui.modal=null; save(); render(); toast('Черновик удалён'); },
  stockMore(){ if (S.draft && S.stockView==='supply') A.dropDraftAsk(); else A.dev({dataset:{label:'Дополнительные действия'}}); },
  newItemDev(){ A.dev({dataset:{label:'Новый товар в справочнике'}}); },
  openDoc(el){ const doc=S.docs.find(x=>x.id===el.dataset.id); if (!doc) return;
    if (doc.seed){ toast('Просмотр документов из демо-архива — в разработке'); return; }
    S.viewDoc=doc.id; S.stockView='view'; save(); render(); },
  fillDemo(){ Object.assign(S.draft,{supplier:'ИП Иванов И.П.', no:'123', date:'2026-05-15', wh:'Основной склад', delivery:30000, deliveryRaw:'300'}); ui.reqErr=null; save(); render(); },
  reqOk(){
    const f = document.querySelector('form[data-form="req"]'); if (!f) return;
    const d = S.draft, val = n => f.elements[n].value;
    d.supplier = val('supplier').trim(); d.no = val('no').trim(); d.date = val('date'); d.wh = val('wh'); d.deliveryRaw = val('delivery');
    const raw = d.deliveryRaw.trim(), k = raw==='' ? 0 : parseRub(raw), e = {};
    if (d.supplier.length<2) e.supplier='Укажите поставщика';
    if (!d.no) e.no='Укажите номер документа';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) e.date='Укажите дату';
    if (k==null) e.delivery='Сумма цифрами, например 300 или 300,50';
    if (Object.keys(e).length){ ui.reqErr=e; save(); render(); return; }
    d.delivery = k; d.deliveryRaw = null; ui.reqErr=null; d.step='items'; save(); render();
  },
  toReq(){ S.draft.step='req'; S.stockView='supply'; save(); render(); },
  toItems(){ S.draft.step='items'; S.stockView='supply'; save(); render(); },
  navType(el){ S.draft.nav={level:'type', type:el.dataset.t, group:null}; save(); render(); },
  navRoot(){ S.draft.nav={level:'root', type:null, group:null}; save(); render(); },
  navGroup(el){ S.draft.nav.group=el.dataset.g; save(); render(); },
  addItem(el){ const id=el.dataset.id, ln=S.draft.lines[id]; if (ln) ln.qty++; else S.draft.lines[id]={qty:1, price:ITEMS[id].price}; save(); render(); },
  iq(el){ const id=el.dataset.id, ln=S.draft.lines[id], n=(ln?ln.qty:0)+(+el.dataset.d);
    if (n<=0) delete S.draft.lines[id]; else if (ln) ln.qty=Math.min(n,9999); else S.draft.lines[id]={qty:1, price:ITEMS[id].price};
    save(); render(); },
  dq(el){ const ln=S.draft.lines[el.dataset.id]; if(!ln) return; ln.qty=Math.max(1, Math.min(9999, ln.qty+(+el.dataset.d))); save(); render(); },
  delLine(el){ delete S.draft.lines[el.dataset.id]; save(); if (!Object.keys(S.draft.lines).length){ S.draft.step='items'; toast('Все строки удалены — выберите товары'); } render(); },
  toDoc(){ if (!Object.keys(S.draft.lines).length) return; S.draft.step='doc'; save(); render(); },
  saveDoc(){
    const d = S.draft;
    if (document.querySelector('.supply .bad')){ toast('Исправьте поля, выделенные красным'); return; }
    if (!d.supplier.trim() || !d.no.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)){ toast('Заполните поставщика, номер и дату'); return; }
    const lines = draftLines(d);
    if (!lines.length){ toast('В документе нет товаров'); return; }
    const doc = {id:'d'+uid(), supplier:d.supplier.trim(), no:d.no.trim(), date:d.date, wh:d.wh, delivery:d.delivery||0,
      lines:lines.map(l=>({id:l.id, name:l.name, unit:l.unit, price:l.price, qty:l.qty})), createdAt:Date.now(), by:userName()};
    S.docs.unshift(doc); S.draft=null; S.stockView='archive'; ui.newDoc=doc.id; save(); render();
    toast(`Документ «${docLabel(doc)}» сохранён в архив`);
  }
});
