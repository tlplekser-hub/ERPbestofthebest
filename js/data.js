'use strict';
/* =========================================================
   Данные и константы
   ========================================================= */
const LS_KEY = 'coffee-pos-demo-v1';
const PIN = '1111';
const NB = ' ';
const CUP_PRICE = 40000;            // 400 ₽ в копейках — при любых параметрах
const DEFAULT_PRICE = 20000;        // 200 ₽ — если цены нет в макете
const START_CASH = 1754700;         // 17 547 ₽ 00 коп.

const USERS = [
  {id:'vasya', name:'Вася', av:'m1'},
  {id:'masha', name:'Маша', av:'f'},
  {id:'petya', name:'Петя', av:'m2'}
];
// Демо-чеки из макета (стр. 5): 1000 безнал, 250 нал, 500 СБП → выручка 1750, в кассе 17 797
const DEMO_SALES = [{no:2,m:'card',t:100000},{no:3,m:'cash',t:25000},{no:4,m:'sbp',t:50000}];
const METHODS = {cash:'Наличными', card:'Банковской картой', sbp:'СБП'};
const WAREHOUSES = ['Основной склад','Витрина','Морозильник'];
const SEED_DOCS = [
  ['ИП Иванов','736','2026-06-12'],['ООО Заря','123','2026-06-10'],['ИП Деревянко','787','2026-03-10'],
  ['ООО Прогресс','543','2026-05-11'],['ООО Прогресс','900','2026-05-08'],['ООО Фуся','587','2026-05-08']
].map((d,i)=>({id:'seed'+i, supplier:d[0], no:d[1], date:d[2], seed:true}));

const POS_CATS = [
  {id:'coffee',name:'Кофе'},{id:'tea',name:'Чай, какао'},{id:'cold',name:'Хол. напитки'},{id:'food',name:'Еда'},
  {id:'dessert',name:'Десерты'},{id:'addons',name:'Добавки'},{id:'retail',name:'Розница'}
];
const ALLP = ['format','volume','bean','milk'];
const CATALOG = {
  coffee:[
    {id:'espresso',name:'Эспрессо',price:32000,p:['format','bean'],img:'cup'},
    {id:'americano',name:'Американо',price:36000,p:['format','volume','bean'],img:'cup'},
    {id:'cappuccino',name:'Капучино',price:CUP_PRICE,p:ALLP,img:'cup'},
    {id:'latte',name:'Латте',price:37000,p:ALLP,img:'cup'},
    {id:'flatwhite',name:'Флэт-уайт',price:29000,p:ALLP,img:'cup'}
  ],
  tea:[
    {id:'tea',name:'Чай Ассам',price:31000,p:['format','volume'],img:'cup'},
    {id:'cocoa',name:'Какао',price:26000,p:['format','volume','milk'],img:'cup'}
  ],
  cold:[
    {id:'coldbrew',name:'Колд брю',price:27000,p:['format','volume','bean'],img:'glass'},
    {id:'lemonade',name:'Лимонад цитрусовый',price:29000,p:['format','volume'],img:'glass'}
  ],
  food:[
    {id:'croissant',name:'Круассан',price:19000,p:['format'],img:'bread'},
    {id:'sandwich',name:'Сэндвич с курицей',price:34000,p:['format'],img:'bread'}
  ],
  dessert:[
    {id:'cheesecake',name:'Чизкейк классический',price:32000,p:['format'],img:'cake'},
    {id:'brownie',name:'Брауни с орехом',price:24000,p:['format'],img:'cake'}
  ],
  addons:[
    {id:'shot',name:'Доп. шот эспрессо',price:7000,p:[],img:'plus'},
    {id:'syrup',name:'Сироп ванильный',price:5000,p:[],img:'plus'}
  ],
  retail:[
    {id:'beans250',name:'Зерно Кения 250 г',price:89000,p:[],img:'pack'},
    {id:'drip',name:'Дрип-пакет Кения',price:15000,p:[],img:'pack'}
  ]
};
const PRODUCTS = {}; for (const c of Object.keys(CATALOG)) for (const p of CATALOG[c]) PRODUCTS[p.id] = p;
const PARAMS = [
  {k:'format', label:'формат', opts:['здесь','с собой']},
  {k:'volume', label:'объем',  opts:['200 мл','300 мл','400 мл']},
  {k:'bean',   label:'зерно',  opts:['Бразилия','Кения','Декаф']},
  {k:'milk',   label:'молоко', opts:['Классика','Кокосовое','Миндальное']}
];

// Справочник для поставки. Цены из макета (стр. 13), остальное — 200 ₽.
const SUPPLY = {
  dish:{label:'Блюдо', title:'Блюда', groups:[
    {id:'g-coffee', name:'Кофе', items:[['drip-ke','Дрип-пакет Кения','шт'],['coldbrew','Колд брю 0,3 л','шт']]},
    {id:'g-tea', name:'Чай', items:[['tea-assam','Чай Ассам листовой 100 г','шт'],['matcha','Матча 50 г','шт']]},
    {id:'g-cold', name:'Хол. напитки', items:[['lemonade','Лимонад 0,33 л','шт'],['water','Вода питьевая 0,5 л','шт']]},
    {id:'g-dessert', name:'Десерты', parent:true},
    {id:'g-cakes', name:'Пирожные', sub:true, items:[
      ['cheesecake','Чизкейк классический','шт',10000],['napoleon','Наполеон с яблоком','шт'],
      ['brownie','Брауни с орехом','шт',20000],['praga','Прага','шт',15000],['esterhazy','Эстерхази','шт',30000]]},
    {id:'g-donuts', name:'Пончики', sub:true, items:[['donut-cl','Пончик классический','шт'],['donut-ch','Пончик шоколадный','шт']]},
    {id:'g-cookies', name:'Печенье и другое', sub:true, items:[['cookie-oat','Печенье овсяное','шт'],['macaron','Макарон ассорти','шт']]},
    {id:'g-food', name:'Еда', items:[['croissant','Круассан','шт'],['sandwich','Сэндвич с курицей','шт']]}
  ]},
  ingr:{label:'Ингредиент', title:'Ингредиенты', groups:[
    {id:'g-beans', name:'Кофейное зерно', items:[['bean-br','Зерно Бразилия','кг'],['bean-ke','Зерно Кения','кг'],['bean-dc','Зерно Декаф','кг']]},
    {id:'g-milk', name:'Молоко', items:[['milk-cl','Молоко Классика','л'],['milk-co','Молоко Кокосовое','л'],['milk-al','Молоко Миндальное','л']]},
    {id:'g-cups', name:'Стаканы', items:[['cup200','Стакан 200 мл','шт'],['cup300','Стакан 300 мл','шт'],['cup400','Стакан 400 мл','шт']]}
  ]}
};
const ITEMS = {}; let _idx = 0;
for (const t of Object.keys(SUPPLY)) for (const g of SUPPLY[t].groups) for (const it of (g.items||[])) {
  ITEMS[it[0]] = {id:it[0], name:it[1], unit:it[2], price:it[3]||DEFAULT_PRICE, group:g.id, type:t, idx:_idx++};
}
const GROUPS = {}; for (const t of Object.keys(SUPPLY)) for (const g of SUPPLY[t].groups) GROUPS[g.id] = {...g, type:t};

