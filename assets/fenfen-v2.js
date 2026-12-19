(()=>{
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const speed=[[98,98,98,98,98,98,98,98],[880,270,450,180,105,320,520,350],[745,280,150,90,450,350,650,230],[710,370,260,270,550,410,355,420],[780,320,400,650,330,350,410,430],[400,155,150,130,170,130,180,280],[250,155,180,280,680,240,160,200],[170,150,255,230,250,155,165,165],[610,140,120,100,100,200,125,370],[550,140,145,120,710,235,250,350],[900,120,100,100,130,100,110,560],[470,140,160,140,165,850,260,210],[440,220,190,210,240,215,245,310],[360,220,240,460,410,115,340,410],[430,160,150,190,350,190,170,220],[200,140,145,160,200,160,145,150]];
const desk=document.querySelector('#fenfen-flip'), flip=document.getElementById('dyck-flip');
let stopped=false,busy=false;
function step(el,row,i){
 el.style.backgroundPosition=(100*i/7)+'% '+(100*row/15)+'%';
}
if(desk&&flip){
 const art=desk.firstElementChild;
 const tap=()=>{
  if(busy)return;
  if(motion.matches||stopped){flip.click();return}
  busy=true;
  let i=1;
  function frame(){
   if(i===8){step(art,8,0);busy=false;return}
   step(art,8,i);if(i===5)flip.click();
   setTimeout(frame,speed[8][i++])
  }
  frame();
 };
 desk.addEventListener('click',tap);
}
const card=document.getElementById('ff-scene');
if(!card)return;
const hero=card.querySelector('.ff-portrait'),caption=card.querySelector('.ff-note'),choices=Array.from(card.querySelectorAll('[data-pose]')),pause=card.querySelector('.ff-pause');
let selected=0,row=13,timeout;
stopped=motion.matches;
function loop(i=0){
 clearTimeout(timeout);step(hero,row,i);
 if(!stopped&&!document.hidden)timeout=setTimeout(()=>loop((i+1)%8),speed[row][i]);
}
function select(index){
 selected=index;
 const b=choices[index];row=+b.dataset.pose;
 choices.forEach(k=>k.setAttribute('aria-pressed',String(k===b)));
 caption.textContent=b.dataset.caption;
 card.dataset.place=row;
 loop(stopped?[3,5,4,4,4,4,3,2][index]:0);
}
function toggle(p){stopped=p;pause.setAttribute('aria-pressed',String(p));pause.textContent=p?'Play':'Pause';select(selected)}
choices.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
card.querySelector('.ff-next').addEventListener('click',()=>select((selected+1)%choices.length));
pause.addEventListener('click',()=>toggle(!stopped));
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timeout);else select(selected)});
motion.addEventListener?.('change',ev=>toggle(ev.matches));
toggle(stopped)
})();

// Fenfen's windowsill. Each row of the texture is one 8-frame action.
(()=>{
const yard=document.querySelector('#fenfen-sill');
if(!yard)return;
const sprites=[...yard.querySelectorAll('.walking-cat')],pause=document.getElementById('cat-pause'),score=document.getElementById('pet-count');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),windowFrame=document.querySelector('.window-glass iframe');
const rows=["Walk","Stand","Sit","Watch","Sleep","Wash","Stretch","Purr","Keyboard","Hide","Nose","Long Paw","Belly Up","Video Call","Shelf","Knead"],delays=[[98,98,98,98,98,98,98,98],[880,270,450,180,105,320,520,350],[745,280,150,90,450,350,650,230],[710,370,260,270,550,410,355,420],[780,320,400,650,330,350,410,430],[400,155,150,130,170,130,180,280],[250,155,180,280,680,240,160,200],[170,150,255,230,250,155,165,165],[610,140,120,100,100,200,125,370],[550,140,145,120,710,235,250,350],[900,120,100,100,130,100,110,560],[470,140,160,140,165,850,260,210],[440,220,190,210,240,215,245,310],[360,220,240,460,410,115,340,410],[430,160,150,190,350,190,170,220],[200,140,145,160,200,160,145,150]];
const durations=delays.map(a=>a.reduce((x,y)=>x+y,0));
const between=(a,b)=>a+Math.random()*(b-a),limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const local=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Chicago',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
let paused=motion.matches,pets=0,W=0,S=0,sim=0,prev=0,weather='',hour=12,demo='',inView=true;
const demoButtons=[...document.querySelectorAll('[data-sky]')];
function sky(){
 if(demo){[hour,weather]=demo.split(',');hour=+hour;return}
 hour=Number(local.format(new Date()).split(':')[0]);
 try {weather=windowFrame?.contentDocument?.querySelector('#weather span')?.textContent||''} catch{weather=''}
}
sky();setInterval(sky,12000);
const night=()=>hour>=22||hour<6;
const cats=sprites.map((btn,id)=>({btn,id,face:id===2?-1:1,x:0,goal:0,step:0,action:['Sleep','Stand','Watch'][id],elapsed:0,until:0,queue:[],speech:btn.querySelector('.cat-reaction'),ticker:0}));
function layout(){
 const w=yard.clientWidth,size=sprites[0].offsetWidth;
 if(!size||!w)return;
 let left=size*.5,right=w-left;
 cats.forEach((c,i)=>{
  const old=W?c.x/W:[.135,.43,.855][i];c.x=limit(w*old,left+i*size,right-(2-i)*size);
  if(i>0)c.x=Math.max(c.x,cats[i-1].x+size);
  c.goal=c.x;
  if(c.action==='Walk'||c.queue.some(a=>['turn','start'].includes(a[0]))){c.queue=[];begin(c,'Stand',1200)}
 });W=w;S=size;cats.forEach(paint)
}
function begin(c,act,ms,offset=0){
 c.action=act;c.elapsed=offset;c.until=sim+(ms??durations[rows.indexOf(act)]);c.step=0
}
function paint(c){
 let row=rows.indexOf(c.action),a=delays[row],time=c.elapsed%durations[row],col=0;
 if(row===0)col=c.step%8;
 else while(col<7&&time>=a[col]){time-=a[col];col++}
 let key=row*8+col;
 if(c.last!==key){
  let sp=c.btn.firstElementChild;
  sp.style.backgroundPosition=(col*100/7)+'% '+(row*100/15)+'%';
  c.btn.dataset.action=c.action;c.last=key
 }
 c.btn.style.left=Math.round(c.x)+'px';c.btn.style.setProperty('--face',c.face);
}
function startup(){
 sky();cats.forEach((c,i)=>{
  c.queue.length=0;c.goal=c.x;
  if(i===0)begin(c,weather==='Rain'?'Knead':hour<10&&!night()?'Long Paw':'Sleep',night()?between(24000,43000):between(7000,12900),430);
  if(i===1){
   if(night()){begin(c,'Wash',durations[5],0);c.queue.push(['Sleep',between(9000,17000)])}
   else if(hour<10){begin(c,'Stretch');c.queue.push(['roam'])}
   else {begin(c,'Nose');c.queue.push(['roam'])}
  }
  if(i===2)begin(c,'Watch',between(8300,16600),800);
  paint(c)
 })
}
function startWalk(c,x){
 c.goal=x;c.face=x>=c.x?1:-1;begin(c,'Walk',Infinity)
}
function wander(c){
 // Both occupied and reserved positions are kept clear, including during simultaneous trips.
 const i=c.id,a=cats[i-1],b=cats[i+1],gap=S*.97;
 let lo=a?Math.max(a.x,a.goal)+gap:S*.5,hi=b?Math.min(b.x,b.goal)-gap:W-S*.5;
 let dir=(hi-c.x>c.x-lo?1:-1);
 if(Math.min(hi-c.x,c.x-lo)>S*.68&&Math.random()<.3)dir*=-1;
 let space=dir===1?hi-c.x:c.x-lo;
 if(space<S*.26){begin(c,Math.random()<.5?'Wash':'Sit',between(2650,5000));return}
 let walkLength=Math.min(space,between(S*.7,S*2.3)),unit=3*S/64;
 let goal=c.x+dir*Math.floor(walkLength/unit)*unit;
 if(c.face!==dir){
  begin(c,'Stand',360,1200);c.queue.unshift(['turn',goal]);c.goal=goal
 }else startWalk(c,goal)
}
function choose(c){
 if(c.queue.length){
  const [act,t]=c.queue.shift();
  if(act==='roam')return wander(c);
  if(act==='turn'){c.face*=-1;begin(c,'Stand',310,1450);c.queue.unshift(['start',t]);return}
  if(act==='start')return startWalk(c,t);
  return begin(c,act,t)
 }
 let dice=Math.random(),wet=weather==='Rain',snow=weather==='Snow',gold=hour>=16&&hour<20;
 if(c.action==='Sleep'){
  if(c.id===0&&dice<.33)return begin(c,wet||night()?'Knead':'Belly Up',between(4500,7000));
  if((night()||wet)&&dice<.44)return begin(c,'Sleep',between(12000,26000));
  c.queue.push([c.id===1?'roam':'Sit',between(3000,6800)]);return begin(c,'Stretch')
 }
 if(c.action==='Walk'){c.goal=c.x;return begin(c,'Stand',durations[1])}
 if(c.action==='Belly Up'||c.action==='Knead')return begin(c,'Sleep',between(6500,15800));
 if(c.action==='Long Paw')return begin(c,dice<.55?'Sleep':'Stand',between(3000,6900));
 if(c.action==='Nose')return begin(c,'Sit',between(1200,3500));
 if(c.action==='Wash')return begin(c,night()||wet||c.id===0?'Sleep':'Sit',between(4750,10600));
 if(c.action==='Stretch')return begin(c,'Stand',1250);
 if(c.id===0){
  if(c.action==='Watch')return begin(c,'Sit',between(2400,5200));
  if(dice<.18&&snow)return begin(c,'Watch',between(6200,11200));
  if(dice<.42&&!night()&&!wet&&c.action!=='Stand')return wander(c);
  return dice<.64?begin(c,'Wash'):begin(c,'Sleep',between(14000,29000))
 }
 if(c.id===2){
  if(c.action==='Watch'){
   if(snow&&dice<.66)return begin(c,'Watch',between(6300,17400));
   if((night()||wet)&&dice<.75)return begin(c,'Sleep',between(12500,26400));
   return begin(c,'Sit',between(2850,6700))
  }
  if(!snow&&!night()&&dice<.18&&c.action==='Sit')return wander(c);
  if(dice<.32&&!gold&&!snow&&c.action!=='Stand')return begin(c,'Wash');
  return begin(c,'Watch',between(8000,18200)*(snow||gold?1.55:1))
 }
 if(night()&&dice<.61)return begin(c,'Sleep',between(10500,24300));
 if(wet&&dice<.5)return begin(c,'Sleep',between(7700,12300));
 if(snow&&dice<.52&&c.action!=='Watch')return begin(c,'Watch',between(4300,9000));
 if(c.action==='Stand'&&dice<.24)return begin(c,'Nose');
 if(c.action==='Stand'&&dice<.45)return begin(c,'Long Paw');
 if(c.action==='Stand'&&dice<.64)return dice<.22?begin(c,'Wash'):begin(c,'Sit',between(1800,5300));
 if(dice<.19&&c.action!=='Watch')return begin(c,'Watch',between(3300,6000));
 return wander(c)
}
function advance(c,dt){
 c.elapsed+=dt;
 if(c.action==='Walk'){
  if(c.elapsed>=98){
   c.elapsed-=98;c.step++;
   const d=c.goal-c.x;
   c.x+=Math.sign(d)*Math.min(Math.abs(d),3*S/64);
   if(Math.abs(c.x-c.goal)<.01)choose(c)
  }
 }else if(sim>=c.until)choose(c);
 paint(c)
}
function pet(c){
 c.queue.length=0;c.goal=c.x;let next=c.action==='Sleep'?'Sleep':c.id===2?'Watch':'Sit';
 c.queue.push([next,between(2900,6000)]);
 score.textContent=(++pets)+(pets===1?' pet ♡':' pets ♡');
 c.speech.textContent=['purr ♡','mrrp!','♡'][c.id];clearTimeout(c.ticker);
 begin(c,['Belly Up','Nose','Purr'][c.id]);paint(c);
 c.ticker=setTimeout(()=>{c.speech.textContent='';if(paused){begin(c,next,3500);c.queue=[];paint(c)}},1550)
}
function setPause(x){paused=x;pause.textContent=x?'Let cats roam':'Pause cats';pause.setAttribute('aria-pressed',String(x))}
cats.forEach(c=>{c.btn.addEventListener('click',()=>pet(c))});
pause.addEventListener('click',()=>setPause(!paused));motion.addEventListener?.('change',e=>setPause(e.matches));
function tick(t){
 if(prev===0)prev=t;
 if(t-prev>=32){
  let dt=Math.min(140,t-prev);prev=t;
  if(inView&&!paused&&W&&!document.hidden){sim+=dt;cats.forEach(c=>advance(c,dt))}
 }
 requestAnimationFrame(tick)
}
demoButtons.forEach(b=>b.addEventListener('click',()=>{
 demo=b.dataset.sky;windowFrame.contentWindow.postMessage({type:'preview-time',scene:demo},'*');
 demoButtons.forEach(k=>k.setAttribute('aria-pressed',String(k===b)));startup()
}));
if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{inView=entries[0].isIntersecting}).observe(yard);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(layout).observe(yard);else addEventListener('resize',layout);
layout();startup();setPause(paused);requestAnimationFrame(tick)
})();
