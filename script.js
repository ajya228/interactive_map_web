const $=id=>document.getElementById(id);
const types={all:'Всё',desk:'Столы',pc:'Компьютеры',lap:'Ноутбуки',room:'Переговорные'};
const about={desk:'Рабочий стол с лампой и розеткой.',pc:'Стационарный компьютер с большим монитором.',lap:'Ноутбук на время визита, выдаётся на стойке.',room:'Переговорная с экраном и маркерной доской.'};
const seats=[];
const OX=[10,520,1030];
const add=(floor,id,type,name,x,y,w,h,label)=>seats.push({floor,id,type,name,x:x+OX[floor-1],y,w,h,label:label||id});
for(let i=0;i<12;i++){
  add(1,'С'+(i+1),'desk','Стол С'+(i+1),45+(i%3)*65,430+Math.floor(i/3)*68,46,30);
  add(1,'С'+(i+13),'desk','Стол С'+(i+13),272+(i%3)*54,430+Math.floor(i/3)*68,42,30);
  add(2,'К'+(i+1),'pc','Компьютер К'+(i+1),275+(i%2)*95,120+Math.floor(i/2)*55,52,34);
}
for(let i=0;i<10;i++)add(2,'Н'+(i+1),'lap','Ноутбук Н'+(i+1),42+(i%5)*39,450+Math.floor(i/5)*40,34,28);
[['R1','Чехов',6,30,392,210,180],['R2','Ахматова',4,30,590,210,130],['R3','Бродский',4],['R4','Гоголь',4],['R5','Блок',2],['R6','Цветаева',2],['R7','Довлатов',4]].forEach(([id,n,c,x,y,w,h],i)=>add(3,id,'room',`Переговорная «${n}», до ${c} человек`,x??326,y??106+(i-2)*100,w??108,h??88,n));

const rc=(x,y,w,h,c='f')=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const ln=(d,c='f')=>`<path class="${c}" d="${d}"/>`;
const ci=(x,y,r,c='f')=>`<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const tx=(x,y,t,c='cap')=>`<text class="${c}" x="${x}" y="${y}">${t}</text>`;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const table=(x,y)=>ci(x,y,20)+many(6,i=>ci(x+30*Math.cos(i*1.047),y+30*Math.sin(i*1.047),6));
const round=(x,y)=>ci(x,y,58,'t')+ci(x,y,16,'t')+many(14,i=>{const a=i*.39;return ln(`M${x+16*Math.cos(a)} ${y+16*Math.sin(a)}L${x+58*Math.cos(a)} ${y+58*Math.sin(a)}`)});
const shell=name=>ln('M250 20H440V900H20V380H250Z','w')+many(12,i=>rc(428,70+i*70,14,14,'col'))+many(7,i=>rc(16,420+i*70,14,14,'col'))+rc(262,30,70,62)+many(8,i=>ln(`M262 ${38+i*7}H332`))+ln('M297 92V36m-5 8l5-8 5 8')+tx(20,940,name,'floor');
const floors=[
  shell('1 этаж · читальный')+many(10,i=>rc(285,120+i*26,125,8))+tx(285,110,'Книжный фонд')+tx(45,410,'Тихий зал')+tx(272,410,'Открытый зал')+many(12,i=>ci(68+(i%3)*65,472+Math.floor(i/3)*68,8)+ci(293+(i%3)*54,472+Math.floor(i/3)*68,8))+many(6,i=>rc(50+i*34,730,9,130))+ln('M250 380V720','t')+ln('M250 760V900','t')+rc(315,894,60,12,'col')+ln('M315 900v-30a30 30 0 0 1 30 30M375 900v-30a30 30 0 0 0-30 30')+tx(320,860,'↑ Вход'),
  shell('2 этаж · технический')+tx(345,110,'Компьютеры')+tx(42,435,'Выдача ноутбуков')+ln('M35 540Q135 590 240 540','t')+round(135,660)+table(80,820)+table(190,820)+many(5,i=>rc(285,500+i*40,125,9))+ln('M320 900V740H440M320 793H440M320 846H440','t')+tx(348,725,'Санузлы'),
  shell('3 этаж · переговорные')+ln('M320 100H440M320 200H440M320 300H440M320 400H440M320 500H440M320 600H440','t')+ln('M320 100v35m0 35v65m0 35v65m0 35v65m0 35v65m0 35v35','t')+ln('M20 580H250M20 730H250V900','t')+table(80,820)+table(185,820)+table(345,690)+table(345,820)+tx(40,765,'Гостиная')
];

const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let filter='all',sel=null,mine=load('b67',[]),users=load('b67u',{}),blocked=load('b67b',[]),user=load('b67s',null);
if(user&&user!=='admin'&&!Object.hasOwn(users,user))user=null;
const save=()=>put('b67',mine);
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const now=new Date();
const date=$('date'),start=$('start'),dur=$('dur');
for(let h=9;h<22;h++)start.add(new Option(h+':00',h));
for(let h=1;h<=13;h++)dur.add(new Option(`${h} ${h===1?'час':h<5?'часа':'часов'}`,h));
dur.value=2;
date.min=date.value=iso(now);
if(now.getHours()>=21){const t=new Date(now.getTime()+864e5);date.min=date.value=iso(t);start.value=10}
else start.value=Math.max(9,now.getHours()+1);

const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function busy(id){
  const a=+start.value,b=a+ +dur.value;
  for(let h=a;h<b;h++)if(hash(date.value+id+h)%25===0)return true;
  return blocked.includes(id)||mine.some(m=>m.id===id&&m.date===date.value&&a<m.to&&b>m.from&&m.status!=='cancelled');
}
function problem(){
  const a=+start.value,b=a+ +dur.value,t=new Date();
  if(!date.value||date.value<iso(t))return'Выберите сегодняшнюю или будущую дату.';
  if(date.value===iso(t)&&a<=t.getHours())return'Это время уже прошло. Выберите начало позже.';
  if(b>22)return'Библиотека закрывается в 22:00. Сократите длительность или начните раньше.';
  return'';
}
function render(){
  const map=$('map');
  const bad=problem();
  if(sel&&busy(sel.id))sel=null;
  const focused=document.activeElement?.dataset?.id;
  map.innerHTML='<svg viewBox="0 0 1500 960"><defs><pattern id="h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#e4e5e7"/></pattern></defs>'+floors.map((f,i)=>`<g transform="translate(${OX[i]})">${f}</g>`).join('')+seats.map((s,i)=>{const taken=busy(s.id);return`<g class="seat${taken?' busy':''}${sel===s?' sel':''}${filter!=='all'&&filter!==s.type?' dim':''}" data-id="${s.id}" data-i="${i}" role="button" tabindex="${taken?-1:0}" aria-disabled="${taken}" aria-pressed="${sel===s}" aria-label="${s.name}, ${taken?'занято':'свободно'}">${rc(s.x,s.y,s.w,s.h,'')}${tx(s.x+s.w/2,s.y+s.h/2+5,s.label,'')}</g>`}).join('')+'</svg>';
  map.querySelectorAll('.seat:not(.busy)').forEach(el=>{
    el.onclick=()=>{sel=seats[el.dataset.i];render()};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}};
    if(el.dataset.id===focused)el.focus({preventScroll:true});
  });
  $('name').textContent=sel?sel.name:'Выберите место';
  $('info').textContent=bad||(sel?`${sel.floor} этаж. ${about[sel.type]} ${date.value.split('-').reverse().join('.')}, ${start.value}:00–${+start.value+ +dur.value}:00. ${rub(PRICE[sel.type]*+dur.value)}.`:'Нажмите на свободное место на схеме.');
  $('book').disabled=!sel||!!bad;
  $('book').textContent=user?'Забронировать':'Войти и забронировать';
  
}
for(const[k,v]of Object.entries(types)){
  const b=document.createElement('button');b.className='pill';b.textContent=v;b.setAttribute('aria-pressed',k===filter);
  b.onclick=()=>{filter=k;if(sel&&k!=='all'&&sel.type!==k)sel=null;[...$('filters').children].forEach(c=>c.setAttribute('aria-pressed',c===b));render()};
  $('filters').append(b);
}
$('book').onclick=()=>{
  if(!sel||problem()||busy(sel.id))return render();
  if(!user){location.hash='login';return}
  const m={user,id:sel.id,date:date.value,from:+start.value,to:+start.value+ +dur.value,uid:crypto.randomUUID().slice(0,8).toUpperCase(),status:'pending',created:Date.now()};
  m.price=cost(m);mine.push(m);save();sel=null;payId=m.uid;location.hash='pay';
};
[date,start,dur].forEach(e=>e.onchange=render);

let reg=false,fails=0,lockUntil=0;
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const say=t=>$('msg').textContent=t;
function setMode(v){
  reg=v;say('');$('pass').value=$('pass2').value='';$('pass2').hidden=!v;
  $('authTitle').textContent=v?'Регистрация':'Вход';
  $('enter').textContent=v?'Зарегистрироваться':'Войти';
  $('mode').textContent=v?'У меня есть аккаунт':'Создать аккаунт';
}
$('mode').onclick=()=>setMode(!reg);
$('enter').onclick=async()=>{
  const l=$('login').value.trim().toLowerCase(),p=$('pass').value;
  const wait=Math.ceil((lockUntil-Date.now())/1000);
  if(wait>0)return say(`Слишком много попыток. Подождите ${wait} с.`);
  if(reg){
    if(!/^[a-z0-9_]{3,20}$/.test(l))return say('Логин: 3–20 латинских букв, цифр или знаков _.');
    if(l==='admin'||Object.hasOwn(users,l))return say('Этот логин занят.');
    if(p.length<8||!/\p{L}/u.test(p)||!/\d/.test(p))return say('Пароль: от 8 символов, с буквой и цифрой.');
    if(p!==$('pass2').value)return say('Пароли не совпадают.');
    const salt=crypto.randomUUID();
    users[l]={salt,hash:await sha(salt+p)};put('b67u',users);
  }else{
    const u=Object.hasOwn(users,l)?users[l]:null;
    const ok=l==='admin'?p==='admin123':!!u&&await sha(u.salt+p)===u.hash;
    if(!ok){
      if(++fails>=5){fails=0;lockUntil=Date.now()+30000;return say('5 неудачных попыток. Вход закрыт на 30 с.')}
      return say(`Неверный логин или пароль. Осталось попыток: ${5-fails}.`);
    }
  }
  fails=0;user=l;put('b67s',user);setMode(false);$('login').value='';
  location.hash=l==='admin'?'admin':'home';
};
['login','pass','pass2'].forEach(id=>$(id).onkeydown=e=>{if(e.key==='Enter')$('enter').click()});
$('logout').onclick=()=>{user=null;put('b67s',null);sel=null;location.hash='home';route()};

function rows(id,items,empty){
  const ul=$(id);ul.innerHTML='';
  if(!items.length){const li=document.createElement('li');li.textContent=empty;ul.append(li)}
  items.forEach(([text,label,act])=>{
    const li=document.createElement('li'),t=document.createElement('span'),b=document.createElement('button');
    t.textContent=text;b.className='pill';b.textContent=label;b.onclick=()=>{act();renderAdmin()};
    li.append(t,b);ul.append(li);
  });
}
const title=id=>seats.find(s=>s.id===id).name;
function toggle(id){blocked=blocked.includes(id)?blocked.filter(x=>x!==id):[...blocked,id];put('b67b',blocked)}
function renderAdmin(){
  $('stats').textContent=`Броней: ${mine.length}. Выручка: ${rub(mine.reduce((a,m)=>a+(m.paidAt?m.price-(m.refund||0):0),0))}. Пользователей: ${Object.keys(users).length}. Закрытых мест: ${blocked.length}.`;
  rows('allList',mine.filter(m=>m.status!=='cancelled').map(m=>[`${m.user||'гость'}: ${title(m.id)}, ${when(m)}, ${m.status==='paid'?'оплачена':'ждёт оплаты'}`,'Отменить бронь',()=>cancel(m,true)]),'Активных броней нет.');
  rows('blockList',blocked.map(id=>[title(id),'Открыть',()=>toggle(id)]),'Все места открыты.');
  rows('userList',Object.keys(users).map(l=>[l,'Удалить аккаунт',()=>{delete users[l];put('b67u',users);mine=mine.filter(m=>m.user!==l);save()}]),'Зарегистрированных пользователей нет.');
}
seats.forEach(s=>$('place').add(new Option(s.name,s.id)));
$('block').onclick=()=>{toggle($('place').value);renderAdmin()};

const PRICE={desk:80,pc:120,lap:60,room:350};
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
const cost=m=>PRICE[seats.find(x=>x.id===m.id).type]*(m.to-m.from);
const at=(m,h)=>+new Date(`${m.date}T${String(h).padStart(2,'0')}:00`);
const when=m=>`${m.date.split('-').reverse().join('.')}, ${m.from}:00–${m.to}:00`;
let payId=null,paying=false;
function sweep(){
  mine.forEach(m=>{
    m.uid??=crypto.randomUUID().slice(0,8).toUpperCase();m.status??='pending';m.created??=Date.now();m.price??=cost(m);
    if(m.status==='pending'&&(Date.now()>m.created+9e5||Date.now()>at(m,m.to))){m.status='cancelled';m.note='не оплачена вовремя'}
  });save();
}
function cancel(m,full){
  if(m.status==='paid')m.refund=full||at(m,m.from)-Date.now()>=72e5?m.price:Math.round(m.price/2);
  m.status='cancelled';m.note=m.refund?`возврат ${rub(m.refund)}`:'отменена';save();
}
function renderCab(){
  const own=mine.filter(m=>m.user===user),now=Date.now();
  $('hello').textContent=`Здравствуйте, ${user}`;
  $('sum').textContent=`Оплачено за всё время: ${rub(own.reduce((a,m)=>a+(m.paidAt?m.price-(m.refund||0):0),0))}. Отмена за 2 часа и раньше возвращает всю сумму, позже — половину.`;
  $('pwBox').hidden=user==='admin';
  const box=$('groups');box.innerHTML='';
  [['Ждут оплаты',m=>m.status==='pending'],['Предстоящие',m=>m.status==='paid'&&at(m,m.to)>now],['История',m=>m.status==='cancelled'||m.status==='paid'&&at(m,m.to)<=now]].forEach(([name,test])=>{
    const h=document.createElement('h2'),ul=document.createElement('ul');h.textContent=name;box.append(h,ul);
    const items=own.filter(test);
    if(!items.length)ul.innerHTML='<li>Здесь пока пусто.</li>';
    items.forEach(m=>{
      const li=document.createElement('li'),t=document.createElement('span'),row=document.createElement('span');
      t.textContent=`${title(m.id)}, ${when(m)}, ${rub(m.price)}${m.note?', '+m.note:''}`;
      const btn=(text,fn)=>{const b=document.createElement('button');b.className='pill';b.textContent=text;b.onclick=fn;row.append(b,' ')};
      const open=()=>{payId=m.uid;location.hash='pay'};
      if(m.status==='pending')btn('Оплатить',open);
      if(m.status==='paid')btn('Чек',open);
      if(m.status!=='cancelled'&&at(m,m.from)>now)btn('Отменить бронь',()=>{cancel(m);renderCab()});
      li.append(t,row);ul.append(li);
    });
  });
}
function renderPay(){
  const m=mine.find(x=>x.uid===payId&&x.user===user);
  if(!m||m.status==='cancelled'){location.hash='cabinet';return}
  const done=m.status==='paid';
  $('payTitle').textContent=done?'Оплачено':'Оплата брони';
  $('payForm').hidden=done;$('payMsg').textContent='';
  const lines=[['Место',title(m.id)],['Время',when(m)],['Сумма',rub(m.price)]];
  if(done)lines.push(['Код для стойки',m.uid],['Способ',m.method],['Оплачено',new Date(m.paidAt).toLocaleString('ru-RU')]);
  $('bill').innerHTML='';
  lines.forEach(([k,v])=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');a.textContent=k;b.textContent=v;li.append(a,b);$('bill').append(li)});
  $('payBtn').textContent=`Оплатить ${rub(m.price)}`;tick();
}
function tick(){
  const m=mine.find(x=>x.uid===payId);if(!m||m.status!=='pending')return;
  const left=Math.max(0,Math.round((m.created+9e5-Date.now())/1000));
  $('timer').textContent=`Место держим ещё ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
}
$('payBtn').onclick=()=>{
  if(paying)return;paying=true;$('payBtn').disabled=true;$('payMsg').textContent='Проверяем платёж…';
  const id=payId,method=$('method').value;
  setTimeout(()=>{
    paying=false;$('payBtn').disabled=false;sweep();
    const m=mine.find(x=>x.uid===id);
    if(!m||m.status!=='pending')return route();
    if(method==='0002'){$('payMsg').textContent='Банк отклонил платёж. Выберите другой способ.';return}
    m.status='paid';m.paidAt=Date.now();m.method=method==='СБП'?method:'Карта •• '+method;save();
    if(location.hash==='#pay')renderPay();
  },1200);
};
$('pwSave').onclick=async()=>{
  const u=users[user],p=$('neu').value,say=t=>$('pwMsg').textContent=t;
  if(!u||await sha(u.salt+$('old').value)!==u.hash)return say('Текущий пароль неверный.');
  if(p.length<8||!/\p{L}/u.test(p)||!/\d/.test(p))return say('Новый пароль: от 8 символов, с буквой и цифрой.');
  u.hash=await sha(u.salt+p);put('b67u',users);$('old').value=$('neu').value='';say('Пароль изменён.');
};
setInterval(()=>{const h=location.hash;if(h!=='#pay'||paying)return;const m=mine.find(x=>x.uid===payId);if(m?.status==='pending'){sweep();m.status==='pending'?tick():route()}},1000);
function route(){
  sweep();
  let v=location.hash.slice(1);
  if(v==='admin'&&user!=='admin'||(v==='cabinet'||v==='pay')&&!user)v='login';
  const page={admin:'admin',login:'auth',cabinet:'cab',pay:'pay'}[v]||'home';
  ['home','auth','admin','cab','pay'].forEach(id=>$(id).hidden=id!==page);
  $('cabLink').hidden=!user;
  if(page==='cab')renderCab();
  if(page==='pay')renderPay();
  if(v!=='plan')scrollTo(0,0);
  $('adminLink').hidden=user!=='admin';
  $('loginLink').hidden=!!user;
  $('logout').hidden=!user;
  $('logout').textContent=`Выйти (${user})`;
  if(page==='admin')renderAdmin();
  if(page==='home')render();
}
addEventListener('hashchange',route);
route();
