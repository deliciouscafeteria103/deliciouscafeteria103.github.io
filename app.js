let DB=null;
try{if(!/^PASTE/.test(FIREBASE_CONFIG.apiKey)){firebase.initializeApp(FIREBASE_CONFIG);DB=firebase.firestore();}}catch(e){console.error(e);}
const UPI_ID='yourname@upi';          // <-- PUT YOUR REAL UPI ID HERE
const PAYEE='Delicious Cafeteria';
// UPI option stays hidden until a real UPI_ID is set above
if(/yourname@/.test(UPI_ID)){const u=document.querySelector('input[name=pay][value=upi]');u.parentElement.style.display='none';document.querySelector('input[name=pay][value=cash]').checked=true;document.getElementById('pm').style.gridTemplateColumns='1fr';}
const CH=[['With cheese slice',20]];
// Menu data: [name, price | [prices per size], {x: extras override}]
const MENU=[
{n:'Burger',e:'🍔',x:CH,i:[['Classic Burger',70],['Peri Peri Burger',70],['Punjabi Tadka Burger',100],['Double Tikki Burger',100],['Mexican King Burger',100],['Royal Paneer Burger',130],['Cheese Lava Burger',130]]},
{n:'Pizza',e:'🍕',v:['Small','Medium'],x:[['Double cheese',40]],i:[['Margherita Pizza',[100,150]],['Hindustani Margherita Pizza',[120,160]],['Corn & Capsicum Pizza',[130,170]],['Capsicum & Onion Cheese Pizza',[140,190]],['Jalapeno & Onion Cheese Pizza',[150,230]],['Veg Exotica Pizza',[180,260]],['Paneer Peri Peri Pizza',[190,280]],['Paneer Makhani Pizza',[200,300]],['Four Cheese Pizza',[230,330]]]},
{n:'Grilled Sandwich',e:'🥪',x:[['With cheese slice',30]],i:[['Veg Grilled Sandwich',100],['Veg Mexican Sandwich',130],['Veg Paneer Toofani Sandwich',150],['Nutella Chocolate Sandwich',100]]},
{n:'Sandwich Non Grilled',e:'🥪',x:[['With cheese slice',30]],i:[['Bread Butter',100],['Veg Sandwich',130],['Cheese Chutney',150],['Veg Global Sandwich',100],['Nutella Sandwich',null]]},
{n:'Garlic Bread',e:'🧄',x:[['With cheese',30]],i:[['Cheese Garlic Bread',80],['Cheese Chilly Garlic Bread',90],['Paneer Makhani Garlic Bread',110]]},
{n:'French Fries',e:'🍟',x:[['With cheese slice',40]],i:[['Salted French Fries',80],['Peri Peri Fries (With Cheese Dip)',100],['Italian Loaded Fries',140,{x:[]}],['Rocking Sizzling Fries',150,{x:[]}]]},
{n:'Momos Mania',e:'🥟',x:[['With cheese',30]],i:[['Classic Mix Veg Fried Momos (6 Pcs)',80],['Maggie Momos (6 Pcs)',90],['Cheese Corn Momos (6 Pcs)',110],['Cheese Paneer Momos (6 Pcs)',110],['Kurkure Veg Momos (6 Pcs)',120],['Kurkure Paneer Momos (6 Pcs)',140]]},
{n:'Grilled Wrap',e:'🌯',x:[['With cheese',30]],i:[['Spring Roll (2 Pcs.)',50,{x:[['With cheese',15]]}],['Cranchi Spring Roll (2 Pcs)',70,{x:[['With cheese',15]]}],['Classic Veg Wrap',100],['Mexican Salsa Wrap',120],['Italian Club Wrap',130],['Spicy Paneer Wrap',140]]},
{n:'Pasta',e:'🍝',x:[['With cheese',40]],i:[['Red Sauce Pasta',100],['White Sauce Pasta',110],['Peri Peri Pasta',120]]},
{n:'Maggie',e:'🍜',x:[['Add cheese',20],['Add butter',10]],i:[['Double Masala Maggie',50],['Masala Makhani Maggie',70],['Veg Masala Maggie',80],['Cheese Chatori Maggie',100]]},
{n:'Sweet Corn',e:'🌽',x:[['With cheese',20]],i:[['Salted Sweet Corn',60],['Peri Peri Sweet Corn',80],['Makhani Marinated Sweet Corn',100]]},
{n:'Snacks',e:'🍘',x:[],i:[['Potato Popcorn (16 pcs)',50],['Potato Cheese shots (5 pcs)',50],['Chilly Garlic Potato shots (10pcs)',60],['Crispy Veggie Fingers (5pcs)',60]]},
{n:"Let's Nacho",e:'🌮',x:[],i:[['Nachos Chips With Cheese Dip',70],['Cheesy Delight Nachos',120],['Cheese Exotic Loaded Nachos',140]]},
{n:'Sabudana Khichadi / Wadaa',e:'🍛',x:[],i:[['Sabudana Khichadi',80],['Sabudana Wadaa (4 pcs)',60]]},
{n:'Desserts',e:'🍨',x:[],i:[['Vanilla Ice Cream Scoop',40],['Chocolate Ice Cream Scoop',50],['Siziling Brownie',150],['Special Kulbad Chocolaty Mud Pie',200],['Choco Lava Cake',130],['Ice Cream Lassi',50]]},
{n:'Milk Shakes',e:'🥤',x:[['With ice cream',25]],i:[['Strawberry Shake',80],['Parle-G Shake (Childhood Favourite)',80],['Rich Chocolate Shake',90],['Oreo Chocolate Shake',100],['KitKat Chocolate Shake',110],['Brownie Blast Shake',120],['Nutella Shake',140]]},
{n:"Mojito's",e:'🍹',x:[],i:[['Surprise Mojito',50],['Spicy Devil Mojito',50],['Strawberry Mojito',50],['Tangy Mango Mojito',50],['Pineapple Unch Mojito',50],['Mary Litchi Mojito',50],['Mint Mojito',50],['Orange Cindrella Mojito',50],['Blue Heaven Mojito',50]]},
{n:'Cold Coffee',e:'🧋',x:[['With ice cream',25]],i:[['Premrim Cold Coffee',80],['Strong Cold Coffee',90],['Mocha Cold Coffee',100],['Choco Chips Thik Cold Coffee (With Ice Cream)',120,{x:[]}]]},
{n:'Hot',e:'☕',x:[],i:[['Masala Chai',20],['Hot Chocolate',30],['Green Tea',40],['Hot Coffee',30]]}
];
const NOTE={Maggie:'Add cheese ₹20 only · Add butter ₹10 only'};

// ---------- data & state ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ITEMS={};
MENU.forEach((c,ci)=>c.i.forEach((r,ri)=>{const id=ci+'-'+ri;ITEMS[id]={id,ci,name:r[0],p:Array.isArray(r[1])?r[1]:[r[1]],v:c.v||[],x:(r[2]&&r[2].x)||c.x};}));
const sel={};            // per-card selected size/extras
const cart=new Map();    // key -> {id,v,x,q}
const S=id=>sel[id]||(sel[id]={v:0,x:[]});
const key=(id,s)=>id+'|'+s.v+'|'+[...s.x].sort((a,b)=>a-b).join(',');
const unit=(it,s)=>it.p[s.v]+s.x.reduce((a,i)=>a+it.x[i][1],0);
function lineName(it,s){const t=[];if(it.v.length)t.push(it.v[s.v]);s.x.slice().sort((a,b)=>a-b).forEach(i=>t.push(it.x[i][0]));return it.name+(t.length?' ('+t.join(', ')+')':'');}
const totals=()=>{let q=0,t=0;cart.forEach(l=>{q+=l.q;t+=l.q*unit(ITEMS[l.id],l)});return{q,t}};

// ---------- table number ----------
let table=(new URLSearchParams(location.search).get('table')||'').trim();
const validTable=t=>/^\d{1,3}$/.test(t)&&+t>0;
if(!validTable(table))table='';
function showTable(){const b=$('#tblBadge');b.className='tbl';b.style.display=table?'inline-flex':'none';b.textContent=table?'🪑 Table '+table:'';$('#trow').innerHTML=table?'<b>🪑 Table '+table+'</b>':'';$('#trow').style.display=table?'flex':'none';}

// ---------- rendering ----------
function ctl(it){
  const s=S(it.id);
  if(it.p[0]==null)return '<div class="row"><span class="price" style="font-size:14px;color:var(--mut)">Price at counter</span><button class="add" disabled>ASK STAFF</button></div>';
  let h='';
  if(it.v.length)h+='<div class="chips">'+it.v.map((l,i)=>`<button class="chip${s.v===i?' on':''}" data-a="v" data-id="${it.id}" data-i="${i}">${l} ₹${it.p[i]}</button>`).join('')+'</div>';
  it.x.forEach((x,i)=>h+=`<label class="ext"><input type="checkbox" data-a="x" data-id="${it.id}" data-i="${i}" ${s.x.includes(i)?'checked':''}> ${x[0]} (+₹${x[1]})</label>`);
  const k=key(it.id,s),l=cart.get(k);
  h+=`<div class="row"><span class="price">₹${unit(it,s)}</span>`+(l?`<div class="qty"><button data-a="dec" data-k="${k}" aria-label="Decrease">−</button><b>${l.q}</b><button data-a="inc" data-k="${k}" aria-label="Increase">+</button></div>`:`<button class="add" data-a="add" data-id="${it.id}">ADD</button>`)+'</div>';
  return h;
}
function card(it,e){return `<article class="card" id="c${it.id}"><div class="body"><div class="name"><span class="em">${e}</span><span>${esc(it.name)}</span></div><div class="ctl" style="display:contents">${ctl(it)}</div></div></article>`;}
function renderMenu(){
  const q=$('#q').value.trim().toLowerCase();let shown=0;
  $('#menu').innerHTML=MENU.map((c,ci)=>{
    const its=Object.values(ITEMS).filter(i=>i.ci===ci&&(!q||i.name.toLowerCase().includes(q)||c.n.toLowerCase().includes(q)));
    shown+=its.length;if(!its.length)return '';
    return `<section id="s${ci}"><h2>${c.e} ${esc(c.n)}</h2>${NOTE[c.n]?`<div class="note">${NOTE[c.n]}</div>`:''}<div class="grid">${its.map(i=>card(i,c.e)).join('')}</div></section>`;}).join('');
  $('#none').style.display=shown?'none':'block';
}
function refresh(id){const el=document.querySelector('#c'+id+' .ctl');if(el)el.innerHTML=ctl(ITEMS[id]);updateCart();}
function updateCart(){
  const {q,t}=totals();
  $('#bar').classList.toggle('show',q>0);$('#bn').textContent=q+(q===1?' item':' items');$('#bt').textContent='Total ₹'+t;
  $('#ti').textContent=q;$('#gt').textContent='₹'+t;
  $('#lines').innerHTML=q?[...cart].map(([k,l])=>{const it=ITEMS[l.id],u=unit(it,l);return `<div class="line"><div class="t"><span>${esc(lineName(it,l))}</span><button data-a="rm" data-k="${k}" aria-label="Remove">🗑</button></div><div class="m"><div class="qty"><button data-a="dec" data-k="${k}">−</button><b>${l.q}</b><button data-a="inc" data-k="${k}">+</button></div><span>₹${u} × ${l.q} = <b>₹${u*l.q}</b></span></div></div>`}).join(''):'<div class="ce">🛒<br>Your cart is empty.<br>Add something delicious!</div>';
}

// ---------- cart actions ----------
function change(k,d){const l=cart.get(k);if(!l)return;l.q+=d;if(l.q<=0)cart.delete(k);refresh(l.id);}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  if(a==='v'){S(id).v=+b.dataset.i;refresh(id);}
  else if(a==='add'){const s=S(id),k=key(id,s);cart.set(k,{id,v:s.v,x:[...s.x],q:1});refresh(id);}
  else if(a==='inc')change(b.dataset.k,1);
  else if(a==='dec')change(b.dataset.k,-1);
  else if(a==='rm'){const l=cart.get(b.dataset.k);cart.delete(b.dataset.k);if(l)refresh(l.id);}
});
document.addEventListener('change',e=>{const b=e.target;if(b.dataset.a!=='x')return;const s=S(b.dataset.id),i=+b.dataset.i;s.x=b.checked?[...s.x,i]:s.x.filter(v=>v!==i);refresh(b.dataset.id);});

// ---------- drawer, search, nav ----------
function openCart(){$('#drawer').classList.add('show');$('#shade').classList.add('show');}
function closeCart(){$('#drawer').classList.remove('show');$('#shade').classList.remove('show');}
$('#openCart').onclick=openCart;$('#close').onclick=closeCart;$('#shade').onclick=()=>{closeCart();closePay();};
$('#q').addEventListener('input',renderMenu);
$('#nav').innerHTML=MENU.map((c,i)=>`<button data-s="${i}">${c.e} ${esc(c.n)}</button>`).join('');
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#q').value='';renderMenu();document.getElementById('s'+b.dataset.s).scrollIntoView({behavior:'smooth'});});
addEventListener('scroll',()=>{let cur=0;MENU.forEach((c,i)=>{const s=document.getElementById('s'+i);if(s&&s.getBoundingClientRect().top<120)cur=i;});document.querySelectorAll('#nav button').forEach((b,i)=>{const on=i===cur;b.classList.toggle('on',on);if(on&&!b._s){b._s=1;}});},{passive:true});

// ---------- toast ----------
let tt;function toast(m,t){const el=$('#toast');el.textContent=m;el.className='show '+t;clearTimeout(tt);tt=setTimeout(()=>el.className='',3800);}

// ---------- order + payment ----------
const payMode=()=>document.querySelector('input[name=pay]:checked').value;
const newOid=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(6));return 'DC'+[...r].map(x=>c[x%c.length]).join('');};
let oid='';
function sendOrder(mode,utr){
  if(!DB){toast('Ordering is not set up yet. Please call the staff.','err');return;}
  const items=[];cart.forEach(l=>{const it=ITEMS[l.id];items.push({name:lineName(it,l),q:l.q,price:unit(it,l)});});
  const {t}=totals();
  DB.collection('liveOrders').doc(oid).set({oid,table:+table,items,total:t,pay:mode,utr:utr||'',status:'new',createdAt:firebase.firestore.FieldValue.serverTimestamp()})
  .then(()=>{cart.clear();renderMenu();updateCart();closePay();closeCart();toast('Order placed! ✅ Order ID '+oid,'ok');track(oid);})
  .catch(()=>toast('Could not send the order. Check internet and try again.','err'));
}
function closePay(){$('#pay').classList.remove('show');$('#shade').classList.remove('show');}
function openPay(){
  const {t}=totals();oid=newOid();
  const link='upi://pay?pa='+encodeURIComponent(UPI_ID)+'&pn='+encodeURIComponent(PAYEE)+'&am='+t+'&cu=INR&tn='+encodeURIComponent('Order '+oid+' Table '+table);
  $('#payAmt').textContent='₹'+t;$('#payOid').textContent='Order ID: '+oid+' · Table '+table;
  $('#upiLink').href=link;$('#utr').value='';
  const qr=$('#qr');qr.innerHTML='';
  if(window.QRCode)new QRCode(qr,{text:link,width:180,height:180});
  $('#pay').classList.add('show');$('#shade').classList.add('show');
}
$('#wa').onclick=()=>{
  const {q}=totals();
  if(!q){toast('Your cart is empty. Please add items first.','err');return;}
  if(!validTable(table)){toast('Table not detected. Please scan the QR code placed on your table.','err');return;}
  if(payMode()==='cash'){oid=newOid();sendOrder('counter','');}
  else{if(/yourname@/.test(UPI_ID)){toast('UPI is not set up yet. Please choose Pay at Counter.','err');return;}openPay();}
};
$('#paid').onclick=()=>{
  const u=$('#utr').value.trim();
  if(u&&!/^\d{12}$/.test(u)){toast('UPI Ref must be 12 digits, or leave it empty.','err');return;}
  sendOrder('upi',u);
};
$('#payCancel').onclick=closePay;

// ---------- order status tracker ----------
let unsub=null;
const TT={new:'⏳ Pending – kitchen has your order',ready:'✅ Ready! Please collect / it will be served',done:'🎉 Completed – thank you!'};
function track(id){
  if(!DB)return;try{localStorage.setItem('dc_oid',id);}catch(e){}
  if(unsub)unsub();
  unsub=DB.collection('liveOrders').doc(id).onSnapshot(sn=>{const o=sn.data(),el=$('#track');
    if(!o){el.style.display='none';return;}
    el.className=o.status;el.style.display='flex';$('#trackTxt').textContent='Order '+id+' · '+(TT[o.status]||o.status);
    if(o.status==='done')try{localStorage.removeItem('dc_oid');}catch(e){}
  },()=>{});
}
$('#trackX').onclick=()=>{$('#track').style.display='none';if(unsub)unsub();try{localStorage.removeItem('dc_oid');}catch(e){}};
try{const k=localStorage.getItem('dc_oid');if(k)track(k);}catch(e){}

showTable();renderMenu();updateCart();
