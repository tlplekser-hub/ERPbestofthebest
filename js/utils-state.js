'use strict';
/* =========================================================
   Утилиты
   ========================================================= */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grp = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
// Единый формат денег везде: 1234.00 (рубли.копейки, без пробелов и знака валюты). k — целые копейки.
function fmtMoney(k){ const neg=k<0; k=Math.abs(Math.round(k)); const r=Math.floor(k/100), c=k%100; return (neg?'−':'')+r+'.'+String(c).padStart(2,'0'); }
function rub(k){ return fmtMoney(k); }
function rubKop(k){ return fmtMoney(k); }
function rubWords(k){ return fmtMoney(k); }
function plural(n,one,few,many){ n=Math.abs(n)%100; const n1=n%10; if(n>10&&n<20) return many; if(n1>1&&n1<5) return few; if(n1===1) return one; return many; }
// "300", "300,5", "1 200.50" → копейки (целое) или null
function parseRub(str){
  str = String(str==null?'':str).trim().replace(/[\s\u00a0₽]/g,'').replace(',', '.');
  if (!/^\d{1,9}(\.\d{0,2})?$/.test(str)) return null;
  const [a,b=''] = str.split('.');
  return parseInt(a,10)*100 + parseInt((b+'00').slice(0,2),10);
}
function kopToInput(k){ return fmtMoney(k); }
function fmtDate(iso, short){ if(!iso) return ''; const [y,m,d]=iso.split('-'); return `${d}.${m}.${short?y.slice(2):y}`; }
function todayISO(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
const shortSup = s => String(s).trim().replace(/\s+[А-ЯЁA-Z]\.\s?[А-ЯЁA-Z]\.?$/,'');
const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const userObj = () => USERS.find(u=>u.id===S.user) || USERS[0];
const userName = () => userObj().name;

/* =========================================================
   Состояние (сохраняется в localStorage)
   ========================================================= */
function initialState(){
  return {
    v:1, user:null, screen:'pos',
    shift:{open:false, cash:START_CASH, openedAt:null, sales:{card:0,cash:0,sbp:0}, checks:[], discrepancy:null},
    orderNo:5, cart:[],
    docs: SEED_DOCS.map(d=>({...d})),
    draft:null, stockView:'home', viewDoc:null, pay:null
  };
}
// При каждом открытии страницы: экран входа, смена закрыта, чек пуст.
// Склад (документы поставок и черновик) сохраняется между запусками.
function freshSession(s){
  const f = initialState();
  return {...s, user:null, screen:'login', shift:f.shift, orderNo:f.orderNo, cart:[], pay:null};
}
function load(){
  try { const s = JSON.parse(localStorage.getItem(LS_KEY)||'null'); if (s && s.v===1) return freshSession(s); } catch(e){}
  return initialState();
}
function save(){ try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch(e){} }
let S = load();
const ui = {pin:'', pinUser:null, pinMsg:'', pinErr:false, shake:false, modal:null, sheet:false, cat:'coffee',
            reqErr:null, contactErr:'', newDoc:null, timers:[]};

/* =========================================================
   Расчёты
   ========================================================= */
const cartTotal = () => S.cart.reduce((s,l)=>s+l.price,0);
function cartGroups(cart=S.cart){
  const map = new Map();
  for (const l of cart){ if(!map.has(l.pid)) map.set(l.pid,{name:l.name,lines:[],total:0}); const g=map.get(l.pid); g.lines.push(l); g.total+=l.price; }
  return [...map.values()];
}
const drinkDesc = p => PARAMS.filter(x=>p[x.k]).map(x=>p[x.k]).join(', ').toLowerCase() || 'стандарт';
const paramsOf = pid => PARAMS.filter(x=>(PRODUCTS[pid]||{p:ALLP}).p.includes(x.k));

function draftLines(d){
  return Object.keys(d.lines).filter(id=>ITEMS[id]).map(id=>({...ITEMS[id], qty:d.lines[id].qty, price:d.lines[id].price})).sort((a,b)=>a.idx-b.idx);
}
// Доставка распределяется пропорционально количеству; доля строки округляется ВВЕРХ до рубля.
// Все суммы — целые копейки. Итог = сумма строк.
function calcDoc(lines, delivery){
  delivery = delivery||0;
  const qty = lines.reduce((s,l)=>s+l.qty,0);
  const goods = lines.reduce((s,l)=>s+l.price*l.qty,0);
  const den = qty*100;
  const rows = lines.map(l=>{
    const sum = l.price*l.qty;
    let share = 0;
    if (delivery>0 && qty>0){ const num = delivery*l.qty; share = Math.floor((num + den - 1)/den)*100; }
    return {...l, sum, share, total: sum+share};
  });
  const shares = rows.reduce((s,r)=>s+r.share,0);
  const total = rows.reduce((s,r)=>s+r.total,0);
  return {qty, goods, rows, shares, total, delivery};
}
function delivNote(c){
  if (!c.delivery) return 'Доставка не указана.';
  const diff = c.shares - c.delivery;
  return `Доставка ${rub(c.delivery)} распределена пропорционально количеству, доля каждой строки округлена вверх до рубля: всего ${rub(c.shares)}`+(diff>0?` (+${rub(diff)} за счёт округления).`:'.');
}
const docLabel = d => `${shortSup(d.supplier)} ${d.no} от ${fmtDate(d.date,true)}`;
const docTitle = d => `Поступление ТН № ${d.no} от ${fmtDate(d.date)} ${d.supplier}`;
