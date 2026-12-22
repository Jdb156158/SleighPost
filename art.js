'use strict';
const $=q=>document.querySelector(q),canvas=$('canvas'),c=canvas.getContext('2d');
const {sin,cos,PI,floor,min,max,abs,pow}=Math,TAU=PI*2;
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t)),ease=t=>1-(1-clamp(t))**3;
const navy='#182345',milk='#fff6d9',ink='#592839',gold='#ffd451',red='#ec3343',mint='#5be5c9';
function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function alpha(k,fn){c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
function grad(y,end,...colors){const g=c.createLinearGradient(0,y,0,end);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function path(p,fill,line,w=2){
 if(typeof p==='string')p=new Path2D(p);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
function box(x,y,w,h,r,f,l,z){let p=new Path2D();p.roundRect(x,y,w,h,r);path(p,f,l,z)}
function oval(x,y,r,h,f,l,w){let p=new Path2D();p.ellipse(x,y,r,h,0,0,TAU);path(p,f,l,w)}
function dot(x,y,r,f,l,w){oval(x,y,r,r,f,l,w)}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
function star(x,y,r,col=gold,n=5,rot=0,line){
 let p=new Path2D();
 for(let i=0;i<n*2;i++){let a=i*PI/n+rot,d=i%2?r*(n===4?.29:.52):r;p.lineTo(x+sin(a)*d,y-cos(a)*d)}
 p.closePath();path(p,col,line,1.5)
}
function label(t,x,y,size,color,stroke,width=3,align='center'){
 c.font='900 '+size+'px "Arial Rounded MT Bold","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
 c.textAlign=align;c.textBaseline='middle';
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.strokeText(t,x,y)}
 c.fillStyle=color;c.fillText(t,x,y)
}
function bold(t,x,y,size,color,stroke,width){
 label(t,x,y,size,color,stroke,width);label(t,x,y,size,color,color,size*.04)
}
function seed(s){return()=>((s=s*16807%2147483647)/2147483647)}
const wraps=[['#fb484b','#be1a39','#ffe172'],['#34d1c3','#1385a5','#fff5ac'],['#ffc342','#ec761c','#e93857'],['#aa85ff','#6c53c5','#fff5d3']];
function gift(x,y,s,i=0,rot=0){
 at(x,y,rot,s,()=>{
  let [a,b,r]=wraps[i%4];
  box(-16,-10,32,26,4,grad(-10,16,a,b),ink,2.5);
  box(-15,0,30,3,0,'#5a0b3435');box(-18,-12,36,11,3,a,ink,2.5);
  box(-4,-12,8,27,1,r);box(-16,-10,32,2,1,'#ffffff73');
  path('M0 -13 C-24 -14 -11 -36 0 -13 C11 -36 24 -14 0 -13',null,ink,6);
  path('M0 -13 C-24 -14 -11 -36 0 -13 C11 -36 24 -14 0 -13',null,r,3.5);
  dot(0,-14,4,r,ink,1.6)
 })
}
function pine(x,y,s,lit=false){
 at(x,y,0,s,()=>{
  box(-5,-32,10,34,2,'#724135',navy);
  for(let i=0;i<3;i++)at(0,-6-i*24,0,1-i*.15,()=>{
   path('M-35 -5 Q-26 -16 0 -64 Q16 -32 35 -5 Q11 8 -35 -5',grad(-54,1,lit?'#76d488':'#5695bb',lit?'#12756b':'#174a79'),navy,2.2);
   path('M-30 -13 L0 -64 L28 -16 Q24 -10 13 -17 Q6 -8 -3 -16 Q-13 -5 -18 -14 Q-24 -9 -30 -13',lit?'#fff5d9':'#d5efff');
   if(lit)for(let j=-1;j<=1;j++)dot(21*j,-9+5*cos(i+j),4,[red,gold,'#fff7bd'][(j+1+i)%3],ink,1)
  });
  if(lit){glow(0,-98,30,'#ffbd5199');star(0,-98,13,gold,5,0,ink)}
 })
}
function scarf(x,y,s,col,t){
 at(x,y,0,s,()=>{
  path('M0 0 Q-24 -10 -42 '+(-1+sin(t*8)*4)+' L-37 4 L-43 10 Q-24 2 0 12Z',col,ink);
  box(-33,0,4,7,1,milk)
 })
}
function fox(t,throwing,shock){
 scarf(5,9,.99,'#4bd8bb',t);
 path('M-19 9 Q-34 17 -30 44 L21 44 Q21 16 13 9',red,ink,3);
 path('M-22 15 Q-5 23 17 13',null,'#40c4ae',8);
 path('M-25 -8 L-31 -37 Q-30 -43 -12 -28 L13 -27 Q29 -43 30 -36 L25 -6 Q35 12 0 15 Q-37 13 -25 -8',grad(-30,12,'#ffb433','#f17620'),ink,3);
 for(let d of [-1,1])at(0,0,0,1,()=>{c.scale(d,1);path('M18 -23 L26 -33 L24 -17','#ac473b');oval(16,5,12,5,'#fff2cf')});
 path('M-26 0 Q-7 -3 1 5 Q13 -4 28 -2 Q20 16 0 14 Q-16 14 -26 0',milk);
 for(let d of [-1,1]){
  oval(3+11*d,-5,3,shock?6:4,ink);dot(2+11*d,-6,1,'white');oval(2+19*d,1,4,2.5,'#ff8e77')
 }
 oval(4,1,4,2.8,ink);if(shock)oval(4,9,4,3,ink);else path('M0 6 Q4 11 8 6',null,ink,1.8);
 path('M-23 -24 Q-30 -44 -48 -33 Q-24 -67 17 -27Z',red,ink,2.7);
 box(-25,-34,45,12,6,milk,ink,2.3);dot(-47,-33,8,milk,ink);
 at(2,29,-.41-throwing*1.6,1,()=>{box(0,-6,23,13,6,red,ink);box(13,-8,8,16,4,milk,ink);dot(26,0,7,'#65322c',ink)})
}
function deer(t,shock){
 const step=sin(t*10)*.58;
 for(let j=0;j<4;j++)at(j<2?-17:15,5,(j%2?step:-step)+(j<2?.62:-.65),1,()=>{
  box(-4,0,9,24,4,j%2?'#a55228':'#ea9445',ink,2.6);box(-5,18,12,8,3,'#693534',ink)
 });
 oval(-25,-7,12,7,milk,ink,2);
 oval(-2,0,27,15,'#d57b36',ink,2.7);oval(4,6,16,7,'#ffe3ad');
 for(let i=0;i<3;i++)dot(-16+i*5,-4-i%2*4,1.8,milk);
 path('M10 5 L14 -22 L31 -21 L23 7','#de823a',ink,2);
 scarf(20,-13,.86,red,t);box(8,-14,24,9,4,red,ink);dot(22,-4,5,gold,ink,1.7);
 at(23,-28,step*.09,1,()=>{
  for(let d of [-1,1])at(d*10,-9,d*.2,1,()=>{
   c.scale(d,1);
   for(const [w,col] of [[8,ink],[4,'#edaf5a']])path('M0 0 Q8 -11 4 -22 M5 -11 Q15 -12 16 -19',null,col,w);
   oval(9,1,11,5,'#ce7236',ink)
  });
  oval(0,0,18,17,'#e79043',ink,2.6);oval(10,6,15,10,milk,ink,2);
  for(let x of [-5,11])oval(x,-5,2.45,shock?5:3.4,ink);
  dot(-9,4,3.6,'#fe8574');dot(22,2,6,red,ink);dot(20,0,2,'white')
 })
}
function ride(x,y,t,throwing,shock){
 at(x,y,sin(t*3)*.016,.97,()=>{
  path('M-8 16 Q28 28 65 0',null,ink,5);path('M-8 16 Q28 28 65 0',null,gold,2);
  at(82,-3+4*sin(t*10),-.12,1,deer.bind(null,t,shock));
  path('M-98 21 L-104 39 M-32 19 L-26 39',null,ink,8);
  for(const [col,w] of [[ink,9],[gold,4.5]])path('M-124 39 Q-96 45 -17 39 Q6 36 -1 25 Q-6 21 -8 27',null,col,w);
  gift(-111,-3,.96,1,-.33);gift(-88,-10,1.04,2,.16);
  at(-55,-17,0,1,()=>fox(t,throwing,shock));
  let hull='M-134 -3 Q-139 -12 -125 -9 Q-94 -7 -83 5 L-31 5 Q-10 4 -16 -6 Q-20 -13 -26 -7 Q-26 -23 -8 -14 Q4 -7 -5 13 Q-13 34 -40 32 L-103 32 Q-123 32 -126 11Z';
  path(hull,grad(-9,32,'#ff6540','#ee2036','#9d1334'),ink,3.4);
  path('M-128 -5 Q-101 -4 -84 9 L-27 9 Q-7 6 -13 -7',null,'#ffca47',5);
  path('M-111 23 Q-75 32 -30 24',null,'#ff9752',2.5);
  star(-91,13,11,gold,5,.1,ink);star(-58,18,6,milk,4);star(-34,16,5,gold,4)
 })
}
function background(t,dawn,scroll){
 box(0,0,420,840,0,grad(0,610,'#101943','#27458a','#897cc1','#eda4a9'));
 alpha(dawn,()=>box(0,0,420,600,0,grad(0,550,'#514488','#f49c9b','#ffce7d')));
 const rand=seed(115);
 for(let i=0;i<78;i++){
  let x=rand()*420,y=rand()*360,r=rand()*2.9;
  alpha(.68+.3*sin(t*2+i),()=>star(x,y,r+1,'white',4))
 }
 glow(49,162,68,'#ffdc8159');dot(49,162,24,'#fff3b0');dot(41,154,5,'#f8df90');dot(56,172,7,'#ffe69c');
 for(let i=-1;i<7;i++){
  const x=i*100-scroll%100;
  path('M'+(x-86)+' 468 l84 -182 l97 182','#535d9e');
  path('M'+(x-22)+' 330 l20 -44 l28 54 l-20 -9 l-6 8 l-7 -14','#c6cdee')
 }
 box(0,445,420,185,0,'#becff0');
 for(let i=-1;i<10;i++)pine(i*56-scroll*2%56,500+25*cos(i),1.4+.46*cos(i*.7));
 oval(181,602,470,74,'#f2f7ff')
}
function snow(t){
 const rand=seed(349);
 for(let i=0;i<92;i++){
  const x=rand()*460-20,y=(rand()*660+t*(12+rand()*27))%660;
  dot(x+9*sin(t+i),y,rand()*2.1+.55,'#ffffffc9')
 }
}
function sleepy(x,y,isBear,t,wake){
 at(x,y,0,1,()=>{
  if(!isBear)c.scale(-1,1);
  box(-12,26,115,24,7,'#a74b30',ink,3);
  box(-13,37,116,13,5,'#ffae57',ink,3);
  box(-9,5,100,33,13,milk,ink,2.4);
  at(17,7-15*wake+1.5*sin(t*3),-.17+.17*wake,1,()=>{
   const fur=isBear?'#c77a47':'#fff1e5';
   for(let d of [-1,1])at(14*d,-14,d*.24,1,()=>{
    oval(0,-4,8,isBear?8:18,fur,ink,2.5);oval(0,-5,4,isBear?4:12,'#f99893')
   });
   oval(0,0,24,20,fur,ink,2.5);
   if(isBear)oval(0,6,11,8,'#ffe2b2');
   for(let d of [-1,1]){
    if(wake)oval(10*d,-2,2.8,4,ink);else at(10*d,-2,0,1,()=>path('M-4 0 Q0 5 4 0',null,ink,2));
    oval(15*d,5,4,2,'#fe9286')
   }
   oval(0,3,3.4,2.1,ink);if(wake)oval(0,10,3.1,3.8,ink)
  });
  const quilt=isBear?'#eb5164':'#459fd4';
  box(26,-5,70,41,13,quilt,ink,2.5);
  for(let i=0;i<3;i++){star(47+17*i,10+i%2*11,5,milk,4);dot(48+18*i,28,2,'#ffffffaa')}
  box(23,-8,12,43,6,milk,ink,2);
  for(const j of [-11,96]){
   box(j-5,j<0?-14:6,12,j<0?67:47,5,'#db7a40',ink,2.6);
   dot(j+1,j<0?-13:6,7,'#ffd366',ink,2.3)
  }
  if(!isBear)c.scale(-1,1);
  let d=isBear?1:-1;
  if(wake)bold('!',d*6,-65,31,gold,ink,5);
  else for(let i=0;i<2;i++){
   let p=(t*.48+i*.5)%1;
   alpha(sin(p*PI),()=>label('Z',d*(53+10*p),-25-22*p,10+7*p,milk,ink,2.5))
  }
 })
}
function sock(x,y,scale,filled,i,t,pop){
 const color=['#ec3345','#199981','#ed3a4d','#147684'][i%4];
 at(x,y,.042*sin(t*3+i)+sin(pop*11)*pop*.2,scale*(1+.21*pop),()=>{
  path('M-4 4 Q-8 -10 4 -9 L8 4',null,ink,3);
  if(filled)gift(0,-2,.82,i,-.1);
  at(0,0,0,1,()=>{
   if(filled)c.scale(1.19,1.04);
   path('M-13 7 L13 7 L16 37 Q18 49 5 53 L-15 58 Q-30 61 -32 47 Q-34 36 -20 33 L-13 30Z',filled?'#dd3649':color,ink,3);
   path('M-20 34 Q-8 39 -14 56 Q-31 59 -31 46 Q-31 37 -20 34',milk);
   path('M15 33 Q3 33 5 51 Q17 49 15 33',milk);
   star(0,26,8,filled?gold:milk,5,.12);
   if(!filled)oval(0,5,17,6,'#552338',ink,2.6);
   box(-18,5,36,12,5,'#fffcdf',ink,2.5);
   path('M-15 10 L14 10',null,'white',3)
  });
  if(filled){dot(14,42,11,'#169977',milk,2);path('M9 42 l4 4 l7 -8',null,'white',3)}
 })
}
function cabin(room,x,t,wake){
 const {theme,count,filled,marks}=room;
 const pal=[['#93474a','#75333c','#df7254'],['#246876','#153f58','#439895'],['#655083','#3a3366','#ac7094'],['#99522d','#682e32','#c47b45']][theme];
 at(x,0,0,1,()=>{
  box(22,328,376,266,7,grad(331,584,pal[1],pal[0],pal[2]),ink,4);
  for(let i=0;i<14;i++){
   let xx=27+i*27;
   box(xx,339,2,247,1,'#230e343d');box(xx+3,339,1.5,247,0,'#ffcb8c30')
  }
  glow(210,505,187,wake?'#fffbbbff':'#ffb85d88');
  for(let j of [25,374]){box(j,331,21,269,3,'#9c4833',ink,3);box(j+3,335,5,249,1,'#f1934c')}
  box(150,444,120,115,25,'#6b3340',ink,3);box(156,451,108,96,21,grad(451,546,'#23396e','#5ba4c9'),'#ffa957',4);
  for(let i=0;i<23;i++)dot(165+(i*57)%90,458+(i*23+t*14)%79,1.45,'#d7feff');
  box(206,451,8,95,0,'#f69847',ink,1.6);box(157,494,106,7,1,'#f69847',ink,1.5);
  box(141,545,137,12,5,'#ffc069',ink,3);
  for(let j of [57,313]){
   box(j,463,50,38,6,'#bb6b44',ink,2);box(j+5,468,40,28,2,'#ffe3af');
   if(j===57)pine(j+24,496,.25);else star(j+25,482,12,red,5,0,ink)
  }
  box(25,565,370,32,5,'#f1974a',ink,3);
  oval(211,580,165,11,'#b3493366');
  pine(210,576,.94,true);gift(184,565,.76,theme);gift(229,567,.8,theme+1);
  sleepy(61,526,true,t,wake);sleepy(359,526,false,t+.6,wake);
  box(12,584,396,25,8,'#7d352f',ink,3);
  box(10,582,400,12,5,'#ffbf67',ink,3);
  path('M10 595 Q101 604 177 595 T410 595 L430 627 H-10Z','#edf7ff');
  // The roof and snow lip
  path('M7 342 L61 284 L211 246 L354 282 L414 342 L406 357 H14Z',grad(250,350,'#994049','#64273a'),navy,4);
  for(let j=0;j<14;j++)path('M'+(17+29*j)+' 341 l'+(95-14*j)+' -54',null,'#ee8b6266',5);
  path('M9 342 Q11 329 48 286 Q51 278 71 275 L199 241 Q211 237 223 241 L353 276 Q364 278 374 292 L409 331 Q422 352 400 350 L31 350 Q1 357 9 342',grad(240,350,'#fffdf3','#dcefff','#99c4ef'),navy,3.4);
  path('M19 332 L53 288 L210 245 L354 283 L399 332 Q384 348 359 334 Q345 337 343 347 Q340 369 331 348 Q326 331 301 335 Q272 345 251 336 Q230 332 210 342 Q187 332 168 339 Q144 349 117 337 Q105 334 101 350 Q96 361 90 343 Q68 333 43 343 Q23 345 19 332','#fffdfa');
  for(let j=0;j<11;j++)oval(68+j*29,306+7*sin(j*8),7,2.7,'#b8d2ec8c');
  path('M100 288 Q133 338 207 300 Q303 342 361 295',null,'#b9cee4',3);
  for(let j=0;j<8;j++){
   let xx=110+j*34,yy=300+16*abs(sin(j*.95));
   star(xx,yy,5+j%2*3,j%2?'#e9b357':'#94badf',4)
  }
  wreath(t);
  box(44,249,51,78,4,'#a1463b',ink,3.6);
  for(let j=0;j<3;j++){
   let y=258+j*21;
   box(46,y,47,3,0,'#ee9165');box(56+j%2*18,y,3,22,0,'#ee9165')
  }
  box(36,235,67,24,6,'#e57446',ink,3);
  box(31,230,77,17,8,'#fffaf1',navy,2.8);oval(69,234,26,5,'#401e31');
  path('M32 325 Q58 315 71 321 Q90 311 113 326','#fffdf6');
  for(let j=0;j<17;j++){
   let xx=27+j*23,yy=351+4*sin(j*1.5),col=[gold,'#ff7475',mint,'#fff1b1'][j%4];
   glow(xx,yy,14+3*sin(t*3+j),col+'84');dot(xx,yy,4.1,col,ink,1.3)
  }
  path('M34 373 Q210 441 386 373',null,ink,6);path('M34 373 Q210 441 386 373',null,'#ffce69',2.8);
  for(let j of [34,386]){dot(j,373,9,red,ink);dot(j-2,370,3,milk)}
  const scale=min(1.12,6.26/count);
  marks.forEach(({x,y},i)=>sock(x,y,scale,filled[i],i,t,max(0,1-(t-filled[i])/.45)))
 })
}
function wreath(t){
 at(211,300,0,.9,()=>{
  oval(2,4,42,41,'#1a2a503d');
  dot(0,0,31,'#853735',ink,4);
  for(let j=0;j<16;j++)at(0,0,TAU*j/16,1,()=>{
   oval(0,-33,12,9,j%2?'#207557':'#2ea46a','#134a49',1.7);
   oval(-2,-37,8,3,'#66c277');
   if(!(j%2))dot(-5,-34,4,j%4?gold:red,ink,1)
  });
  star(0,-3,17+sin(4*t),gold,5,0,ink);
  for(let d of [-1,1])at(0,0,0,1,()=>{
   c.scale(d,1);
   path('M0 34 L12 54 L17 46 L26 48 L7 28Z',red,ink);
   path('M1 33 Q30 9 26 36 Q24 52 1 35','#fc4652',ink)
  });
  dot(0,34,7,red,ink)
 })
}
