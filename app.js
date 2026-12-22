'use strict';
const el=id=>document.getElementById(id);
const nav=[...document.querySelectorAll("nav button")];
const dayLength=86400000;
const reference=Date.UTC(2026,11,21)/dayLength;
const timeTR=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"numeric",day:"numeric"});
const months="Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
const shortMonths="Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara".split(" ");
const weekDays="Pzt Sal Çar Per Cum Cmt Paz".split(" ");
const calendar='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2"/></svg>';
const pictures=[
 '<circle cx="32" cy="32" r="32" fill="#fdf1d2"/><path d="M13 36a19 19 0 0 1 38 0" fill="#ffa838"/><path d="M10 37h44M17 43h30M25 49h14M32 7v5M12 16l4 4M52 16l-4 4" stroke="#a44920" stroke-width="3" stroke-linecap="round" fill="none"/>',
 '<circle cx="32" cy="32" r="32" fill="#e4f2df"/><path d="M33 34Q15 38 13 18Q34 14 33 34" fill="#63a461"/><path d="M34 30Q25 13 46 9Q52 27 34 30" fill="#287a54"/><circle cx="44" cy="29" r="9" fill="#ff9361"/><path d="M11 31H53Q50 47 38 49H26Q14 46 11 31" fill="#24745a"/><path d="M13 36h38" stroke="#8fdba8" stroke-width="2.5"/><rect x="23" y="49" width="18" height="3" rx="1.5" fill="#205b47"/>',
 '<circle cx="32" cy="32" r="32" fill="#e9eafa"/><path d="M30 10A22 22 0 1 0 54 37Q22 44 30 10" fill="#6161a0"/><path d="M46 11q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M35 27q0 4 4 5-4 1-4 5-1-4-5-5 4-1 5-5" fill="#e69b2a"/>',
 '<circle cx="32" cy="32" r="32" fill="#fceadd"/><path d="M32 25Q5 15 17 42Q24 56 32 50Q43 56 50 38Q55 15 32 25" fill="#ef8052"/><path d="M32 25Q29 12 45 12Q44 24 32 25" fill="#548658"/><path d="M32 24Q32 16 26 14" stroke="#78472e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M21 36q-1-6 4-7" stroke="#ffe2b8" stroke-width="3" fill="none" stroke-linecap="round"/>'
];
function turkeyDay(date=new Date()){
 const p=Object.fromEntries(timeTR.formatToParts(date).map(x=>[x.type,x.value]));
 return Date.UTC(+p.year,+p.month-1,+p.day)/dayLength;
}
const dateAt=n=>new Date(n*dayLength);
const mod=(n,m)=>((n%m)+m)%m;
function weekRange(n){
 const a=dateAt(n), b=dateAt(n+6);
 return a.getUTCDate()+(a.getUTCMonth()===b.getUTCMonth()?'':' '+shortMonths[a.getUTCMonth()])+'–'+b.getUTCDate()+' '+shortMonths[b.getUTCMonth()];
}
function dayName(n){
 const date=dateAt(n);
 return date.getUTCDate()+' '+months[date.getUTCMonth()]+' '+days[mod(n-reference,7)];
}
let current=turkeyDay(),selected=current,tab=0,hide=false,canSave=true;
const first=n=>n-mod(n-reference,28);
const monday=n=>n-mod(n-reference,7);
const weekOf=n=>Math.floor(mod(n-reference,28)/7);
const storeKey=()=> 'giztek-list-'+dateAt(monday(selected)).toISOString().slice(0,10);
const cache=new Map();
function checks(){
 const key=storeKey();
 if(!cache.has(key)){
  let list=[];
  try{ list=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(list))list=[] }catch{canSave=false}
  cache.set(key,new Set(list));
 }
 return cache.get(key)
}
function save(){try{localStorage.setItem(storeKey(),JSON.stringify([...checks()]))}catch{canSave=false}}
function buildButtons(parent,values,index,click){
 const p=el(parent);
 p.replaceChildren(...values.map(({name,html,now},i)=>{
  const b=document.createElement('button');
  b.innerHTML=html;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',i===index);
  if(now)b.setAttribute('aria-current','date');
  if(parent==='weeks')b.className='week';
  b.onclick=()=>{click(i);p.children[i].focus({preventScroll:true})};
  return b;
 }));
}
function switchTab(i){tab=i;hide=false;render();window.scrollTo(0,0)}
function goHome(){selected=current=turkeyDay();switchTab(0)}
nav.forEach((b,i)=>b.onclick=()=>switchTab(i));
el('shopgo').onclick=()=>switchTab(1);
document.querySelectorAll('#now,[data-home]').forEach(b=>b.onclick=goHome);
function menu(){
 const week=weeks[weekOf(selected)],day=mod(selected-reference,7);
 el('today').textContent=dayName(selected);
 el('now').innerHTML=calendar+(selected===current?'Bugün':'Bugüne dön');
 el('now').dataset.active=selected===current;
 buildButtons('days',weekDays.map((d,i)=>{
  const n=monday(selected)+i;
  return {name:dayName(n),html:d+'<strong>'+dateAt(n).getUTCDate()+'</strong>',now:n===current}
 }),day,i=>{selected=monday(selected)+i;menu()});
 el('batch').textContent=week.prep;
 el('foods').innerHTML=week.days[day].map((meal,i)=>{
   const items=meal.ingredients.map(x=>{
     const [name,qty]=x.split(' · ');
     return '<li><span>'+name+'</span><b>'+qty+'</b></li>'
   }).join('');
   return '<details class="block"><summary><svg viewBox="0 0 64 64" aria-hidden="true" class="art">'+pictures[i]+'</svg><span><span class="tag">'+labels[i]+'</span><span class="food">'+meal.name+'</span><span class="sub">'+meal.side+'</span></span></summary><div class="mealinfo"><strong>2 kişilik malzemeler</strong><ul>'+items+'</ul>'+(meal.tip?'<p>'+meal.tip+'</p>':'')+'<p class="hint">Bakliyat ve tahıllar kuru, et ve ayıklanmış balık çiğ olarak ölçülür.</p></div></details>'
 }).join('');
}
function update(){
 const boxes=[...el('shopping').querySelectorAll('input')],n=boxes.filter(b=>b.checked).length;
 el('bar').max=boxes.length;el('bar').value=n;
 el('score').textContent=n===boxes.length?'Liste tamamlandı':(boxes.length-n)+' ürün kaldı';
 el('hidebought').textContent=hide?'Hepsini göster':'Sadece eksikler';
 el('hidebought').setAttribute('aria-pressed',hide);
 el('reset').hidden=n===0;
 boxes.forEach(b=>b.parentElement.hidden=hide&&b.checked);
 document.querySelectorAll('.shopgroup').forEach(g=>g.hidden=!g.querySelector('label:not([hidden])'));
 el('memory').textContent=canSave?'İşaretler yalnızca bu tarayıcıda saklanır.':'İşaretler bu sayfa açıkken korunur.'
}
function shop(){
 const week=weekOf(selected),list=checks();
 el('shophead').textContent=(week+1)+'. hafta alışverişi';
 el('range').textContent=weekRange(monday(selected))+' · 2 kişi · Ara öğünler dahil';
 el('shopping').innerHTML=weeks[week].shop.map((q,i)=>'<section class="shopgroup"><h3>'+groups[i]+'</h3>'+q.map(x=>'<label class="buy"><input type="checkbox" data-key="'+x.k+'"><span>'+x.name+'</span><b>'+x.amt+'</b></label>').join('')+'</section>').join('');
 el('shopping').querySelectorAll('input').forEach(b=>{
  const k=b.dataset.key;b.checked=list.has(k);
  b.onchange=()=>{if(b.checked)list.add(k);else list.delete(k);save();update()}
 });
 update()
}
el('hidebought').onclick=()=>{hide=!hide;update()};
el('reset').onclick=()=>{if(confirm('Yalnızca seçili haftanın alışveriş işaretleri kaldırılsın mı?')){checks().clear();hide=false;save();shop()}};
function render(){
 const start=first(selected);
 buildButtons('weeks',weeks.map((_,i)=>{
   const name=(i+1)+'. hafta',dates=weekRange(start+i*7);
   return {name:name+', '+dates,html:name+'<small>'+dates+'</small>'}
 }),weekOf(selected),i=>{
   const n=start+i*7;
   selected=n===monday(current)?current:n;
   hide=false;if(tab===2)tab=0;render()
 });
 nav.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 ['menu','list','guide'].forEach((id,i)=>el(id).hidden=i!==tab);
 if(tab===0)menu();if(tab===1)shop()
}
function refreshDay(){
 const next=turkeyDay();
 if(next===current)return;
 current=next;
 if(tab===0){selected=current;render();window.scrollTo(0,0)}
}
window.addEventListener('pageshow',refreshDay);
window.addEventListener('focus',refreshDay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith('giztek-list-')){cache.clear();if(tab===1)shop()}});
setInterval(refreshDay,30000);
render();
