'use strict';
const send=$('#send'),pause=$('#pause'),resume=$('#resume'),reset=$('#reset'),sound=$('#sound');
let ac,audioOn=true;
function tone(hz,len=.12,amp=.12,delay=0,end=hz){
 if(!audioOn||!ac)return;
 const start=ac.currentTime+delay;
 const o=ac.createOscillator(),g=ac.createGain();
 o.type='triangle';o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(end,start+len);
 g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(amp,start+.007);g.gain.exponentialRampToValueAtTime(.0001,start+len);
 o.connect(g).connect(ac.destination);o.start(start);o.stop(start+len+.02)
}
function unlock(){
 if(!audioOn||!window.AudioContext)return;
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
}
function tune(notes,step=.08){notes.forEach((n,i)=>{tone(n,.34,.16,i*step);tone(n*2,.16,.045,i*step)})}
const NIGHT=60;
let t=0,state,score,best=0,left,room,next,flight,particles,lastTap,pressed=false,paused=false,fail,mark,scroll,shake;
try{best=+localStorage.sleighBest||0}catch{}
function house(num){
 const count=[1,2,4,3,5,6][num]||3+floor(Math.random()*5);
 const filled=Array(count).fill(0);
 if(num>=3){
  const n=num===3?1:floor(Math.random()*(count-1));
  for(let j=0;j<n;j++){
   let idx=floor(Math.random()*count);
   while(filled[idx])idx=(idx+1)%count;
   filled[idx]=-5
  }
 }
 const gap=min(65,315/count);
 const marks=filled.map((_,i)=>{const x=210+(i-(count-1)/2)*gap;return {x,y:407-34*((x-210)/176)**2}});
 return {theme:num%4,count,filled,marks,empty:filled.flatMap((v,i)=>v?[]:[i]),sent:0}
}
function ui(){
 const modal=paused||state==='over';
 resume.hidden=!modal;reset.hidden=!paused;
 resume.textContent=paused?'继续送礼':'再来一局';
 reset.textContent='重新开始';
 send.disabled=modal||!['ready','play'].includes(state);
 pause.disabled=state==='over'||state==='bump'||state==='ready';
 pause.ariaLabel=paused?'继续':'暂停';
 $('#live').textContent=modal?(paused?'已暂停':fail+'，已送达 '+score+' 户'):('已送达 '+score+' 户，当前有 '+room.empty.length+' 只空袜子')
}
function start(){
 state='ready';paused=pressed=false;score=0;left=NIGHT;room=house(0);next=null;
 flight=[];particles=[];lastTap=-10;shake=scroll=0;mark=t;fail='';ui()
}
function tap(){
 if(send.disabled||room.sent>room.empty.length)return;
 unlock();
 if(state==='ready'){state='play';ui()}
 const index=room.empty[room.sent++];
 const target=room.marks[index]||{x:297,y:568};
 const launch=flight.length?max(t,flight[flight.length-1].start+.115):t;
 flight.push({start:launch,index,x:target.x,y:target.y,color:room.sent%4});
 tone(255,.085,.15,0,110);tone(650,.15,.1,.025,1100);
 lastTap=t;
}
function togglePause(){
 if(pause.disabled)return;
 paused=!paused;pressed=false;ui()
}
send.onpointerdown=e=>{if(e.button)return;e.preventDefault();send.setPointerCapture(e.pointerId);pressed=true;tap()};
send.onlostpointercapture=send.onpointercancel=send.onpointerup=()=>pressed=false;
send.onclick=e=>{if(!e.detail)tap()};
window.onkeydown=e=>{
 if(e.repeat){if(e.code==='Space')e.preventDefault();return}
 if(e.code==='Escape'||e.code==='KeyP')togglePause();
 if(e.code==='Space'&&(!e.target.matches('button:focus-visible')||e.target===send)){
  e.preventDefault();if(!send.disabled){pressed=true;tap()}
 }
};
window.onkeyup=e=>{if(e.code==='Space')pressed=false};
sound.onclick=()=>{audioOn=!audioOn;sound.ariaLabel=audioOn?'关闭声音':'打开声音';unlock();tone(784);sound.blur()};
pause.onclick=()=>{togglePause();pause.blur()};
resume.onclick=()=>paused?togglePause():start();
reset.onclick=start;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!pause.disabled)togglePause()});
function sparkle(x,y,n){
 for(let j=0;j<n;j++){
  const a=j*TAU/n,v=35+Math.random()*105;
  particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-62,k:t,col:[gold,milk,mint,'#ff8591'][j%4]})
 }
}
function finish(reason){
 state='over';fail=reason;pressed=false;ui();tune(reason==='天亮啦！'?[523,659,784,1047]:[392,330,262],.14)
}
function clear(){
 score++;
 if(score>best){best=score;try{localStorage.sleighBest=best}catch{}}
 tune([659,988,1319]);mark=t;state='move';next=house(score);pressed=false;ui()
}
function update(dt){
 t+=dt;shake*=Math.exp(-11*dt);
 particles=particles.filter(p=>t-p.k<.68);
 if(state==='move'){
  const p=clamp((t-mark-.22)/.5);
  scroll=440*(p*p*(3-2*p));
  if(p>=1){room=next;next=null;scroll=0;state='play';ui()}
 }else if(state==='play'){
  left=max(0,left-dt);
  if(!left)send.disabled=true;
  for(const a of flight){
   const age=t-a.start;
   if(!a.chute&&age>.22){a.chute=true;sparkle(69,234,4);tone(375,.09,.1,0,226)}
   if(!a.landed&&age>=(a.index===undefined?.87:.59)){
    a.landed=true;
    if(a.index===undefined){
     state='bump';mark=t;shake=6;pressed=false;
     tone(145,.28,.36,0,38);tune([493,311],.13);sparkle(a.x,a.y,17);ui();break
    }
    room.filled[a.index]=t;sparkle(a.x,a.y,9);
    tune([[523,587,659,784,880,988,1047][a.index]],.07)
   }
  }
  flight=flight.filter(a=>!a.landed);
  if(state==='play'&&!flight.length){
   if(room.filled.every(Boolean))clear();
   if(!left){scroll=0;next=null;finish('天亮啦！')}
  }
 }else if(state==='bump'&&t-mark>1.2)finish('送多啦！')
}
function parcel(a){
 let dt=t-a.start;
 if(dt<0)return;
 if(dt<.23){
  const p=dt/.23;
  gift(mix(114,69,p),mix(149,224,p)-49*sin(PI*p),.78,a.color,-p*3);
 }else if(dt>.32){
  const extra=a.index===undefined,d=clamp((dt-.32)/(extra?.55:.27));
  const x=mix(65,a.x,d),y=mix(352,a.y,d)-(extra?47:27)*sin(PI*d);
  gift(x,y,.82,a.color,d*TAU)
 }
}
function soundIcon(){
 at(331,36,0,1,()=>{
  dot(0,2,20,'#0a1430');dot(0,0,20,'#253964','#7194c1',1.7);
  path('M-11 -4 H-6 L1 -10 V10 L-6 4 H-11Z',milk);
  path(audioOn?'M5 -5 Q10 0 5 5 M9 -9 Q17 0 9 9':'M5 -4 L13 4 M5 4 L13 -4',null,milk,2.3)
 });
 at(383,36,0,1,()=>{
  dot(0,2,20,'#0a1430');dot(0,0,20,'#253964','#7194c1',1.7);
  if(paused)path('M-6 -10 L10 0 L-6 10Z',milk);
  else for(let x of [-7,2])box(x,-8,5,16,2,milk)
 })
}
function counters(){
 for(const i of [0,1])at(16+i*141,17,0,1,()=>{
  box(0,0,130,38,19,'#101b40','#5775ac',1.8);
  if(i){
   path('M10 12 L17 17 L23 8 L29 17 L36 12 L33 26 H13Z',gold,'#ffac35',1.4);dot(23,21,2.5,red)
  }else{
   box(14,16,19,15,2,'#f48a5a');path('M10 18 L23 6 L37 18Z',milk);box(21,22,6,9,1,gold)
  }
  label(i?'最佳':'送达',56,20,14,'#c6defa');label((i?best:score)+' 户',99,20,17,i?gold:milk)
 });
 soundIcon();
 if(state==='ready'){
  const text='叮咚！送礼啦';
  Array.from(text).forEach((v,i)=>{
   at(110+i*41,95+3*cos(i*.89),sin(i*4+2)*.09,1,()=>{
    const col=i<3?gold:'#fff9e4';
    bold(v,0,4,38,'#9d303f',navy,10);bold(v,0,0,38,col,i<3?'#bd491f':'#c52c4d',6)
   })
  });
  star(68,99,10,gold,4);star(355,84,9,mint,4);star(342,102,4,milk,4)
 }else{
  box(21,76,378,41,20,'#101d42','#6280ae',2);
  const f=left/NIGHT;
  box(38,91,285,10,5,'#354972');
  if(f>0)box(38,91,max(3,285*f),10,5,f<.2?'#ff7774':mint);
  dot(40,95,11,milk);dot(45,90,10,'#162244');
  star(38+285*f,96,9,gold,4,0,navy);
  label(Math.ceil(left)+'s',361,97,19,f<.2?'#ff8b77':gold)
 }
}
function holly(x,y,s){
 at(x,y,0,s,()=>{
  for(let i=-1;i<=1;i++)at(0,0,i*.88,1,()=>{
   path('M0 0 Q0 -11 -8 -17 Q-1 -19 -3 -29 Q7 -25 12 -34 Q14 -22 23 -21 Q13 -17 17 -10 Q7 -10 0 0','#169577',navy,2);
   path('M0 0 L11 -22',null,'#63d69c',1.9)
  });
  for(let j=0;j<3;j++){let x=(j-1)*9,y=j%2*8;dot(x,y,7,red,navy,2);dot(x-2,y-2,2,milk)}
 })
}
function deck(){
 box(-2,616,424,228,18,grad(619,837,'#244476','#172546'),navy,4);
 box(-4,618,428,6,2,'#82a8d2');
 const message=state==='bump'?'哎呀，吵醒它们了！':state==='move'?'刚刚好！下一家':score>=3?'只给空袜送礼，别多点哦':'有几只空袜，就点几下';
 box(77,600,266,45,23,'#561e33',navy,3);
 box(77,596,266,44,22,grad(596,640,'#fffef3','#ffe6a9'),ink,3);
 bold(message,210,619,17,ink,ink,.45);
 for(let j of [95,325])star(j,618,6,'#ee8442',4);
 for(let j=0;j<2;j++){
  at(j?420:0,0,0,1,()=>{
   if(j)c.scale(-1,1);
   holly(48,651,.94);gift(34,789,1.58,j+1,-.18);gift(81,795,1.19,j*2,.14);
   for(let n=0;n<4;n++)star(33+n*26,698+sin(n*3.6)*23,4+2*n,'#a4defc',4,.18);
   path('M103 724 l8 8 -8 8 M89 724 l8 8 -8 8',null,gold,4)
  })
 }
 at(210,728,0,1,()=>{
  const d=pressed||t-lastTap<.095?9:0;
  glow(0,0,116,'#799aff66');
  dot(0,9,82,'#0c1736');dot(0,3,82,grad(-80,80,'#ffe480','#e98822'),navy,4);
  dot(0,2,73,'#642038',milk,2);dot(0,5,68,'#9a1f36');
  at(0,d-6,0,1,()=>{
   dot(0,0,67,grad(-67,68,'#ff9a56','#ff4540','#dd163e'),'#781831',3);
   dot(0,-2,62,null,'#ff8670',2.3);
   path('M-47 -33 Q-30 -58 5 -57',null,'#fff8c8aa',5);
   const icon='M-24 -6 H24 V22 H-24Z M-27 -17 H27 V-6 H-27Z';
   path(icon,milk,ink,2.5);box(-4,-16,8,37,1,'#ff6952');
   for(let w of [9,5])path('M0 -17 C-39 -18 -14 -50 0 -17 C39 -18 14 -50 0 -17',null,w===9?ink:milk,w);
   star(0,2,9,gold,5,0,ink)
  })
 });
 label('轻点送礼  ·  空格键',210,829,12,'#cee2ff')
}
function modal(){
 box(0,0,420,840,0,'#090f30b8');
 box(47,249,326,paused?342:304,30,'#be623c',navy,5);box(47,240,326,paused?342:304,30,grad(245,582,'#fffbee','#ffe1a8'),navy,4);
 holly(210,254,1.12);
 bold(paused?'休息一下':fail,210,298,30,red,ink,1.5);
 bold('送达 '+score+' 户',210,355,38,ink,ink,1.2);
 label(paused?'剩余时间 '+Math.ceil(left)+' 秒':fail==='天亮啦！'?'今晚的配送结束了':'多出一份礼物，吵醒了小伙伴',210,398,16,ink);
 label('最佳纪录  '+best+' 户',210,428,15,'#9e5730');
 box(99,458,222,58,29,'#932034',ink,3);
 box(99,452,222,57,28,grad(452,509,'#ff714b','#e62d40'),ink,3);
 bold(resume.textContent,210,482,23,milk,ink,2);
 label(reset.textContent,210,549,17,ink)
}
function draw(){
 c.setTransform(2,0,0,2,0,0);
 c.lineCap=c.lineJoin='round';
 background(t,clamp(1-left/15),scroll*.24);
 const shock=state==='bump'||state==='over'&&fail==='送多啦！';
 at(shake*sin(t*144),shake*cos(t*128),0,1,()=>{
  cabin(room,-scroll,t,shock?1:0);
  if(next)cabin(next,440-scroll,t,0);
  if(shock)gift(299,567-abs(sin((t-mark)*13))*17*Math.exp(-(t-mark)*2),1,1,.27)
 });
 const hop=sin(PI*scroll/440);
 at(0,0,-hop*.035,1,()=>ride(226+hop*24,200+4*sin(3*t)-18*hop,t,max(0,1-(t-lastTap)*4),shock));
 if(!shock)flight.forEach(parcel);
 for(const p of particles){let a=t-p.k;alpha(1-a/.68,()=>star(p.x+a*p.vx-scroll,p.y+a*p.vy+158*a*a,5*(1-a/.8),p.col,4,t*4))}
 snow(t);counters();deck();if(paused||state==='over')modal()
}
let last=performance.now();
function loop(now){
 let dt=min(.1,(now-last)/1000);last=now;
 if(!paused&&state!=='over')update(dt);
 draw();requestAnimationFrame(loop)
}
start();requestAnimationFrame(loop);
