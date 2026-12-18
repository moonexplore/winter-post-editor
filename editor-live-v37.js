const $=id=>document.getElementById(id), art=$('art'),ctx=art.getContext('2d'),cream='#fff4d3',red='#a32222',pine='#32523d'
let c=ctx,photos=[],stickers=[],sel=-1,pick=-1,playing=false,busy=false,tab=0,drag=null,mode=-1,notice
if(!ctx)throw Error('画布不可用，请关闭其他占用内存的标签后重试。')
window.bootStep(2,'正在准备编辑工具')
const mobileQuery=matchMedia('(max-width:800px), (max-height:520px) and (max-width:960px)')
const narrow={get matches(){return mobileQuery.matches||document.body.classList.contains('simulate')}}
const sheet=document.querySelector('aside'),grip=$('sheetGrip')
let gripDrag=null,lastSheet=0
function fitSheet(){
 if(!narrow.matches)return
 const h=Math.round(window.visualViewport?.height||innerHeight)-(document.body.classList.contains('simulate')?32:0)
 document.body.style.setProperty('--appH',h+'px')
 document.body.style.setProperty('--paperH',Math.min(Math.max(96,h-260),lastSheet||Math.round(h*.46))+'px')
}
function switchView(active){
 document.body.classList.toggle('simulate',active)
 $('mobileMode').textContent=active?'电脑视图':'手机视图'
 $('mobileMode').setAttribute('aria-pressed',active)
 $('phoneCSS').media=active?'all':'not all'
 lastSheet=0;fitSheet();sheet.scrollTop=0;queuePaint()
}
$('mobileMode').onclick=()=>switchView(!document.body.classList.contains('simulate'))
const viewChange=()=>{if(mobileQuery.matches&&document.body.classList.contains('simulate'))switchView(false)}
if(mobileQuery.addEventListener)mobileQuery.addEventListener('change',viewChange)
else mobileQuery.addListener(viewChange)
fitSheet()
window.visualViewport?.addEventListener('resize',fitSheet)
window.addEventListener('resize',()=>{fitSheet();if(photos.length&&!busy)queuePaint()})
grip.onpointerdown=e=>{gripDrag=[e.clientY,grip.getBoundingClientRect().top-document.querySelector('header').offsetHeight];grip.setPointerCapture(e.pointerId)}
grip.onpointermove=e=>{if(!gripDrag)return;lastSheet=Math.max(110,Math.min(innerHeight-280,gripDrag[1]+e.clientY-gripDrag[0]));fitSheet()}
grip.onpointerup=e=>{if(gripDrag&&Math.abs(e.clientY-gripDrag[0])<5){lastSheet=gripDrag[1]>innerHeight*.41?Math.round(innerHeight*.31):Math.round(innerHeight*.56);fitSheet()}gripDrag=null}
grip.onpointercancel=()=>gripDrag=null
const imgThumbs=new WeakMap()
let renderRAF=0,kitSwitch=false,faceTimer
function queuePaint(){
 if(!renderRAF)renderRAF=requestAnimationFrame(()=>{renderRAF=0;if(!playing&&!busy)draw()})
}
function thumbFor(im){
 if(!imgThumbs.has(im)){
 const t=canvas(160,132),g=t.getContext('2d'),z=Math.max(t.width/im.width,t.height/im.height)
 g.drawImage(im,(t.width-im.width*z)/2,(t.height-im.height*z)/2,im.width*z,im.height*z)
 imgThumbs.set(im,t.toDataURL('image/jpeg',.81))
 }
 return imgThumbs.get(im)
}
const preTree=["./assets/dea42df26d9e7e4f.png", "./assets/6c2c673b78de156d.png", "./assets/b6fa224439211153.png", "./assets/9289ed0f9bf0232e.png", "./assets/a4a1dcd8f3ec1f8d.png", "./assets/14e347fcc7f72afa.png", "./assets/9b236bb0a40e7e7b.png", "./assets/93cbe5e6275f7e70.png"].map(src=>{const el=new Image();el.dataset.url=src;return el})
const visibleTasks=new WeakMap()
const visibleObserver=window.IntersectionObserver?new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
  visibleObserver.unobserve(item.target)
  const run=visibleTasks.get(item.target);visibleTasks.delete(item.target)
  if(run)run()
 }
},{rootMargin:'90px'}):null
function onVisible(node,run){
 if(!visibleObserver){run();return}
 visibleTasks.set(node,run);visibleObserver.observe(node)
}
function loadTree(im){
 if(!im.getAttribute('src'))im.src=im.dataset.url
}
const packedTrees={'5/0/7/1':preTree[6],'4/3/11/4':preTree[7]}

const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
function msg(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,3000)}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function label(t,x,y,font,color,max=950){c.font=font;c.textAlign='center';c.fillStyle=color;c.fillText(t,x,y,max)}
function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function shadow(){c.shadowColor='#1e0e0a66';c.shadowBlur=13;c.shadowOffsetY=7}
function off(){c.shadowColor='transparent'}
const bg=canvas(1080,1440)
function makeBorder(i,w,h,[overall,lower,tint]=[100,100]){
 const s=Math.min(w,h)*overall/100000,p=Math.ceil(s*100)
 const baseline=[92,38,29,66,34,43,58,42,49,49,60,57,54,51,70,51,46,94][i]
 const extra=Math.round(Math.max(0,lower/100-1)*baseline*s)
 const c=document.createElement('canvas');c.width=w+2*p;c.height=h+2*p+extra;c.inset=p;c.footScale=Math.min(1,lower/100);
 const g=c.getContext('2d');g.translate(p,p);g.scale(s,s);const W=w/s,H=(h+extra)/s;
 const cream='#fffaf0',brown='#604e40',red='#bc5e62',blue='#80abba',pink='#e49a9d'
 function fill(color,x,y,l,b){g.fillStyle=color;g.fillRect(x,y,l,b)}
 const shade=(n,fallback)=>tint?'#'+tint.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*(1-Math.abs(n))+255*Math.max(n,0)).toString(16).padStart(2,'0')).join(''):fallback
 function rim(color,m,t=1,b=m){g.fillStyle=i===7||i===8?color:i===15?shade(-.2,color):tint||color;g.fillRect(-m,-m,W+2*m,H+m+b);if(t){g.strokeStyle='#87725870';g.lineWidth=t;g.strokeRect(-m,-m,W+2*m,H+m+b)}}
 function loop(m,step,offset,col,thick=0){g.beginPath();let A=[[-m,-m],[W+m,-m],[W+m,H+m],[-m,H+m]]
 A.forEach(([x,y],k)=>{let [a,b]=A[(k+1)%4],dx=a-x,dy=b-y,L=Math.hypot(dx,dy),n=Math.ceil(L/step);for(let j=0;j<n;j++){let t=j/n,d=offset(j,n,k);g.lineTo(x+t*dx+d*dy/L,y+t*dy-d*dx/L)}});g.closePath();if(thick){g.lineJoin='round';g.lineWidth=thick;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}}
 let seed=11;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 if(i===0){rim(cream,36,1.8,92)}
 if(i===1){rim('#fff8e9',38);for(let a of [12,29])loop(a,6,(j,n,k)=>Math.sin(j*.14+k)*2+rand()*2,'#574e46',a===12?4:2)}
 if(i===2){rim('#fffff9',29);for(let [x,y,r] of [[W*.19,-23,-.09],[W*.81,H+22,-.095]]){g.save();g.translate(x,y);g.rotate(r);g.globalAlpha=.88;fill('#d3e5e5',-158,-34,316,68);g.globalAlpha=.45;for(let a=-158;a<158;a+=28)fill('#649eb2',a,-34,10,68);for(let b=-34;b<34;b+=28)fill('#649eb2',-158,b,316,10);g.restore()}}
 if(i===3){rim('#fcf3dd',66,0);g.globalCompositeOperation='destination-out';for(let axis of [0,1]){let len=(axis?H:W)+132,N=Math.round(len/51);for(let j=0;j<N;j++)for(let u of [-66,(axis?W:H)+66]){let v=-66+(j+.5)*len/N;g.beginPath();g.arc(axis?u:v,axis?v:u,14,0,7);g.fill()}}g.globalCompositeOperation='source-over';g.lineWidth=4;g.strokeStyle=red;g.strokeRect(-23,-23,W+46,H+46)}
 if(i===4){rim('#f9f2dd',34);for(let x of [0,W])for(let y of [0,H]){g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1);g.beginPath();g.moveTo(-39,-39);g.lineTo(110,-39);g.lineTo(-39,110);g.closePath();g.fillStyle='#534c45';g.fill();g.strokeStyle='#baa58d';g.lineWidth=3;g.beginPath();g.moveTo(-34,85);g.lineTo(85,-34);g.stroke();g.restore()}}
 if(i===5){rim('#f8dcd6',43);g.strokeStyle='#ae505b';g.lineWidth=5;g.lineCap='round';g.setLineDash([16,13]);g.strokeRect(-22,-22,W+44,H+44)}
 if(i===6){loop(51,3,j=>rand()*12+5*Math.sin(j*.13)+3*Math.sin(j*.41),shade(.38,cream));loop(40,4,j=>rand()*9+6*Math.cos(j*.12),tint||'#efdfc4')}
 if(i===7){loop(42,2,(j,n)=>14*Math.cos(2*Math.PI*j*Math.round(n*2/86)/n),tint||'#90baca');rim('#f7f3e9',19,0)}
 if(i===8){fill(tint||blue,-49,-17,W+66,H+66);fill(shade(.48,pink),-19,-48,W+67,H+67);rim(cream,24,0)}
 if(i>=9){
 const pine='#124938',leaf='#317657',wine='#9e1933',ruby='#d82e3d',gold='#efbe62',ice='#91c2d5',night='#182f4b'
 g.lineCap='round';g.lineJoin='round'
 function at(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
 function path(d,col,k,l){const q=new Path2D(d);if(col){g.fillStyle=col;g.fill(q)}if(k){g.strokeStyle=k;g.lineWidth=l;g.stroke(q)}}
 function line(x,y,X,Y,k,l){path('M'+x+' '+y+'L'+X+' '+Y,null,k,l)}
 function dot(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function ring(m,k,l){g.strokeStyle=k;g.lineWidth=l;g.strokeRect(-m,-m,W+2*m,H+2*m)}
 function sides(fn){[[0,0,W],[W,0,H],[W,H,W],[0,H,H]].forEach(([x,y,L],j)=>at(x,y,j*Math.PI/2,()=>fn(L,j)))}
 function corners(fn){sides((L,j)=>fn(j))}
 function repeat(L,gap,pad,fn){let n=Math.max(1,Math.round((L-pad*2)/gap));for(let j=0;j<=n;j++)fn(pad+j*(L-2*pad)/n,j)}
 function star(x,y,r,k){at(x,y,0,()=>{g.scale(r,r);path('M0 -1Q.11 -.14 .8 0Q.12 .1 0 1Q-.11 .12 -.8 0Q-.12 -.12 0 -1',k)})}
 function frost(x,y,s){at(x,y,.22,()=>{g.scale(s,s);for(let n=0;n<6;n++){g.rotate(Math.PI/3);path('M0 0V-49 M-15 -32L0 -18L15 -32 M-11 -44L0 -33L11 -44',null,'#fff',6);dot(0,-49,4,'white')}})}
 function ribbon(x,y,k){
 at(x,y,0,()=>{for(let u of [-1,1]){g.save();g.scale(u,1)
 path('M0 -3Q31 34 92 62L57 66L54 91Q11 69 0 -3',k,wine,3)
 path('M0 0C78 -67 118 -74 113 -10S39 25 0 0',k,wine,4)
 path('M8 0Q93 -19 93 5Q90 29 8 0','#80192a')
 path('M25 -10Q66 -40 92 -41',null,'#ffad94',4);g.restore()}
 dot(0,0,19,wine);dot(0,-4,16,ruby)})
 }
 if(i===9){
 rim('#fff7dd',49);ring(40,pine,10);ring(16,gold,4)
 sides(L=>repeat(L,108,124,(x,j)=>star(x,-25,j%2?11:19,gold)))
 corners(j=>at(-18,-18,0,()=>{
 for(let t of [0,Math.PI/2])at(0,0,t,()=>{if(t)g.scale(1,-1)
 path('M0 0Q26 -7 34 -40Q61 -21 81 -37Q87 -11 129 -6Q94 7 88 30Q60 14 44 38Q32 10 0 0',t?pine:leaf,pine,3)
 line(0,0,103,-4,'#b8cb76',4)})
 for(let [x,y] of [[-15,-16],[20,-11],[-7,19]]){dot(x,y,21,wine);dot(x,y-3,18,ruby);dot(x-5,y-9,5,cream)}
 }))
 }
 if(i===10){
 rim(wine,60);g.save();g.beginPath();g.rect(-60,-60,W+120,H+120);g.clip()
 for(let j=0;j<2;j++){g.save();if(j)g.transform(0,1,1,0,0,0)
 for(let x=-47;x<Math.max(W,H)+70;x+=119){fill('#082e29bd',x,-60,44,Math.max(W,H)+120);fill('#ffce7a',x+20,-60,3,Math.max(W,H)+120);fill('#ffebc788',x+75,-60,4,Math.max(W,H)+120)}g.restore()}
 g.restore();ring(7,cream,14);ring(59,gold,3);ribbon(W/2,-32,ruby)
 }
 if(i===11){
 rim(cream,57);g.save();g.beginPath();g.rect(-56,-56,W+112,H+112);g.clip()
 for(let x=-H-140;x<W+150;x+=115){line(x-80,-80,x+H+80,H+80,ruby,36);line(x-37,-80,x+H+123,H+80,wine,8)}
 g.restore();ring(6,cream,13);ring(56,wine,3)
 }
 if(i===12){
 rim('#0e4036',54);ring(4,cream,9)
 sides((L,k)=>{line(-28,-32,L+28,-32,'#091f23',7)
 repeat(L,99,32,(x,j)=>at(x,-29,.34*Math.sin(j*4),()=>{
 const col=['#ff5356','#ffc84b','#85ecd9','#ffeace'][(k+j)%4]
 g.shadowColor=col;g.shadowBlur=12*s;path('M-10 -8C-38 39 37 39 10 -8Z',col);g.shadowBlur=0;dot(-5,6,5,cream);fill('#997840',-10,-14,20,9)
 }))});corners(()=>star(-28,-28,29,gold))
 }
 if(i===13){
 loop(51,3,(j,n)=>13*Math.cos(2*Math.PI*j*Math.round(n*3/83)/n),shade(-.23,'#a95427'));ring(32,tint||'#c77438',38);ring(10,cream,7)
 sides(L=>repeat(L,80,40,(x,j)=>{if(j%2)dot(x,-32,9,cream);else star(x,-34,20,cream)}))
 corners(()=>at(-23,-23,0,()=>{dot(0,0,43,cream);dot(0,0,36,ruby);for(let j=0;j<6;j++){g.rotate(Math.PI/3);path('M0 0Q-8 -23 0 -37Q11 -36 18 -32Q-3 -24 0 0',cream)}}))
 }
 if(i===14){
 rim('#a02038',70);ring(5,cream,10);ring(64,cream,7)
 sides(L=>repeat(L,72,36,(x,j)=>at(x,-35,0,()=>{
 if(j%2){path('M-19 0L0 -18L19 0L0 18Z',null,gold,6);dot(0,0,5,cream)}
 else for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)if(!u||!v||Math.abs(u)===Math.abs(v)&&Math.abs(v)<3)fill(cream,u*7-3,v*7-3,6.8,6.8)
 })));corners(()=>star(-33,-33,35,gold))
 }
 if(i===15){
 rim('#6899b3',51);ring(26,tint||ice,39);ring(7,'white',13)
 sides(L=>repeat(L,63,65,(x,j)=>{if(j%3)dot(x,-29,6,'white');else frost(x,-26,.46)}))
 corners(()=>{dot(-24,-24,60,shade(.1,'#80aec7'));frost(-24,-24,1.24)})
 }
 if(i===16){
 rim(night,46);ring(42,gold,5);ring(8,gold,6)
 sides(L=>repeat(L,62,55,(x,j)=>{if(j%3)dot(x,-25,4,cream);else star(x,-25,18,gold)}))
 corners(()=>{at(-22,-22,.785,()=>{fill(gold,-34,-34,68,68);fill(night,-28,-28,56,56)});star(-22,-22,33,gold)})
 }
 if(i===17){
 rim('#fff6df',27,1,94);ring(16,pine,5);fill(shade(.36,'#cfe7eb'),-27,H,W+54,94)
 repeat(W,115,44,(x,j)=>at(x,H+80,0,()=>{
 if(j%3===1){path('M0 -74L-32 -27H-21L-43 0H43L23 -27H31Z',pine);star(0,-66,12,gold)}
 else{let col=[wine,leaf,'#c47636',night][j%4];fill(col,-41,-46,82,46);path('M-48 -42L0 -76L48 -42Z',col);path('M-48 -42L0 -76L48 -42',null,cream,10);for(let u of [-25,14])fill('#ffe395',u,-33,12,17)}
 }));fill(cream,-27,H+80,W+54,14)
 }
 }
 g.resetTransform();g.clearRect(p,p,w,h)
 if(extra){g.globalCompositeOperation='destination-over';fill(tint||cream,p,p+h,w,extra)}
 return c
}
const names=["丝带黑猫","靴子树","瞌睡手套","格子礼盒","派对雪人","蓝结铃铛","松枝靴","白鸽挂球","蓝衫腊肠","雪地来信","雪橇票","欢乐票","十二月松林","菱格雪花","暖心祝福","候鸟邮票","灯串收据","红格胶带","金星胶带","雪点胶带","雪夜车票","初雪月历","冬青便签","雪屋邮票","知更鸟邮票","红金挂球","奶油纸星","金色闪光","八角星","星光花体","雪夜印字","初雪手书","MerryChristmas","JoyToTheWorld","LetItSnow","Dec25","WithLove","WinterWishes","SilentNight","Noël","SnowDay","WarmHugs","八芒星","月牙","冰蓝挂球","流星","奶油吐司","红果冬青","雪花","红球小猎犬","冰晶礼盒","蝴蝶结","星光水滴","圣诞树","星星","水晶心","金铃","花束三花","紫晶松果","","晴天比熊","星月坠","冬青花环","天使翼","珍珠贝","香水瓶","雾蓝云笺","蔷薇花笺","星月折笺","流光花体","冰晶印字","鎏金手书","星河细体","午睡橘猫","缎带星星","雪花手套","蓝结礼盒","珍珠灵缇","桃粉挂球","糖粒小树","飞翼情书","并肩看月亮","草莓奶糕","糖霜姜饼人","黄油可颂","樱桃布丁","姜饼小屋","花环甜甜圈","橙香热红酒","扭结面包","树桩蛋糕","蓝莓华夫饼","红格牛奶","圣诞树杯糕"],sources=["./assets/0631dfef62efd155.png","./assets/830bd08026263f68.webp","./assets/472fa3fd7322b1f9.webp","./assets/f6a2e0a08dd6c726.webp","./assets/c801e956a8804bd6.webp","./assets/74198437a7e0830b.webp","./assets/c8bd846d15ad7f78.webp","./assets/ea143d901d94e548.webp","./assets/8ce957233090b529.png","./assets/36e4219cbc48be90.webp","./assets/a406be50ed1f7383.webp","./assets/391a6328004e13ba.webp","./assets/5bac0a91d2819cd1.webp","./assets/aa1072176f8c65c8.webp","./assets/bbdc92cd06ddef89.webp","./assets/26b6019fdba114b3.webp","./assets/e28915fee38852fa.webp","./assets/70a7269a1f813780.webp","./assets/afa0584739ee5d2a.webp","./assets/b011a312bc9735e3.webp","./assets/dfc190e5b8665f73.webp","./assets/4a26296b9291186e.webp","./assets/4e30634584304fef.webp","./assets/19c0ed3efb111c39.webp","./assets/de5c6e59c146ef11.webp","./assets/c21c4a7475952875.webp","./assets/ff170ac378d2400c.webp","./assets/63185648606e5a39.webp","./assets/de5c3f4412951f8d.webp","./assets/45adf9456445da21.webp","./assets/70fa4b694d8122e1.webp","./assets/78eed278a48c9c31.webp","./assets/a9d5888bb346a2af.webp","./assets/5a9ef2a69d0c72e6.webp","./assets/ed018956aa17d1a6.webp","./assets/f5b7f333cb38add8.webp","./assets/3f48a44ee350f456.webp","./assets/f42b417580458fb3.webp","./assets/a1f03d4586269151.webp","./assets/bdd6d24d2c728859.webp","./assets/e9c2d5b009e98238.webp","./assets/585b9c3963c05a6f.webp","./assets/fcd6bd636258f924.webp","./assets/3d903bbf9aa59b0a.webp","./assets/bdf2316e24349f8d.webp","./assets/2365f252363b1db3.webp","./assets/09de8360dee19799.png","./assets/38e2f89fef04d793.webp","./assets/ca7208d8621a028a.webp","./assets/b59a3db97d6b03b4.png","./assets/5216b2a0ec5a6ae2.webp","./assets/0d5387bf8f24b9d6.webp","./assets/ae9cbe9f2aea328e.webp","./assets/efcb1a17c55a4f3b.webp","./assets/88c2045b66fa48d7.webp","./assets/10f0b7758142be43.webp","./assets/744c46bb971d8fdd.webp","./assets/64695f0a18375590.png","./assets/42c0e761e56feba0.webp",null,"./assets/a7a5b2c6bdf5a4a1.png","./assets/0458a4642756b0bd.webp","./assets/49066ff3c0b290ab.webp","./assets/cfe5e9dcac9c3e22.webp","./assets/079834ade55b0232.webp","./assets/161934ad1653d35c.webp","./assets/bb3cb3dceb8ae4a3.webp","./assets/fe7221ac54f37c00.webp","./assets/16cbe33d021f27b0.webp","./assets/2996eba1e26b190f.webp","./assets/b8b87da6ca3cddde.webp","./assets/dfc4f98f17c2e71f.webp","./assets/38ef9665d67cfbc6.webp","./assets/8ac74a2972d84b54.png","./assets/14f30f33895e43ca.webp","./assets/510402ced02a26dd.webp","./assets/c71cde8fa3ee8719.webp","./assets/398cded6901325e0.png","./assets/d81f91ffafcf6be7.webp","./assets/d8499226e19e3a9e.webp","./assets/9f5383f6bad4cf73.webp","./assets/6a93e48d7c5ad8ae.png","./assets/0468ca0ab9d9957e.webp","./assets/86216ef815397f53.webp","./assets/7fbd1a28e3d95445.webp","./assets/215735e3bcab4b6e.webp","./assets/4375486d522e6c98.webp","./assets/3941ff28893b0a67.webp","./assets/0d1e11599f3c9283.webp","./assets/6fdc060ddce21826.webp","./assets/7abe0e9a02700c86.webp","./assets/c99e12874c713e2c.webp","./assets/28877702f318bcb5.webp","./assets/1a621190ccbb2003.webp"],decals=new Array(sources.length)
const blankTile=canvas(362,362)
const failedPreviews=new Set()
document.addEventListener('error',event=>{
 const img=event.target
 if(img.tagName==='IMG'&&img.getAttribute('src')?.startsWith('./assets/')){
  failedPreviews.add(img)
  if(!document.getElementById('boot'))msg('预览图片加载失败 · '+(img.closest('button')?.textContent||'主题图标'))
 }
},true)
window.addEventListener('online',()=>{
 for(const img of failedPreviews)if(img.isConnected)img.src=img.src
 failedPreviews.clear()
})
const readyTiles=new Map(),tileFailures=new Set()
window.addEventListener('online',()=>{for(const k of [...tileFailures])ensureTile(k)})
function imageReady(src){
 return new Promise((ok,fail)=>{
 const im=new Image();im.decoding='async';im.onload=()=>ok(im);im.onerror=()=>fail(new Error('未能读取 '+(src.startsWith('./')?src.split('/').pop():'图片')));im.src=src
 })
}
function ensureTile(k){
 if(decals[k])return Promise.resolve(decals[k])
 tileFailures.delete(k);if(!readyTiles.has(k))readyTiles.set(k,imageReady(sources[k]).then(im=>{
 decals[k]=im;readyTiles.delete(k);delete bounds[k]
 const thumb=libraryTiles.get(k)?.querySelector('canvas')
 if(thumb)paintLibraryPreview(k,thumb)
 if(!kitSwitch&&stickers.some(s=>s.k===k))queuePaint()
 return im
 }).catch(()=>{readyTiles.delete(k);tileFailures.add(k);if(libraryTiles.has(k))paintLibraryPreview(k,libraryTiles.get(k).querySelector('canvas'));msg('「'+names[k]+'」加载失败，点击贴纸或导出可重试');return blankTile}))
 return readyTiles.get(k)
}
function tileFor(k){if(decals[k])return decals[k];if(!tileFailures.has(k))ensureTile(k)
 if(groupOf.get(k)===9)return wordFallback(k)
 const preview=libraryTiles.get(k)
 return previewSheet&&preview?preview.querySelector('canvas'):blankTile}
const hitTile=canvas(362,362),hitCtx=hitTile.getContext('2d',{willReadFrequently:true})
function hitSticker(layer,x,y){
 hitCtx.clearRect(0,0,362,362);hitCtx.drawImage(layer,0,0,362,362)
 return hitCtx.getImageData(x,y,7,7).data.some((v,j)=>j%4===3&&v>38)
}

const edges=['奶油相纸','铅笔双线','蓝格胶带','齿孔邮票','旧相册角','樱桃缝线','撕边信纸','海盐波浪','粉蓝套印','冬青红果','格纹礼盒','拐杖糖','平安夜彩灯','姜饼糖霜','北欧针织','冰晶初雪','金星午夜','圣诞小镇']

let slots=[[538,233,239,279,-4],[364,470,258,254,-7],[652,478,340,245,5],[347,748,426,309,-3],[728,742,282,311,6],[205,1046,236,319,4],[502,1056,376,329,-4],[849,1029,272,339,4]]
let order=slots.map((_,i)=>i),presets=[3,0,2,1,0,0,6,0],styles=presets.slice(),cache=new Map()
const arrangements=[{"pics":[[151,38,64,82,-2],[91,134,88,67,-4],[192,142,77,97,4],[61,216,116,80,2],[33,310,129,91,-3],[183,281,145,115,2]],"props":[[113,100,32,23,-9],[231,128,17],[75,193,23],[242,259,46,20,6],[43,276,12],[169,337,20],[286,399,32,15,-7]],"name":"大图错落"},{"pics":[[148,41,66,74,3],[113,128,134,61,-2],[83,202,194,94,1],[32,314,83,85,-4],[129,310,101,103,0],[243,311,85,89,4]],"props":[[141,115,19],[232,97,25,16,13],[89,174,26],[241,196,33,11,-6],[65,264,31],[294,276,24,30,9],[181,306,39,12,-5],[104,395,19]],"name":"中间横幅"},{"pics":[[144,49,79,58,-3],[102,123,64,111,3],[181,121,80,76,-4],[62,249,106,70,-3],[182,212,109,105,2],[76,333,214,76,0]],"props":[[133,101,23],[227,124,26,13,-9],[83,224,22,28,-10],[216,204,26,12,4],[287,225,16],[50,353,32],[174,326,21],[308,364,26,41,9]],"name":"全景收底"},{"pics":[[149,37,64,78,-2],[98,126,61,72,-5],[172,133,83,64,4],[73,211,125,87,-2],[212,211,65,75,4],[36,308,66,85,2],[115,311,117,99,-2],[245,297,79,96,3]],"props":[[119,98,26,19,-12],[226,126,19],[118,203,35,13,6],[55,266,27],[208,298,37,16,-6],[285,258,19],[106,382,23],[248,390,32,16,10]],"name":"双主照"},{"pics":[[144,42,72,61,2],[100,116,75,65,-3],[188,117,71,62,4],[58,217,65,87,-4],[137,194,101,132,1],[252,226,55,88,3],[35,335,124,73,-2],[173,341,152,66,2]],"props":[[129,91,22],[224,110,26,13,-6],[106,199,33,16,6],[262,197,24],[46,301,19],[118,319,23,14,-8],[270,327,30,11,-4],[171,393,20]],"name":"中央竖照"},{"pics":[[150,42,61,80,-3],[109,137,143,72,2],[67,225,95,78,-3],[176,225,107,77,4],[26,326,67,72,-5],[106,318,72,94,-1],[190,320,60,78,3],[263,320,71,86,-2]],"props":[[120,117,24,17,-10],[220,129,20],[101,211,18],[252,202,31],[59,296,23],[162,310,37,14,-7],[301,287,24,27,9],[250,399,20]],"name":"四图铺底"},{"pics":[[152,36,57,72,2],[110,121,61,65,-3],[184,120,65,72,4],[76,202,60,78,-4],[149,205,68,86,1],[230,211,55,70,-2],[31,294,62,95,3],[106,305,69,99,-2],[188,304,59,91,3],[260,295,68,96,-3]],"props":[[133,103,19],[232,110,29,15,-9],[168,196,30,13,8],[64,228,22],[247,291,31,15,-5],[65,286,26,13,-9],[182,350,17],[303,388,31,17,5]],"name":"逐层展开"},{"pics":[[154,33,52,59,-2],[115,105,61,49,3],[188,105,59,50,-3],[82,169,114,66,-2],[210,167,66,69,3],[54,250,72,57,4],[139,249,72,60,-2],[224,251,77,55,3],[31,324,117,78,-4],[163,325,163,84,1]],"props":[[136,89,15],[216,96,26,12,9],[102,157,21,10,-8],[250,164,16],[73,230,22],[195,243,28,11,-5],[301,300,22],[111,318,29,12,6],[157,380,19]],"name":"五层交错"},{"pics":[[146,39,68,66,3],[107,120,146,62,-2],[67,208,58,88,-4],[139,196,86,103,0],[239,207,55,88,3],[23,327,47,70,-4],[82,313,55,94,2],[149,315,62,83,-1],[223,312,53,99,-2],[288,325,48,72,4]],"props":[[143,113,23,13,-9],[228,94,21],[86,189,21],[236,192,37,14,6],[54,255,15],[307,278,22],[80,311,29,12,-3],[182,306,18],[277,319,24,11,8],[217,402,15]],"name":"扇形铺底"}]
arrangements[2]={name:'山巅三角',pics:[[127,40,103,103,-3],[76,146,101,118,-6],[177,153,112,106,5],[24,271,92,116,-5],[118,258,121,144,2],[240,271,93,117,5]],props:[]}
arrangements[4]={name:'交错双景',pics:[[140,33,81,79,-4],[90,110,77,98,-6],[166,115,108,86,4],[55,211,133,98,3],[187,202,115,105,-4],[26,309,87,88,-6],[114,303,115,102,3],[230,308,100,89,-3]],props:[]}
const customProps={
 2:[[9,339,352,.56,-10],[0,739,331,.47,9],[5,523,486,.25,8],[14,242,767,.51,6],[8,164,650,.43,-12],[12,834,831,.49,7],[3,371,1104,.35,9],[1,924,1168,.39,6],[16,683,1174,.4,-5]],
 4:[[9,338,296,.46,-11],[0,739,271,.46,9],[5,486,393,.24,11],[14,318,610,.49,-5],[8,881,583,.43,8],[12,694,929,.42,6],[3,365,946,.33,-9],[1,891,1172,.41,7],[16,184,1153,.42,-5]]
}
const baseSlots=slots,originalEdges=presets,states=new Map()
const androidPicker=/Android/i.test(navigator.userAgent)
let current=-1,bank=[],keys=[0,1,2,3,4,5,6,7],loadingFiles=false
const layoutName=id=>id<0?'原版 · 紧密拼贴':arrangements[id].pics.length+'ABC'[id%3]+' · '+arrangements[id].name
const layoutImages=["./assets/arrangement-0.jpg", "./assets/arrangement-1.jpg", "./assets/arrangement-2.jpg", "./assets/arrangement-3.jpg", "./assets/arrangement-4.jpg", "./assets/arrangement-5.jpg", "./assets/arrangement-6.jpg", "./assets/arrangement-7.jpg", "./assets/arrangement-8.jpg", "./assets/arrangement-9.jpg"]
let hidePhotos=false,demo=false
function layoutPreview(id){
 if(demo&&!hidePhotos)return layoutImages[id+1]
 const rects=id<0?baseSlots.map(([x,y,w,h,r])=>[x-w/2,y-h/2,w,h,r]):arrangements[id].pics.map(([x,y,w,h,r])=>[x*3,y*3,w*3,h*3,r])
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1440">'+rects.map(([x,y,w,h,r])=>'<rect transform="rotate('+r+' '+(x+w/2)+' '+(y+h/2)+')" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="white" stroke="#866f59" stroke-width="7"/><path d="M'+(x+w/2-23)+' '+(y+h/2)+'h46m-23 -23v46" fill="none" stroke="#ae9f91" stroke-width="7" stroke-linecap="round"/>').join('')+'</svg>')
}
$('photoVis').onclick=()=>{
 if(busy||!photos.length)return
 if(freeMode)setFree(false)
 hidePhotos=!hidePhotos;document.querySelectorAll('#kitList img').forEach((img,i)=>{if(img.hasAttribute('src'))img.src=demo&&!hidePhotos?kitThumbs[i]:emptyThumbs[i]});document.body.classList.toggle("blank",hidePhotos)
 $('photoVis').textContent=hidePhotos?'显示照片':'隐藏照片'
 $('photoVis').setAttribute('aria-pressed',hidePhotos)
 document.querySelectorAll('[data-layout]').forEach(btn=>btn.querySelector('img').src=layoutPreview(+btn.dataset.layout))
 if(!playing)update()
}
const fxRoot=$('fxPanel'),fxState=[]
const snowBranch='M0 0V-25 M-8 -14L0 -7L8 -14 M-6 -21L0 -15L6 -21'
const starShape='M0 -27 Q3 -4 20 0 Q3 4 0 27 Q-3 4 -20 0 Q-3 -4 0 -27Z'
const crystal=new Path2D(),gleam=new Path2D(starShape)
for(let i=0;i<6;i++)crystal.addPath(new Path2D(snowBranch),new DOMMatrix().rotate(i*60))
const snowIcon=Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="'+snowBranch+'"/>').join('')
const fxPresets=[[22,92,31,100],[12,84,36,100]]
for(const [j,title] of ['雪花','星星'].entries()){
 const id=j?'star':'snow',unit=j?'颗':'片'
 const tile=document.createElement('div');tile.className='fxTile '+id
 tile.innerHTML='<div class="fxHead"><button class="fxPlus" aria-label="增加一'+unit+title+'"><svg viewBox="-32 -32 64 64" aria-hidden="true">'+(j?'<path fill="#ffda76" d="'+starShape+'"/><path fill="#fff8dc" transform="scale(.5)" d="'+starShape+'"/><path fill="#fff2af" transform="translate(19 -18) scale(.36)" d="'+starShape+'"/>':'<g stroke="white" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2">'+snowIcon+'</g>')+'</svg>'+title+'<span>＋1</span></button><button class="fxMinus" aria-label="减少一'+unit+title+'">−1</button><button class="link fxClear">清空</button></div>'
 const state={values:fxPresets[j].slice(),elapsed:0,rows:[]}
 fxState.push(state)
 function sync(){
  state.rows.forEach(([input,out],i)=>{const v=state.values[i];input.value=v;out.textContent=i===0?v+unit:i===3?Number((v/100).toFixed(2))+'×':v+'%';input.setAttribute('aria-valuetext',out.textContent)})
  tile.querySelector('.fxMinus').disabled=tile.querySelector('.fxClear').disabled=!state.values[0]
  tile.querySelector('.fxPlus').disabled=state.values[0]>=100
 }
 state.sync=sync
 const change=n=>{state.values[0]=Math.max(0,Math.min(100,n));sync()}
 tile.querySelector('.fxPlus').onclick=()=>change(state.values[0]+1)
 tile.querySelector('.fxMinus').onclick=()=>change(state.values[0]-1)
 tile.querySelector('.fxClear').onclick=()=>change(0)
 ;['数量','大小','覆盖范围',j?'闪烁速度':'飘落速度'].forEach((name,i)=>{
 const row=document.createElement('label');row.className='fxLine'
 row.innerHTML='<span>'+name+'</span><input id="'+id+i+'" aria-label="'+title+name+'" type="range" min="'+[0,45,10,25][i]+'" max="'+[100,180,100,300][i]+'" step="'+[1,1,1,5][i]+'"><output></output>'
 const input=row.querySelector('input');state.rows.push([input,row.lastChild]);input.oninput=()=>{state.values[i]=+input.value;sync()};tile.append(row)
 })
 sync();$('fxCards').append(tile)
}
$('fxReset').onclick=()=>{fxState.forEach((s,i)=>{s.values=fxPresets[i].slice();s.sync()});$('overPics').checked=true;$('enterPics').checked=false}
$('fxJump').onclick=()=>panel(6)
let fxRAF,fxLast=0,fxPaused=false,fxIntro=0
function fxWatch(){
 cancelAnimationFrame(fxRAF);fxLast=0
 function step(now){
 if(tab!==6)return
 if(!document.hidden&&!playing&&!busy&&!fxPaused&&!document.querySelector('dialog[open]')){
 if(!fxLast||now-fxLast>=30){
 const delta=fxLast?Math.min(.12,(now-fxLast)/1000):0;fxLast=now
 for(const s of fxState)s.elapsed+=delta*s.values[3]/100
 fxIntro+=delta;draw(fxIntro%8)
 }
 }else fxLast=0
 fxRAF=requestAnimationFrame(step)
 }
 fxIntro=0;if(tab===6)fxRAF=requestAnimationFrame(step)
}
$('fxPause').onclick=()=>{fxPaused=!fxPaused;$('fxPause').textContent=fxPaused?'继续播放':'暂停播放'}
$('enterPics').onchange=()=>{fxIntro=0}
fxRoot.addEventListener('input',()=>{if(fxPaused)draw()})
fxRoot.addEventListener('click',()=>{if(fxPaused)draw()})
const fxSeeds=Array.from({length:200},(_,i)=>{
 const r=k=>((i+1)*k)%1
 return {edge:r(.61803399),y:r(.41421356),phase:r(.75487766)*Math.PI*2,z:.67+.45*r(.32471796),rate:.77+.46*r(.56984029)}
})
function flurry(g,time){
 const strength=liveTime===null?1:Math.min(1,Math.sin(Math.PI*liveTime/3)*3)
 if(strength<=0)return
 for(let kind=0;kind<2;kind++){
 const s=fxState[kind],[count,size,area,speed]=s.values,t=playing||busy?time*speed/100:s.elapsed
 for(let i=0;i<count;i++){
 const {edge,y,phase,z,rate}=fxSeeds[i+100*kind],side=i%2
 const wave=phase+t*.86*rate,scale=z*size/100
 const dist=25+(540*area/100-25)*edge+Math.sin(wave)*(kind?4:15)
 const x=side?1080-dist:dist
 g.save()
 if(kind){
 const pulse=(.5+.5*Math.sin(phase+t*2.8*rate))**1.6
 g.translate(x,32+1376*y+Math.sin(wave)*5);g.rotate(.15*Math.sin(wave))
 const r=scale*(.42+.75*pulse);g.scale(r,r);g.globalAlpha=(.52+.48*pulse)*strength
 g.shadowColor='#ffc954';g.shadowBlur=5+13*pulse;g.fillStyle='#ffdb72';g.strokeStyle='#b57930';g.lineWidth=2;g.stroke(gleam);g.fill(gleam)
 g.shadowBlur=0;g.scale(.5,.5);g.fillStyle='#fffbea';g.fill(gleam)
 }else{
 const pos=(y+t*.119*rate)%1
 g.globalAlpha=strength;g.translate(x,pos*1560-60);g.rotate(phase+t*.43*rate+.14*Math.sin(wave));g.scale(scale,scale)
 g.lineCap='round';g.lineJoin='round'
 g.strokeStyle='#457599b0';g.lineWidth=6.3;g.stroke(crystal)
 g.strokeStyle='#ffffff';g.lineWidth=3.9;g.stroke(crystal)
 }
 g.restore()
 }
 }
}
function layoutButton(id){
 const btn=document.createElement('button')
 btn.dataset.layout=id
 const img=new Image(),title=document.createElement('span')
 img.loading="lazy";img.src=layoutPreview(id);img.alt='';title.textContent=layoutName(id)
 btn.append(img,title)
 btn.onclick=()=>{if(loadingFiles)return;changeLayout(id);$('layouts').close()}
 return btn
}
let freeMode=false,freeIndex=-1
const layoutEdits=new Map(),removedPhotos=new Map()
function edits(){
 if(!layoutEdits.has(current))layoutEdits.set(current,new Map())
 return layoutEdits.get(current)
}
function pose(i){return edits().get(i)||{dx:0,dy:0,z:1,angle:0}}
function photoRect(i){
 const [x,y,w,h,r]=slots[i],a=pose(i)
 return [x+a.dx,y+a.dy,w*a.z,h*a.z,r+a.angle]
}
function removed(i){return !photos[i]&&removedPhotos.has(keys[i])}
function lastRemoved(){return Array.from(removedPhotos.keys()).reverse().find(k=>keys.includes(k)&&!photos[keys.indexOf(k)])}
function freeStatus(){
 $('freeToggle').textContent=freeMode?'完成自由编辑':'自由编辑'
 $('freeToggle').setAttribute('aria-pressed',freeMode)
 $('freeToggle').disabled=hidePhotos
 $('freeTools').hidden=!freeMode
 $('freeReset').disabled=freeIndex<0||!edits().has(freeIndex)
 $('freeUndo').disabled=lastRemoved()===undefined
}
function setFree(on){
 if(drag?.free){drag=null;art.style.cursor=''}
 freeMode=on;freeIndex=-1
 if(on)pick=sel=-1
 freeStatus()
}
$('freeToggle').onclick=()=>{if(!busy&&!playing){setFree(!freeMode);draw();if(freeMode&&innerWidth<=800)art.scrollIntoView({block:'nearest'})}}
$('freeReset').onclick=()=>{edits().delete(freeIndex);freeStatus();draw()}
function removeFree(){
 if(loadingFiles)return
 if(!freeMode||freeIndex<0||removed(freeIndex))return
 removedPhotos.set(keys[freeIndex],photos[freeIndex])
 photos[freeIndex]=null;freeIndex=-1;syncBank();update()
}
$('freeUndo').onclick=()=>{
 if(loadingFiles)return
 const k=lastRemoved()
 if(k===undefined)return
 freeIndex=keys.indexOf(k);photos[freeIndex]=demo?removedPhotos.get(k):(bank[k]||removedPhotos.get(k));if(!demo&&photos[freeIndex]&&(personal.includes(photos[freeIndex].im)||samples.includes(photos[freeIndex].im)))photos[freeIndex]=null
 removedPhotos.delete(k);syncBank();update()
}
function freeBox(i){
 const [x,y,width,height,r]=photoRect(i),u=1080/art.getBoundingClientRect().width/ratio
 const w=Math.max(22*u,width/2+4*u),h=Math.max(22*u,height/2+4*u)
 const buttons=[['delete',-w,-h],['turn',w,-h],['scale',-w,h],['scale',w,h]].map(([name,a,b])=>{
  const [dx,dy]=local(a,b,-r)
  const keep=(v,m,d)=>m+Math.max(-d+15*u,Math.min(d-15*u,v-m))
  return [name,keep(x+dx,540,540/ratio),keep(y+dy,655,720/ratio)]
 })
 return {x,y,r,u,w,h,buttons}
}
function beginFree(e,x,y){
 const box=freeIndex<0?null:freeBox(freeIndex)
 const hit=box?.buttons.find(([,a,b])=>Math.hypot(x-a,y-b)<=17*box.u)
 if(hit?.[0]==='delete'){removeFree();return}
 let i=hit?freeIndex:photoAt(x,y)
 if(!photos[i])i=-1
 freeIndex=i;freeStatus();draw()
 if(i<0)return
 const [cx,cy]=photoRect(i)
 drag={free:true,i,pid:e.pointerId,action:hit?.[0]||'move',x,y,cx,cy,start:pose(i),prior:edits().get(i)}
 art.setPointerCapture(e.pointerId);art.style.cursor='grabbing'
}
function adjustFree(d,x,y){
 const a={...d.start},dx=x-d.cx,dy=y-d.cy
 if(d.action==='turn')a.angle+=(Math.atan2(dy,dx)-Math.atan2(d.y-d.cy,d.x-d.cx))*180/Math.PI
 else if(d.action==='scale')a.z=Math.max(.25,Math.min(3,a.z*Math.hypot(dx,dy)/Math.max(1,Math.hypot(d.x-d.cx,d.y-d.cy))))
 else{
  const [X,Y]=slots[d.i],u=1080/art.getBoundingClientRect().width/ratio
  const limit=(v,m,d)=>m+Math.max(-d+40*u,Math.min(d-40*u,v-m))
  a.dx=limit(d.cx+x-d.x,540,540/ratio)-X
  a.dy=limit(d.cy+y-d.y,655,720/ratio)-Y
 }
 edits().set(d.i,a);freeStatus();draw()
}
function syncBank(){keys.forEach((key,i)=>{bank[key]=photos[i]})}
function changeLayout(id){
 if(current===id)return
 lastLook=null
 if(freeMode)setFree(false)
 syncBank()
 rememberStickers();states.set(current,{stickers,styles,rimSettings})
 current=id
 const spec=arrangements[id],n=spec?spec.pics.length:8
 slots=spec?spec.pics.map(([x,y,w,h,r])=>[x*3+w*1.5,y*3+h*1.5,w*3-5,h*3-5,r]):baseSlots
 if(demo&&bank[7]?.demoDetail){
  bank[7]=n===6?{...photo(personal[4]),demoDetail:true}:demoDetail()
 }
 keys=id===2?[0,1,3,2,6,7]:n===6?[0,1,2,3,6,7]:n===8?[0,1,2,3,4,5,6,7]:[0,1,2,3,4,8,6,5,9,7]
 photos=keys.map((k,i)=>{
 let p=bank[k];if(!p)return null
 
 return p
})
 order=slots.map((_,i)=>i)
 presets=order.map(i=>originalEdges[i%8])
 cache.clear()
 if(states.has(id)){({stickers,styles,rimSettings}=states.get(id))}
 else{
 styles=presets.slice();rimSettings=slots.map(()=>[100,100])
 let tag=0,icon=0
 stickers=customProps[id]?customProps[id].map(([k,x,y,s,r])=>({k,x,y,s,r})):spec.props.map(([x,y,w,h,r])=>{
 const k=h?[9,14,12,16,11,10][tag++%6]:[0,5,8,3,1,6,7][icon++%7]
 return {k,x:x*3,y:Math.min(y*3,1185),s:Math.min(.57,w*(h?6:5.5)/362),r:r??(icon%2?7:-8)}
 })
 }
 attachStickers();sel=pick=-1;drag=null;applyDensity()
 update()
}
function applyDensity(){
 const v=+$('density').value/100
 $('denseNum').value=Math.round(v*100)+'%'
 slots=(current<0?baseSlots:arrangements[current].pics.map(([x,y,w,h,r])=>[x*3+w*1.5,y*3+h*1.5,w*3-5,h*3-5,r])).map(([x,y,w,h,r])=>{
 const d=current<0?(v-.5)*50:v*56
 return [x,y,w+d,h+d,r]
 })
 cache.clear()
}
$('density').oninput=()=>{applyDensity();queuePaint()}
function layoutStatus(){
 $('operationHint').hidden=tab!==1&&pick<0&&!removedStickers.some(a=>a[0]===stickers)
 $('undoSticker').hidden=!removedStickers.some(a=>a[0]===stickers)
 $('layoutName').textContent=layoutName(current)
 $('layoutThumb').src=layoutPreview(current)
 document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.layout===current))
 const hasBatch=demo||photos.some(Boolean)||bank.some(Boolean)||removedPhotos.size>0
 $('batch').textContent=(hasBatch?'重新选图':'＋ 选择照片')+' · 最多 '+slots.length+' 张'
 $('appendPhotos').hidden=demo||!hasBatch||!photos.some((p,i)=>!p&&!removed(i))
 const missing=photos.filter((x,i)=>!x&&!removed(i)).length
 if(androidPicker){
  const append=$('appendPhotos'),batch=$('batch'),adding=!append.hidden
  $('androidPicker').hidden=false
  $('browseLabel').textContent=adding?'从文件补图':hasBatch?'从文件重选':'文件多选'
  append.style.order='-1'
  append.className='wide red'
  append.textContent='＋ 继续添加 · 还可选 '+missing+' 张'
  batch.className=adding?'':'wide red'
  batch.style.whiteSpace='nowrap'
  if(adding)batch.textContent='重新选图'
 }
 $('layoutHint').textContent=missing?'有 '+missing+' 个空位，点「＋」可多选补图。导出保留白卡，不含加号。':photos.some(p=>p?.repeat)?'标注「复用」的照片可以单独替换。':slots.length===6?'切回更多张的排列可找回其他照片。':''
}
$('layoutOpen').onclick=()=>{if(!loadingFiles)$('layouts').showModal()}
$('layoutClose').onclick=()=>$('layouts').close()
$('layoutBase').append(layoutButton(-1))
arrangements.forEach((_,i)=>{$('layoutGrid').append(layoutButton(i));const b=layoutButton(i);b.onclick=()=>{if(!loadingFiles)changeLayout(i)};$('layoutShortcuts').append(b)})

function defaults(){stickers=[[9,303,319,.61,-12],[0,727,250,.53,11],[5,592,363,.28,14],[14,246,589,.51,6],[8,140,796,.49,-13],[12,875,874,.6,8],[3,339,1117,.42,-10],[1,751,1168,.42,9],[11,847,567,.42,-9],[6,207,422,.31,-17],[16,544,886,.40,-5]].map(([k,x,y,s,r])=>({k,x,y,s,r}))}
function garland(g,n){
 const deep=n?'#ffe5ab':'#1f5245',berry='#ad3040',gold='#df9e30',white='#fff5dd'
 g.lineCap='round';g.lineJoin='round'
 function pen(color,w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
 function line(p,col,w){g.beginPath();g.moveTo(...p[0]);for(let a of p.slice(1))g.lineTo(...a);pen(col,w)}
 function point(x,y,r,col){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()}
 function star(x,y,r,col){g.beginPath();for(let k=0;k<8;k++){let a=k*Math.PI/4,l=k%2?r*.22:r;g.lineTo(x+l*Math.cos(a)*.75,y+l*Math.sin(a))}g.closePath();g.fillStyle=col;g.fill()}
 line([[532,45],[548,44]],deep,3);for(let flip of [0,1]){
 g.save();if(flip){g.translate(1080,0);g.scale(-1,1)}
 let chain=[];for(let i=0;i<=120;i++){let t=i/120;chain.push([47+493*t,flip?69+76*Math.sin(t*Math.PI)-25*t:67+37*Math.sin(t*Math.PI)-22*t])}
 line(chain,deep,3.8)
 for(let i=6;i<120;i+=13){let [x,y]=chain[i];g.save();g.translate(x,y);g.rotate(.37*Math.cos(i*1.1));line([[0,0],[0,10]],deep,5);g.beginPath();g.ellipse(0,18,7,11,0,0,7);g.fillStyle=[berry,gold,'#83b4b2'][i%3];g.fill();pen(deep,2);point(-2,16,2,white);g.restore()}
 g.restore()}
 function sprig(x,y,r,size){
 g.save();g.translate(x,y);g.rotate(r);g.scale(size,size)
 for(let angle of [-.61,-.1,.41]){
 g.save();g.rotate(angle);line([[0,0],[20,-48],[26,-92]],deep,3)
 for(let i=1;i<=7;i++){let a=3*i,b=-9*i;for(let s of [-1,1])line([[a,b],[a+5+s*(22-i),b-15],[a+8+s*(27-i),b-26]],i%2?deep:'#467360',3.6)}
 g.restore()}
 for(let [a,b] of [[-6,0],[15,5],[5,-15]]){point(a,b,11,berry);point(a-3,b-4,2.6,white)}
 g.restore()}
 if(!n){sprig(133,1390,.5,1.08);sprig(935,1390,-1.1,1.08);sprig(958,408,.32,.9);sprig(96,601,-.46,.8)}
 for(let [x,y,r] of [[107,282,22],[858,224,24],[936,446,17],[148,644,17],[941,711,27],[672,159,14],[89,326,10],[943,212,10],[903,675,12],[248,1300,13],[836,1301,13]])star(x,y,r,r>18?gold:berry)

}
const holidayNames=['壁炉红格','松绿拼布','莓红针织','雪夜蓝调']
const schemes=[
 [['经典红','#b82e3b','#fff4dc','#ae2e37','#092b27'],['松针绿','#246550','#f2f0d9','#235143','#0a2530'],['莓果粉','#af5064','#ffe4e1','#a43950','#552f44'],['雾蓝','#457890','#e0edf1','#31566d','#183445'],['焦糖棕','#aa6534','#f9e4c5','#803d25','#402d21'],['紫丁香','#755579','#eee5f2','#64405d','#342039']],
 [['松绿红','#15493d','#f6e9cf','#b32b37','#174936'],['莓果粉','#813b4b','#fbe3dc','#bd6776','#753949'],['海盐蓝','#284f6a','#e2eff1','#4b8193','#235270'],['青苹果','#355b41','#e5eed5','#71925c','#2d513b'],['姜饼棕','#713f2d','#f8dec0','#bb723d','#633728'],['紫芋奶','#614a72','#f2e6f5','#a47caa','#553858']],
 [['莓果红','#a12939','#fff4dc','#f5cb72'],['冬青绿','#185344','#fff5d9','#ddae58'],['海军蓝','#243c60','#e2f3fb','#c8d2df'],['可可棕','#704032','#ffeacd','#e2b089'],['葡萄紫','#583959','#f3e3f7','#e3afbf'],['烟灰蓝','#435968','#eff8f4','#aecfcf']],
 [['冬夜蓝','#224263','#7399af','#c3d7df'],['极光绿','#123d42','#579d92','#cbddd1'],['落日粉','#613b58','#c17f8b','#f4cebd'],['暮光紫','#3c355e','#938bbc','#e0d9e7'],['琥珀橙','#663931','#c48a62','#f8dba6'],['深海蓝','#122140','#405e8a','#b7cfea']]
]
holidayNames.push('初雪小镇','糖果缎带','冰花窗棂','冬青花环','极光雪原','姜饼糖霜','圣诞挂球','雪山日照','北极邮局','街灯落雪')
const nightSet=[2,3,4,8,9,13]
for(const [source,first] of [[3,3],[0,0],[1,2],[1,0],[3,1],[2,3],[0,2],[1,4],[0,3],[3,5]]){
 const rows=schemes[source].map(x=>x.slice());rows.unshift(...rows.splice(first,1));schemes.push(rows)
}
schemes[6][0]=['冰川蓝','#5d97b0','#c8e4ed','#41809a','#407187']
schemes[11][0]=['杏桃雪','#b06a55','#f9d7bc','#b55d48','#754942']
schemes[12][0]=['邮差蓝','#295576','#faf1d9','#c4453d','#244d64']
schemes[10][0]=['糖霜粉','#9d364e','#f6dfdb','#bc324b','#234f42']
schemes[9][0]=['姜饼棕','#995330','#fff4d9','#ebb46c']
schemes[7][0]=['冬青绿','#185339','#f4eedc','#bd3040','#174535']
holidayNames.push('奶油格纹','驯鹿织带','雪夜列车','菱格剧场','月下雪兔','冬日琴谱')
const classic=[['莓果红','#af364b','#fff1de','#842e3a'],['常青绿','#175044','#fff3db','#bc3645'],['雾蓝','#48738b','#eaf3f3','#2f5068'],['蜜桃粉','#d98889','#fff1ea','#a83e55'],['奶茶棕','#a66c45','#fff1d7','#79492e'],['丁香紫','#70577d','#f4e8ee','#4c385b']]
for(let [src,i] of [[classic,3],[classic,1],[schemes[3],0],[classic,0],[schemes[3],3],[classic,2]])schemes.push([src[i],...src.filter((_,j)=>i!==j)])
schemes[14][0]=['奶油杏','#dfad73','#fffaee','#ac3445']
schemes[17]=classic.map(([name,a,b,c])=>[name,a,b,c])
schemes[19][0]=['墨蓝','#253851','#fff6df','#ab3644']
nightSet.push(16,18)
function winter(g,n,extras){
 const [,a,b,c,d]=tone(n),milk='#fffaf0',gold='#f0bd63',fir='#1b503d',berry='#b73139'
 let seed=444+n
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 g.save();g.lineCap='round';g.lineJoin='round'
 function rect(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h)}
 function path(p,k,s,w=2){let q=typeof p==='string'?new Path2D(p):p;if(k){g.fillStyle=k;g.fill(q)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(q)}}
 function line(x,y,X,Y,k,w){path('M'+x+' '+y+'L'+X+' '+Y,null,k,w)}
 function spot(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function grad(...cols){let f=g.createLinearGradient(0,0,0,1440);cols.forEach((k,i)=>f.addColorStop(i/(cols.length-1),k));rect(0,0,1080,1440,f)}
 function at(x,y,s,r,fn){g.save();g.translate(x,y);g.scale(s,s);g.rotate(r);fn();g.restore()}
 function frame(x,y,w,h,r,col,stroke,l){let p=new Path2D();p.roundRect(x,y,w,h,r);path(p,col,stroke,l)}
 function star(x,y,r,col,arms=4){let p=new Path2D();for(let i=0;i<arms*2;i++){let t=i*Math.PI/arms-Math.PI/2,S=r*(i%2?arms===4?.25:.48:1);p.lineTo(x+Math.cos(t)*S,y+Math.sin(t)*S)}p.closePath();path(p,col)}
 function flake(x,y,r,col){
 at(x,y,r/40,rand(),()=>{for(let i=0;i<6;i++){g.rotate(Math.PI/3);path('M0 0V40 M-10 30L0 21L10 30 M-6 16L0 10L6 16',null,col,2.9);spot(0,40,2.7,col)}})}
 function snow(count,max=5){for(let i=0;i<count;i++)spot(rand()*1080,rand()*1440,.8+max*rand(),['#fffdf28c','#fffdf2cd','#ffffff5a'][i%3])}
 function bow(x,y,s,k){
 at(x,y,s,0,()=>{for(let u of [-1,1]){g.save();g.scale(u,1)
 path('M0 0 Q35 42 110 79 L73 84 L77 116 Q18 83 0 0',k)
 path('M1 2 C80 -65 144 -64 117 10 C109 40 65 45 1 2Z',k,'#79243055',3)
 path('M15 3 Q83 -17 98 3 Q110 23 70 20Z','#2b14202f')
 path('M23 -5 Q60 -32 91 -32',null,'#fff0bc80',4);g.restore()}frame(-17,-13,34,32,10,k,'#862e3644',3)})}
 function house(x,y,s,k){
 at(x,y,s,0,()=>{rect(-60,-86,120,86,k);rect(26,-129,17,54,k);path('M-69 -82L-4 -145L68 -82Z',k)
 path('M-70 -81L-4 -144L70 -81',null,milk,15);rect(-11,-46,23,46,'#513749')
 for(let u of [-37,35]){rect(u-10,-58,21,26,'#ffd07c');line(u,-57,u,-31,k,2);line(u-10,-45,u+11,-45,k,2)}spot(-3,-99,10,'#ffdc89');line(-67,0,63,0,milk,9)})}
 function hills(col,k){path('M0 1130 Q267 1060 563 1217T1080 1114V1440H0Z',col);path('M0 1250 Q210 1313 634 1219T1080 1240V1440H0Z',k)}
 function pine(x,y,s,k){at(x,y,s,0,()=>{rect(-5,-30,10,30,k);for(let j=0;j<4;j++){let t=-190+j*36,w=30+j*10;path('M0 '+t+'l-'+w+' 71h'+2*w+'Z',k);path('M-'+w+' '+(t+71)+'q25 6 '+(2*w)+' 0',null,milk,5)}})}
 if(n>=14){
 const brass='#e8bb70',ink='#273442'
 function panel(x,y,r){
 frame(x,y,1080-2*x,1440-2*y,r,pageFill(g,n,b,x-3,y-3,1086-2*x,1446-2*y),milk,8)
 }
 function sprig(x,y,rot){
 at(x,y,1,rot,()=>{
 for(let u of [-1,1]){g.save();g.scale(u,1);path('M0 0Q6 -57 70 -55Q61 -6 0 0',fir);path('M0 0L54 -43',null,'#ffedc2',2);g.restore()}
 for(let [u,v] of [[-15,0],[15,0],[0,-22]]){spot(u,v,15,berry);spot(u-4,v-5,4,milk)}
 })}
 if(n===14){
 rect(0,0,1080,1440,milk)
 for(let j=0;j<2;j++){g.save();if(j)g.transform(0,1,1,0,0,0)
 for(let i=-45;i<1460;i+=90){rect(i,0,45,1440,a+'95');rect(i+63,0,3,1440,c+'90');rect(i+70,0,2,1440,c+'90')}g.restore()}
 for(let i=90;i<=990;i+=36){spot(i,87,24,milk);spot(i,1353,24,milk)}
 for(let i=108;i<=1332;i+=36){spot(87,i,24,milk);spot(993,i,24,milk)}
 panel(81,81,20);g.setLineDash([9,8]);frame(102,102,876,1236,20,null,a,3);g.setLineDash([])
 if(extras){for(const [x,y,r] of [[116,124,-.78],[964,124,.78],[116,1316,-2.35],[964,1316,2.35]])sprig(x,y,r)
 bow(540,95,.83,c)}
 }
 if(n===15){
 rect(0,0,1080,1440,a);panel(46,145,13)
 const deer=['100010000000001','101010000000001','011100000000010','001110000000100','111110000000100','001111111111110','000111111111100','000111111111100','000110000011000','001010000010100','010010000010010','010001000010010']
 for(let y of [73,1367]){
 for(let t of [-1,1]){line(0,y+t*56,1080,y+t*56,b,3);for(let j=0;j<=1080;j+=20)path('M'+j+' '+(y+t*63)+'l10 '+(t*8)+' 10 '+(-t*8),null,brass,3)}
 for(let x=0;x<1080;x+=270){
 for(let u of [-1,1])at(x+135,y,6.5,0,()=>{g.scale(u,1);deer.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')rect(1+i,j-6,.98,.98,b)}))})
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if((Math.abs(i)===Math.abs(j)&&Math.abs(i)<4)||!i||!j||Math.abs(i)+Math.abs(j)===4)rect(x+i*8-4,y+j*8-4,7,7,brass)
 }}
 if(extras)for(let x of [22,1058])for(let y=169;y<1290;y+=40)at(x,y,1,.785,()=>rect(-7,-7,14,14,b))
 }
 if(n===17){
 rect(0,0,1080,1440,a)
 for(let i=0;i<=12;i++)for(let j=0;j<=10;j++){
 const x=i*90,y=j*144;path('M'+x+' '+y+'l45 -72 45 72 -45 72Z',(i+j)%2?c:b);star(x,y+72,13,brass)}
 const arch='M83 1342V319C83 2 997 2 997 319V1342Q997 1361 978 1361H102Q83 1361 83 1342Z'
 path(arch,pageFill(g,n,b,79,70,922,1296),milk,17);path(arch,null,brass,4)
 if(extras){
 for(let i=-3;i<=3;i++){let x=540+99*i,y=154+12*i*i+(i%2===0?27:0);line(x,65+11*i*i,x,y,brass,2);star(x,y,i===0?39:22,brass,5)}
 for(let u of [-1,1])at(u===1?0:1080,0,1,0,()=>{g.scale(u,1);path('M0 0H310Q250 250 64 419Q108 492 104 580Q55 568 0 613Z',a);path('M239 0Q182 288 20 426M140 0Q102 275 8 392M57 432L69 575',null,'#fff6dc40',12);line(2,427,74,405,brass,18);spot(77,405,13,brass);line(77,405,95,479,brass,4);path('M95 464l-14 41h32Z',brass)})}
 }
 if(n===19){
 rect(0,0,1080,1440,a);panel(43,43,12);frame(58,58,964,1324,9,null,brass,3)
 for(let i=0;i<28;i++){let x=64+i*34;frame(x,1268,33,110,3,milk,a,1.8)}
 for(let i=0;i<27;i++)if(![2,6].includes(i%7))rect(89+i*34,1268,18,67,a)
 for(let j=0;j<5;j++)path('M60 '+(105+j*13)+' C330 '+(242+j*13)+' 733 '+(5+j*13)+' 1020 '+(107+j*13),null,a+'a8',2)
 if(extras){
 for(let i=0;i<14;i++){const t=(i+.5)/14,u=1-t,x=60*u**3+990*t*u*u+2199*t*t*u+1020*t**3,y=105*u**3+726*t*u*u+15*t*t*u+107*t**3+13*[3,1,2,4,2,1,0][i%7]
 at(x,y,1,-.28,()=>{g.scale(1.4,1);spot(0,0,8,i%3?a:c)});line(x+9,y,x+9,y-43,a,3);if(i%3===0)path('M'+(x+9)+' '+(y-43)+'q26 11 12 25q4 -10 -12 -15Z',a)}
 for(let x of [91,989])for(let y=293;y<1250;y+=123)star(x,y,14,brass)}
 }
 if(n===16||n===18){
 grad(a,b,c);snow(220,3)
 if(extras)for(let i=0;i<29;i++)star(rand()*1080,rand()*1030,5+rand()*12,'#fff1bd')
 const X=n===16?888:196
 const halo=g.createRadialGradient(X,171,8,X,171,170);halo.addColorStop(0,'#ffe8b660');halo.addColorStop(1,'#ffedb200');rect(X-175,-5,350,350,halo)
 if(n===16){
 spot(X,171,76,'#fff4ce')
 path('M0 1120Q210 1050 416 1181T1080 1100V1440H0Z',a+'80')
 for(let i=0;i<19;i++)pine(i*62,1245,.42+rand()*.57,a)
 rect(0,1325,1080,115,'#dae6ed')
 for(let i=-90;i<1080;i+=180)path('M'+i+' 1440v-115h180v115h-18v-23a72 72 0 0 0 -144 0v23Z',ink)
 rect(0,1320,1080,10,milk)
 for(let i=-1;i<4;i++){const x=16+i*220
 frame(x,1242,212,70,10,'#a93439');frame(x-2,1238,216,11,5,milk)
 for(let j=0;j<7;j++)frame(x+10+j*28,1258,21,27,4,'#ffdc88')
 for(let dx of [32,178])spot(x+dx,1311,10,ink)
 rect(x,1294,212,4,brass)}
 frame(893,1223,80,85,8,berry);rect(887,1218,92,10,milk);rect(907,1238,42,32,'#ffe39b');frame(959,1260,95,49,8,ink);rect(1010,1227,24,44,ink);rect(1004,1222,36,10,ink);spot(1052,1274,9,'#ffe497')
 for(let x of [919,970,1021]){spot(x,1305,19,ink);spot(x,1305,11,brass)}
 if(extras)for(let i=0;i<8;i++)spot(1024-i*9,1205-i*24,10+i*3,'#fffcf29c')
 }else{
 
 at(X+35,171,1,-.58,()=>{path('M0 -98A98 98 0 1 0 59 78A99 99 0 0 1 0 -98Z','#fff2c8')})
 star(X+51,146,22,'#ffe3a2',5)
 hills('#d2ddeb',milk)
 for(let x of [21,90,974,1060])pine(x,1300,1.2+rand()*.83,a)
 path('M0 1274Q314 1356 657 1280T1080 1262V1440H0Z','#ecf1f6')
 function bunny(x,y,s,k){at(x,y,s,0,()=>{
 spot(-37,-20,14,milk);path('M-35 0Q-56 -55 -7 -63C-32 -122 -8 -147 5 -74C15 -154 42 -123 17 -68Q57 -35 23 -29L31 0Z',k,'#8891ab',2.5)
 spot(24,-51,3,ink);path('M-6 -60Q15 -47 31 -51L29 -40Q5 -38 -9 -49Z',berry);path('M0 -51l-43 14 -12 -13Z',berry)})}
 bunny(283,1373,1.19,milk);bunny(414,1375,.84,'#a7b9cb')
 if(extras)for(let i=0;i<10;i++){let x=520+i*47,y=1350+32*Math.sin(i*.5);spot(x,y,5,'#c7d6df');spot(x+8,y+10,5,'#c7d6df')}
 }}
 }
 if(n===4){
 grad(a,b,c);spot(886,131,67,'#fff2ca');spot(886,131,80,'#fff2ca24')
 hills('#adbdcf','#e1eaf1')
 for(let i=0;i<15;i++){let x=i*81;house(x,1280+Math.sin(i*.57)*35,.54+rand()*.41,[a,'#bb5b53','#42677a','#d19452'][i%4])}
 path('M0 1285 Q350 1338 736 1262Q933 1230 1080 1290V1440H0Z','#fcf6ee')
 house(85,1365,1.05,'#9d4340');house(974,1346,1.16,a)
 for(let x of [25,166,901,1060])pine(x,1400,1.24-rand()*.5,'#284957')
 if(extras){snow(430,4);for(let i=0;i<24;i++)star(1080*rand(),165*rand(),4+rand()*9,'#ffdf99')}
 }
 if(n===5){
 rect(0,0,1080,1440,milk)
 for(let i=-1480;i<1200;i+=104){line(i,0,i+1440,1440,a,40);line(i+42,0,i+1482,1440,c,7)}
 frame(57,58,966,1324,66,pageFill(g,n,b,55,56,970,1328),milk,15);frame(77,78,926,1284,47,null,a,3)
 if(extras){bow(540,85,1.28,a);for(let i=0;i<17;i++)for(let x of [95,985])spot(x,163+i*69,4.2,c);for(let x of [160,215,865,920])star(x,1310,19,c,5)}
 }
 if(n===6){
 grad(a,b,b,a);frame(55,55,970,1330,6,pageFill(g,n,b,53,53,974,1334),'#ffffffb0',4)
 for(let j=0;j<2;j++){let x=j?1050:30;line(x,15,x,1425,milk,6);line(15,j?1410:30,1065,j?1410:30,milk,6)}
 for(let i=0;i<120;i++){let x=rand()*1080,y=rand()*1440;if(x<150||x>930||y<150||y>1250)spot(x,y,rand()*35,'#faffff4a')}
 if(extras){for(let [x,y,r] of [[75,84,124],[310,62,45],[722,108,69],[1008,211,99],[53,409,59],[1046,654,81],[101,1254,112],[934,1386,132],[637,1322,38],[401,1402,53]])flake(x,y,r,'#ffffffec');snow(490,3)}
 }
 if(n===7){
 rect(0,0,1080,1440,b);frame(51,51,978,1338,105,pageFill(g,n,null,49,49,982,1342),gold,3)
 function holly(x,y,r){at(x,y,.76+rand()*.34,r,()=>{for(let u of [-1,1]){g.save();g.rotate(u*.69);path('M0 0 Q-4 -27 -31 -29 Q-14 -43 -29 -67 Q-8 -65 0 -101 Q8 -65 29 -67 Q14 -43 31 -29 Q4 -27 0 0',u===1?a:d);line(0,-5,0,-82,'#f9d69399',2);g.restore()}
 if(extras)for(let [X,Y] of [[0,-19],[-13,0],[11,0]]){spot(X,Y,12,c);spot(X-3,Y-4,3,'#fff4c9')}})}
 for(let x=60;x<1080;x+=120){holly(x,65,(rand()-.5)*2+3);holly(x,1370,rand()-.5)}
 for(let y=195;y<1330;y+=139){holly(46,y,1.2);holly(1034,y,-1.2)}
 if(extras){bow(540,65,.94,c);for(let j=0;j<26;j++)star(j%2?970-rand()*98:110+rand()*98,rand()*1390,6+rand()*12,gold)}
 }
 if(n===8){
 grad(a,a,b);g.save();g.globalCompositeOperation='screen'
 for(let j=0;j<550;j++){let x=j*2,t=x/1080,y=126+90*Math.sin(4.7*t-.76)+36*Math.sin(10*t+.6),l=140+72*Math.cos(11*t)+rand()*38
 let glow=g.createLinearGradient(x,y-l,x,y+56);glow.addColorStop(0,b+'00');glow.addColorStop(.76,b+'50');glow.addColorStop(.84,c+'75');glow.addColorStop(1,b+'00');rect(x,y-l,2,l+56,glow)}
 g.restore();hills(b,'#e1ecf1')
 for(let j=0;j<30;j++)pine(j*41,1327+rand()*43,.32+rand()*.5,a)
 path('M0 1333Q480 1287 1080 1340V1440H0Z','#f9faf0')
 if(extras){snow(250,2);for(let i=0;i<15;i++)star(1080*rand(),180*rand(),4+rand()*12,milk)}
 }
 if(n===9){
 rect(0,0,1080,1440,a)
 for(let j=0;j<5200;j++)spot(1080*rand(),1440*rand(),rand()*2.4,j%2?'#ffdc9037':'#371d101f')
 frame(30,30,1020,1380,44,null,b,7)
 for(let i=0;i<4;i++){g.save();g.translate([0,1080,1080,0][i],[0,0,1440,1440][i]);g.rotate(i*Math.PI/2)
 let count=i%2?15:11,step=((i%2?1440:1080)-90)/count
 for(let k=0;k<count;k++){let x=45+step*k;path('M'+x+' 48q'+(step/2)+' 97 '+step+' 0',null,b,7);spot(x+step/2,61,8,b);if(extras)spot(x+step/2,117,6,k%2?c:'#f99789')}
 g.restore()}
 if(extras){for(let [x,y,r] of [[163,185,42],[917,176,38],[162,1283,52],[906,1274,49]])flake(x,y,r,b)}
 }
 if(n===10){
 rect(0,0,1080,1440,b);for(let i=0;i<300;i++)spot(rand()*1080,rand()*1440,rand()*2.5,'#fffdf0ad')
 for(let [i,x,y,r] of [[0,62,279,46],[1,166,118,50],[2,322,83,24],[3,660,83,35],[4,848,131,61],[5,1005,302,50],[6,977,71,26]]){
 line(x,0,x,y-r,gold,3);frame(x-13,y-r-12,26,19,3,gold);spot(x,y,r,[a,gold,d][i%3])
 if(extras){if(i%2)flake(x,y,r*.65,milk);else{g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let j=-4;j<=4;j++)line(x-r,y+j*r*.45,x+r,y+(j-1)*r*.45,milk,5);g.restore()}}}
 for(let j=0;j<2;j++)at(j?980:100,1341,1,j?.1:-.1,()=>{frame(-83,-65,166,130,5,j?d:a);rect(-10,-65,20,130,gold);rect(-83,-23,166,16,gold);bow(0,-68,.57,gold)})
 }
 if(n===11){
 grad(b,b,milk);spot(845,164,104,'#fff2bd')
 function peaks(y,k,ice){for(let j=0;j<5;j++){let x=j*310-50,t=y+100*rand();path('M'+x+' '+t+'l-390 466h780Z',k);path('M'+x+' '+t+'l-109 130 76 -42 21 41 29 -53 87 48Z',ice)}}
 peaks(870,a+'8c',milk);peaks(1030,d,'#e8f1f4')
 path('M0 1240Q510 1395 1080 1210V1440H0Z','#fffaf2')
 if(extras){snow(225,3);for(let x of [27,70,116,956,999,1040])pine(x,1390,rand()*.72+.48,d)}
 }
 if(n===12){
 rect(0,0,1080,1440,b)
 for(let j=0;j<4;j++){g.save();g.translate([0,1080,1080,0][j],[0,0,1440,1440][j]);g.rotate(j*Math.PI/2);for(let i=0;i<1440;i+=66)line(i,0,i+22,31,i%132?a:c,22);g.restore()}
 frame(36,36,1008,1368,0,pageFill(g,n,b,34,34,1012,1372));frame(54,54,972,1332,0,null,a,2)
 path('M38 1040 L540 1320 L1042 1040V1402H38Z','#fffcf2',a+'77',3)
 path('M38 1402 L540 1167 L1042 1402Z',b,a+'88',3);spot(540,1296,55,c);spot(540,1296,43,a+'55');star(540,1296,31,milk,5)
 if(extras){at(919,148,1,.16,()=>{frame(-55,-68,110,136,3,a,milk,10);flake(0,0,38,milk)});for(let i=0;i<4;i++)path('M660 '+(108+13*i)+'q60 -27 122 0t137 0',null,'#37312e88',3)}
 }
 if(n===13){
 grad(a,a,b);hills(b,c)
 for(let [x,y,s] of [[963,1200,.61],[96,1350,1],[1018,1383,.85]])at(x,y,s,0,()=>{
 const glow=g.createRadialGradient(0,-682,1,0,-682,227);glow.addColorStop(0,'#ffdf79ba');glow.addColorStop(1,'#ffd19b00');rect(-230,-912,460,460,glow)
 let k='#142733';frame(-10,-630,20,630,10,k);frame(-26,-110,52,110,13,k);frame(-39,-26,78,34,9,k)
 path('M-39 -737H39L27 -630H-27Z','#ffdf85',k,9);line(0,-731,0,-635,k,5);path('M-58 -739L0 -792L58 -739Z',k);path('M-58 -739L0 -792L58 -739',null,milk,10);spot(0,-796,10,k)
 if(extras)bow(0,-592,.55,'#cc3841')})
 path('M0 1348Q531 1294 1080 1376V1440H0Z',milk);snow(extras?580:160,5)
 }
 g.restore()
}

let plain=false,theme=4,ratio=.85
const toneIndex=holidayNames.map(()=>0)
const tone=n=>schemes[n][toneIndex[n]]
const innerPalette=[
['燕麦白','#F7F1E5'],['杏仁奶','#F5E6CA'],['淡樱粉','#F4DFDC'],['雨雾蓝','#DCE8EF'],
['鼠尾草','#E0E8DD'],['暮色蓝','#374757'],
['晨光','#F7E2DF','#FAF3E8','#F6E8C8'],['初雪','#D0E3F1','#F3F3ED','#F8F4EC'],['暮霭','#E1DFED','#F4EBEB','#F6DFCF'],
['海岸线','#F8F1E5','#BFD6E2'],['桃色书脊','#F9EEE7','#EAC1BD'],['松林一角','#EEF0E5','#BACDBF']
];
function innerTile(i,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),[,a,b,d]=innerPalette[i];
 g.scale(w,h);g.fillStyle=a;
 if(d){const v=i===8?g.createLinearGradient(.25,0,.75,1):g.createLinearGradient(0,0,0,1);v.addColorStop(0,a);v.addColorStop(.53,b);v.addColorStop(1,d);g.fillStyle=v}
 g.fillRect(0,0,1,1);
 if(i>=9){g.fillStyle=b;
 if(i===9)g.fillRect(0,.87,1,.13);
 if(i===10)g.fillRect(0,0,.078,1);
 if(i===11){g.beginPath();g.moveTo(.47,1);g.bezierCurveTo(.76,.978,.84,.91,1,.82);g.lineTo(1,1);g.fill()}}
 return c
}


const innerChoices=new Map(),innerThemes=[0,1,5,6,7,12,14,15,17,19]
function pageFill(g,n,original,x,y,w,h){
 if(!innerChoices.has(n))return original
 const img=innerChoices.get(n),pat=g.createPattern(img,'no-repeat')
 pat.setTransform(n===1?new DOMMatrix([.89,-.094,.069,.75,31,222]):new DOMMatrix().translate(x,y).scale(w/img.width,h/img.height))
 return pat
}
function setInterior(i){
 if(i<0)innerChoices.delete(theme)
 else{const img=innerTile(i,1080,1440);img.index=i;innerChoices.set(theme,img)}
 mode=-1;syncSwatches();draw()
}
innerPalette.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.title=name;b.setAttribute('aria-label',name);b.append(innerTile(i,120,72))
 b.onclick=()=>setInterior(i);$('swatches').append(b)
})
$('resetInner').onclick=()=>setInterior(-1)
function syncInterior(){
 const visible=!plain&&innerThemes.includes(theme)
 $('innerPanel').hidden=!visible
 const i=innerChoices.get(theme)?.index??-1
 $('innerName').textContent=i<0?'随主题配色':innerPalette[i][0]
 $('resetInner').disabled=i<0
 Array.from($('swatches').children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
function christmas(g,n,extras=true){
 if(n>=4)return winter(g,n,extras)
 const [,main,secondary,accent,trimColor]=tone(n),ivory=n===0||n===2?secondary:'#fff4dc',pine=n===1?trimColor:'#174936',red=n===0?accent:'#ae2e37',honey=n===2?accent:'#f5cb72'
 g.save();g.lineJoin='round';g.lineCap='round'
 function fill(col,x=0,y=0,w=1080,h=1440){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function stroke(col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function line(x,y,a,b,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);stroke(col,w)}
 function sparkle(x,y,s,col){g.beginPath();for(let i=0;i<8;i++){let t=i*Math.PI/4,r=i%2?s*.24:s;g.lineTo(x+.79*r*Math.cos(t),y+r*Math.sin(t))}g.closePath();g.fillStyle=col;g.fill()}
 function snow(x,y,s,col){g.save();g.translate(x,y);for(let k=0;k<6;k++){g.rotate(Math.PI/3);line(0,0,0,s,col,s*.105);for(let a of [-1,1])line(0,s*.55,s*.25*a,s*.78,col,s*.1)}g.restore()}
 function plaid(green){fill(main);for(let d=0;d<2;d++){g.save();if(d)g.transform(0,1,1,0,0,0)
 for(let i=-60;i<1500;i+=148){for(let [a,w,col] of [[0,55,green?'#06182d85':trimColor+'b5'],[9,3,'#10172085'],[41,4,'#18202a7a'],[26,2,'#ffe4a5ce'],[62,7,'#33152088'],[77,2,'#ffd480'],[92,10,green?accent+'c4':'#ef7e5770'],[105,2,'#fff6dece'],[135,5,'#10162088']])fill(col,i+a,0,w,1500)}g.restore()}}
 if(n===0){
 plaid(false);const leaf=pageFill(g,n,ivory,65,72,950,1296)
 g.shadowColor='#23160966';g.shadowBlur=15;g.shadowOffsetY=6
 g.beginPath();g.roundRect(83,91,914,1258,24);g.fillStyle=leaf;g.fill();g.shadowColor='transparent'
 for(let x=108;x<990;x+=27){dot(x,92,14,leaf);dot(x,1348,14,leaf)}
 for(let y=112;y<1341;y+=27){dot(84,y,14,leaf);dot(996,y,14,leaf)}
 g.setLineDash([7,7]);g.strokeStyle=red;g.lineWidth=2.4;g.strokeRect(101,110,878,1220);g.setLineDash([])
 }
 if(n===1){
 plaid(true);g.save();g.beginPath();g.moveTo(-5,635);g.lineTo(1085,895);g.lineTo(1085,1441);g.lineTo(-5,1441);g.clip()
 fill('#f6ddba');for(let i=0;i<1440;i+=76){fill(accent+'a0',i,0,38,1440);fill(accent+'a0',0,i,1080,38)}g.restore()
 g.fillStyle=pageFill(g,n,secondary,-6,114,1100,1190);g.beginPath();g.moveTo(39,226);g.lineTo(979,125);g.lineTo(1065,1134);g.lineTo(137,1295);g.closePath();g.fill()
 g.setLineDash([11,9]);stroke(accent,4);g.setLineDash([])
 line(0,1362,1080,1362,pine,54);line(0,1343,1080,1343,honey,2);line(0,1381,1080,1381,honey,2);for(let x=0;x<1080;x+=42)sparkle(x,1362,11,ivory)
 }
 if(n===2){
 fill(main)
 for(let j=0;j<1440;j+=12)for(let i=0;i<1080;i+=10){line(i+1,j,i+5,j+8,'#65172836',2);line(i+5,j+8,i+9,j,'#ffd4ae22',2)}
 for(let y of [76,1364]){
 for(let a of [-1,1]){line(0,y+a*63,1080,y+a*63,ivory,4);line(0,y+a*55,1080,y+a*55,'#e7b47e',2)}
 for(let x=0;x<=1080;x+=120){
 for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){let a=Math.abs(u),b=Math.abs(v);if((a===b&&a<4)||(a===0&&b<=5)||(b===0&&a<=5)||(a+b===5&&Math.min(a,b)===1))fill(ivory,x+u*8-3.5,y+v*8-3.5,7,7)}
 for(let i=0;i<4;i++){for(let j of [-1,1])fill(honey,x+56+i*7*j,y-4+(3-i)*8,7,7),fill(honey,x+56+i*7*j,y-4-(3-i)*8,7,7)}
 }}
 for(let x=22;x<1080;x+=47)for(let y=174;y<1280;y+=50)dot(x+(y%100===24?19:0),y,2.5,'#ffe3bf55')
 }
 if(n===3){
 let v=g.createLinearGradient(0,0,0,1440);v.addColorStop(0,main);v.addColorStop(.69,secondary);v.addColorStop(1,accent);fill(v)
 for(let i=0;i<238;i++)dot((i*479+91)%1080,(i*i*19+i*31)%1411,1+i%4,'#fffbec98')
 for(let k=0;k<2;k++){g.beginPath();g.moveTo(-5,1130+k*117);g.bezierCurveTo(310,1280+k*125,580,1090+k*170,1085,1170+k*41);g.lineTo(1085,1440);g.lineTo(-5,1440);g.fillStyle=k?'#fdf6e8':'#d7e8ea';g.fill()}
 for(let [x,y,h] of [[44,1250,235],[99,1278,164],[1012,1279,200],[1076,1277,298],[950,1319,127],[155,1330,110]]){
 fill('#654637',x-5,y-28,10,32)
 for(let i=0;i<4;i++){let w=h*(.105+i*.042),t=y-h+i*.167*h;g.beginPath();g.moveTo(x,t);g.lineTo(x+w,t+.39*h);g.lineTo(x-w,t+.39*h);g.closePath();g.fillStyle=i%2?'#245648':'#1e4a41';g.fill();line(x-w,t+.39*h,x+w,t+.39*h,'#fff3e3',4)}}
 }
 if(extras){
 if(n<2){g.save();g.translate(101,n?106:112);g.scale(.815,n?.65:.84);garland(g,n);g.restore()}
 if(n>1)for(let [x,y,r] of [[91,293,35],[938,368,47],[130,625,23],[1004,763,36],[808,153,23],[76,937,24],[963,536,21],[350,417,21]])snow(x,y,r,'#fff3d8ca')
 if(n===3){g.beginPath();g.moveTo(0,32);g.quadraticCurveTo(520,243,1080,22);stroke('#21362f',5);for(let i=0;i<27;i++){let t=(i+.5)/27,x=1040*t+40*t*t,y=32+422*t-432*t*t;line(x,y,x,y+14,'#243c32',4);dot(x,y+20,9,[honey,'#e05555',ivory][i%3])}}
 for(let [x,y,r] of [[169,370,17],[806,353,15],[924,662,15],[113,690,20],[347,181,12],[969,845,12],[178,527,10],[749,220,13]])sparkle(x,y,r,n===0?red:honey)
 }
 g.restore()
}
function paper(){if(plain){mode=0;const g=bg.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1080,1440);return}mode=nightSet.includes(theme)?5:0;christmas(bg.getContext('2d'),theme,$('trim').checked)}
$('trim').oninput=()=>{mode=-1;draw()}
function winterLetter(ctx,text,m,x,y,size,limit,rotation,accent,custom){
 const dark=ctx===c&&mode===5&&!plain
 const cn=/[\u3400-\u9fff]/u.test(text)
 const family=[
 '600 '+size+'px Georgia,"Songti SC","Noto Serif CJK SC",serif',
 '400 '+size+'px "Avenir Next","PingFang SC",sans-serif',
 (cn?'':'italic ')+size+'px Baskerville,"Kaiti SC","STKaiti",serif',
 size+'px "Bradley Hand","LingWai SC","Kaiti SC",cursive'
 ][m-8]
 const ink=custom||(dark?['#ffded2','#d6efda','#fff5de','#ffe0a8']:['#a12d3d','#1e5544','#6b7181','#885330'])[m-8]
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation*.48);ctx.font=family
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round'
 ctx.letterSpacing=([.012,.105,.015,.025][m-8]*size)+'px'
 const metrics=ctx.measureText(text),w=metrics.width,h=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent
 const z=Math.min(1,limit/(w+size*(m===8||m===10?.62:.14)),size*.89/Math.max(1,h))
 ctx.scale(z,z)
 const dy=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2
 if(m===8&&accent){
 ctx.translate(-size*.18,0)
 ctx.save();ctx.translate(w/2+size*.18,-size*.25);ctx.scale(size/125,size/125)
 ctx.fillStyle=dark?'#ffaf98':'#c33b43';ctx.fill(new Path2D('M0 -8C-21 -18 -23 14 -4 15L1 14C18 21 24 -17 0 -8'))
 ctx.fillStyle=dark?'#c1ddac':'#285140';ctx.fill(new Path2D('M0 -10Q0 -25 15 -22Q13 -11 0 -10'));ctx.restore()
 }
 if(m===10){
 ctx.translate(-size*.13,0)
 const silver=ctx.createLinearGradient(0,-h/2,0,h/2)
 ;['#9099ab','#fcfeff','#9ea6b6','#f9fafc','#8791a1'].forEach((v,i)=>silver.addColorStop(i/4,v))
 ctx.strokeStyle=silver;ctx.lineWidth=size*.049;ctx.strokeText(text,0,dy)
 ctx.save();ctx.translate(w/2+size*.23,-size*.18);ctx.scale(size/95,size/95);ctx.fillStyle=dark?'#fffbe7':'#8995a7';ctx.fill(new Path2D('M0 -21Q1 -2 15 0Q1 2 0 21Q-1 2 -15 0Q-1 -2 0 -21'));ctx.restore()
 }
 if(m===11){
 ctx.strokeStyle=dark?'#fbd69ba3':'#c46e478c';ctx.lineWidth=size*.035;ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(-w*.43,h*.5+size*.12);ctx.quadraticCurveTo(-w*.05,h*.5+size*.045,w*.42,h*.5+size*.1);ctx.stroke()
 }
 ctx.fillStyle=ink;ctx.fillText(text,0,dy);ctx.restore()
}

const typeArt=(()=>{const names=['彩糖蜡笔','剪报拼字','错色铅印','荧光手写'],samples=['冬天来信了','快乐收件人','Snow Mail','偷偷许个愿'],fonts=['Chalkduster, "Wawati SC"','"Marker Felt", "Yuanti SC"','Georgia, "Songti SC"','"Bradley Hand", "LingWai SC"'];
names.push('信纸宋体','铅笔手记','细黑小字','旧书斜体');
samples.push('冬天来信了','冬天来信了','冬天来信了','Winter Post');
fonts.push('Georgia, "Songti SC"','"Bradley Hand", "LingWai SC"','"Helvetica Neue", "PingFang SC"','Baskerville, "Kaiti SC"');
let mode=4,seed=17,back=0,layers=[],frame=0;
const ink='#272126',pink='#ed417e',blue='#389ab9',yellow='#ffca39',cream='#fff1d1',pal=[pink,blue,yellow,ink];
function rng(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function make(text,m,mini=false,custom=null){
 const random=rng(mini?17:seed),deco=m<4,G=mini?0:m<4?.56:.19;
 const font=(m===2||m===7?'italic ':m===6?'300 ':'')+(m===1||m===2?'bold ':'')+'180px '+(fonts[m])+', "PingFang SC",sans-serif';
 let measure=surface(1,1).getContext('2d');measure.font=font;
 let chars=Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text),x=>x.segment),x=deco&&m===0?134:50;
 let parts=chars.map((ch,i)=>{
 let w=Math.ceil(measure.measureText(ch).width)+(m>=4?[26,8,34,4][m-4]:m===1?26:9),cx=x+w/2;x+=w;
 const c=surface(w+170,390),g=c.getContext('2d');g.translate(c.width/2,195+(random()-.5)*(m>=4?[0,9,0,0][m-4]:m===2?5:26));g.rotate((random()-.5)*[.24,.29,.04,.13,0,.055,0,0][m]);g.font=font;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
 const y=ch.codePointAt(0)>255?63:57;
 function word(col,dx=0,dy=0,stroke=0){g.fillStyle=g.strokeStyle=col;g.lineWidth=stroke||1;if(stroke)g.strokeText(ch,dx,y+dy);g.fillText(ch,dx,y+dy)}
 if(m>=4)word(tone);
 if(m===0){g.scale(1,.92+random()*.14);word(ink,3,5,13);word(cream,0,0,9);word(custom||pal[i%3],0,0,4)}
 if(m===1&&ch.trim()){
 if(deco){g.fillStyle=[blue,'#ff91ad',yellow,cream][i%4];g.beginPath();for(let j=0;j<=32;j++)g.lineTo(-w/2+j*w/32,-108+random()*8);for(let j=32;j>=0;j--)g.lineTo(-w/2+j*w/32,102+random()*9);g.fill();g.save();g.clip();g.globalAlpha=.28;g.fillStyle='#fff';for(let a=-152;a<150;a+=24){if(i%2)g.fillRect(a,-120,9,240);for(let b=-120;b<120;b+=24){if(i%2)g.fillRect(-140,b,280,3);else{g.beginPath();g.arc(a,b,4,0,7);g.fill()}}}g.restore()}
 word(ink,4,4,5);word(custom||[cream,ink,pink,blue][i%4],0,0,2)}
 if(m===2){word(blue,-6,5,1);word(pink,6,-3,1);g.globalAlpha=.94;word(custom||ink)}
 if(m===3){if(deco){g.fillStyle=i%3===1?'#ff9aba':'#ffdc49';g.transform(1,-.06,-.17,1,0,0);g.fillRect(-w/2-7,1,w+15,70)}word(custom||ink,0,0,3)}
 return {c,cx}
 });
 let W=x+(deco&&m===0?134:50),H=390;
 if(deco){let sheet=surface(W,H),g=sheet.getContext('2d');
 if(m===0){for(let [a,b] of [[66,136],[W-67,245]]){g.beginPath();for(let i=0;i<8;i++){let t=i*Math.PI/4,r=i%2?13:47;g.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r*1.25)}g.closePath();g.lineWidth=6;g.fillStyle=yellow;g.fill();g.strokeStyle=ink;g.stroke()}}
 if(m===2){g.strokeStyle=pink;g.lineWidth=7;g.beginPath();g.ellipse(W/2,194,W*.48,126,-Math.min(.035,75/W),0,7);g.stroke()}
 if(m===3){g.strokeStyle=pink;g.lineWidth=8;g.beginPath();g.moveTo(52,303);g.quadraticCurveTo(W*.54,263,W-48,286);g.lineTo(W*.8,301);g.stroke()}
 parts.unshift({c:sheet,cx:W/2,fixed:true})}
 for(let {c} of parts){if(!G)continue;let g=c.getContext('2d'),img=g.getImageData(0,0,c.width,H),d=img.data,orig=d.slice();
 for(let j=0;j<d.length;j+=4){if(!orig[j+3])continue;
 let k=j+4*(Math.round((random()-.5)*G*5)+Math.round((random()-.5)*G*5)*c.width);
 let speck=random()<G*.105,noise=(random()-.5)*G*105;
 for(let t=0;t<3;t++)d[j+t]=orig[k+t]+noise;
 d[j+3]=(orig[k+3]||0)*(speck?.18:1-random()*G*.14)}
 g.putImageData(img,0,0)}
 return {parts,W,H,quiet:m>=4}
}
function paint(c,data,f=-1){let {parts,W,H}=data;if(c.width!==W||c.height!==H){c.width=W;c.height=H}let g=c.getContext('2d');g.clearRect(0,0,W,H);parts.forEach(({c:tile,cx,fixed},i)=>{let t=(f-i)*Math.PI/6,j=f<0||fixed?0:Math.max(0,Math.cos(t))**3;g.save();g.translate(cx,H/2-(data.quiet?10:34)*j);g.rotate(data.quiet?0:.07*j);g.drawImage(tile,-tile.width/2,-H/2);g.restore()})}

let tone
const memo=new Map()
return (text,m,x,y,size,limit,color,rotation=0,ctx=art.getContext("2d"),accent=true,custom=null)=>{
 if(!text)return
 if(m>=8)return winterLetter(ctx,text,m,x,y,size,limit,rotation,accent,custom)
 const isSample=ctx!==c;let key=JSON.stringify([text,m,color,custom,isSample]),tile=memo.get(key)
 if(!tile){tone=custom||color;let data=make(text,m,isSample,custom);tile=surface(data.W,data.H);paint(tile,data);if(memo.size>=18)memo.delete(memo.keys().next().value);memo.set(key,tile)}
 const z=Math.min(size/180,limit/tile.width)
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.drawImage(tile,-tile.width*z/2,-tile.height*z/2,tile.width*z,tile.height*z);ctx.restore()
}
})()
// Photo timing follows the original slot order. Stickers never extend the timeline.
const photoStart=i=>.15+.29*i
function stickerTiming(){
 const cards=order.filter(i=>!removed(i)).map(i=>{
  const [x,y,w,h,r]=photoRect(i),angle=r*Math.PI/180
  return {i,x,y,w,h,cs:Math.cos(angle),sn:Math.sin(angle)}
 })
 return (x,y)=>{
  let nearest=0,distance=Infinity
  for(const a of cards){
   const dx=x-a.x,dy=y-a.y
   const u=Math.max(0,Math.abs(dx*a.cs+dy*a.sn)-a.w/2)
   const v=Math.max(0,Math.abs(dy*a.cs-dx*a.sn)-a.h/2)
   const d=u*u+v*v+.02*(dx*dx+dy*dy)
   if(d<distance){distance=d;nearest=a.i}
  }
  return photoStart(nearest)+.12
 }
}
function transform(x,y,r,t,delay){
 c.save()
 const p=clamp((t-delay)/.48)
 c.globalAlpha=Math.min(1,p*3)
 c.translate(x,y+28*(1-p)**2)
 c.rotate((r-7*(1-p))*Math.PI/180)
 const z=.6+.4*p+.14*Math.sin(p*Math.PI)
 c.scale(z,z)
}

function placeRim(g,b,x,y,scale){
 const above=b.height-b.inset
 if(b.footScale===1){g.drawImage(b,x,y,b.width*scale,b.height*scale);return}
 g.drawImage(b,0,0,b.width,above,x,y,b.width*scale,above*scale)
 g.drawImage(b,0,above,b.width,b.inset,x,y+above*scale,b.width*scale,b.inset*scale*b.footScale)
}
let liveTime=null,cutout=false;function frame(i,t){
if(removed(i))return
const [x,y,,,r]=photoRect(i),[,,w,h]=slots[i],p=photos[i],scale=pose(i).z
transform(x,y,r,t,photoStart(i));c.scale(scale,scale)
const res=(!busy&&!cutout&&(widthDrag||narrow.matches))?1:3,key=i+'-'+styles[i]+'-'+res
if(!cache.has(key))cache.set(key,makeBorder(styles[i],Math.round(w*res),Math.round(h*res),rimSettings[i]))
let b=cache.get(key);c.shadowColor='#49302438';c.shadowBlur=12;c.shadowOffsetY=6;box(-w/2,-h/2,w,h,'#fffaf0');off()
c.save();c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.translate(-w/2,-h/2)
if(cutout){c.clearRect(0,0,w,h)}else if(hidePhotos){box(0,0,w,h,"#fff")}else if(p){let a=p.im,z=Math.max(w/a.width,h/a.height)*p.z,dw=a.width*z,dh=a.height*z
 if(liveTime!==null){
  // Push in around a point inside each photo, preserving its existing crop at both ends.
  const phase=Math.PI*liveTime/3,amount=Math.sin(phase)**2
  const zoom=1+(.033+.008*Math.cos(i*1.8))*amount
  const x=w*(.5+.19*Math.sin(phase+i*2.1)),y=h*(.49+.16*Math.cos(phase+i))
  c.translate(x,y);c.scale(zoom,zoom);c.translate(-x,-y)
 }
 c.drawImage(a,(w-dw)*p.x,(h-dh)*p.y,dw,dh)}
else{box(0,0,w,h,'#fff');if(!busy&&!playing&&!freeMode){
 const r=Math.max(17,Math.min(27,Math.min(w,h)*.115))
 c.strokeStyle='#a89e92';c.lineWidth=5.6;c.lineCap='round';c.beginPath();c.moveTo(w/2-r,h/2);c.lineTo(w/2+r,h/2);c.moveTo(w/2,h/2-r);c.lineTo(w/2,h/2+r);c.stroke()
 }}
c.restore();placeRim(c,b,-b.width/(2*res),-h/2-b.inset/res,1/res);c.restore()}

const treeNames=['折枝','丝带','弧松','长卷','雪裙','绕结']
const treePalette=[
 ['雪白','#fffdf3','#a59e95','#ffffff'],
 ['松绿','#226345','#0a3529','#347557'],
 ['暖金','#d4a344','#90511b','#ffe7a2'],
 ['奶黄','#ffda76','#d18b2f','#fff9cc'],
 ['莓红','#c13242','#73132e','#ffac94'],
 ['银蓝','#789aba','#385675','#deefff']
]
const paths=[
'M540 42 L159 437 L329 390 L58 799 L213 739 L14 1191 Q539 1307 1066 1191 L870 742 L1021 799 L751 390 L921 437 Z',
'M544 47 C390 109 254 287 319 341 S918 176 916 418 S52 491 63 713 S1035 576 1034 837 S-76 970 38 1175 Q110 1305 772 1240 Q961 1225 1052 1171',
'M539 44 Q450 250 161 407 Q207 451 326 425 Q238 653 39 756 Q96 823 214 771 Q137 1018 14 1171 Q216 1295 540 1252 Q866 1295 1066 1171 Q941 1018 866 771 Q984 823 1041 756 Q842 653 754 425 Q873 451 919 407 Q630 250 539 44Z'
]
const starPath='M540 -27 L552 3 L584 6 L559 27 L567 59 L540 41 L513 59 L521 27 L496 6 L528 3 Z'
let treeStyle=-1,treeColor=1,treeX=540,treeY=655,stickerGroup=0
paths.push(
'M540 75 C828 94 936 260 473 294 C-10 338 54 503 539 520 C1171 552 1139 773 568 816 C-173 876 -33 1093 248 1175 Q575 1296 1002 1120',
'M534 82 Q438 290 262 390 Q344 438 399 408 Q285 601 131 683 Q247 737 301 711 Q221 933 58 1081 Q195 1160 329 1148 Q544 1288 758 1148 Q897 1168 1022 1081 Q849 929 779 711 Q854 728 949 683 Q775 583 681 408 Q776 434 818 390 Q655 284 546 82',
'M540 80 C907 345 721 383 539 360 C99 315 218 113 637 461 C1179 911 180 839 172 676 C168 472 1111 985 1016 1130 C936 1250 123 1242 70 1127 Q25 1017 402 862')
treeNames.push('折纸','流星','波浪','缎环','垂枝','螺旋')
paths.push(
'M540 53L234 334L810 306L119 715L956 603L34 1135L1047 1101L692 1252',
'M540 64Q364 293 216 344Q730 208 859 436Q441 447 101 757Q605 593 969 822Q386 875 42 1196Q542 1109 1044 1215',
'M540 60Q470 174 351 251Q95 363 319 398Q402 402 235 534Q-36 705 186 757Q271 769 113 942Q-176 1245 341 1186Q540 1151 693 1194Q1249 1274 966 946Q830 810 898 766Q1127 698 843 536Q705 421 773 396Q982 362 735 248Q593 170 540 60Z',
'M540 65C-384 691 1442 334 557 108C-120 757 -43 811 561 738C1306 639 864 384 530 475C-263 902 -23 1273 545 1201C1473 1083 944 674 559 800C157 965 449 1277 821 1245',
'M536 65Q425 308 206 390Q407 356 363 439Q264 635 98 741Q319 648 238 824Q130 1045 16 1188Q542 1332 1064 1188Q904 1011 843 824Q749 658 991 741Q764 568 717 439Q671 354 874 390Q658 306 536 65',
'M540 74C322 153 288 288 528 300C874 322 856 174 582 238C175 339 -98 613 541 619C1185 625 962 381 571 501C-56 693 -125 959 552 934C1293 906 995 667 528 835C-245 1115 -23 1276 540 1230Q913 1214 1051 1122')
const fabrics=['细线','真丝','缎带','苹果串','蜡笔','水彩']
let fabric=0,treeCache=null,treeKey=''
function appleShape(g,x,y,size,angle=0,blush='#e33c47'){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size/100,size/100)
 const fruit=new Path2D('M0 -29 C-49 -54 -60 2 -32 35 Q-21 51 0 43 Q23 52 35 31 C58 -8 40 -51 0 -29')
 const grad=g.createLinearGradient(-41,-34,32,42);grad.addColorStop(0,'#ff9980');grad.addColorStop(.44,blush);grad.addColorStop(1,'#97213b')
 g.fillStyle=grad;g.fill(fruit);g.strokeStyle='#9c2e39';g.lineWidth=2;g.stroke(fruit)
 g.lineWidth=5;g.strokeStyle='#593c2c';g.stroke(new Path2D('M0 -27Q-1 -43 6 -51'))
 g.fillStyle='#366446';g.fill(new Path2D('M2 -36Q19 -64 39 -48Q30 -31 2 -36'))
 g.strokeStyle='#fff1d8';g.lineWidth=4;g.stroke(new Path2D('M-31 -2Q-31 -16 -21 -19'));g.restore()
}
const pathSamples=new Map();function treeArt(style,color,width,mat,covered){
 const sampleMode=style===-1
 const line=sampleMode?'M-16 138 Q153 74 326 94 T660 43':paths[style]
 const tile=sampleMode?canvas(640,200):canvas(1200,1400)
 const g=tile.getContext('2d',{willReadFrequently:mat>=4})
 const [,base,shade=base,light=base]=treePalette[color]||treePalette[1]
 if(!sampleMode)g.translate(60,90)
 g.lineJoin='round';g.lineCap='round'
 const p=new Path2D(line),star=new Path2D(starPath)
 function stroke(q,k,w,opacity=1){g.globalAlpha=opacity;g.lineWidth=w;g.strokeStyle=k;g.stroke(q);g.globalAlpha=1}
 let seed=1027
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('d',line)
 const length=path.getTotalLength(),sample=pathSamples.get(style)||[];pathSamples.set(style,sample);if(!sample.length&&mat!==0)
 for(let n=0;n<=Math.ceil(length/3);n++)sample.push(path.getPointAtLength(Math.min(length,n*3)))
 const pt=l=>{const t=Math.max(0,Math.min(length,l))/3,i=Math.floor(t),a=sample[i],b=sample[i+1]||a;return {x:a.x+(b.x-a.x)*(t-i),y:a.y+(b.y-a.y)*(t-i)}}
 if(mat===0){g.shadowColor='#25181140';g.shadowBlur=2;g.shadowOffsetY=1;stroke(p,base,width)}
 if(mat>=1&&mat<=3){
 const broad=mat!==1,half=width*(broad?2.3:1.42)
 const points=[]
 for(let l=0;l<length+4;l+=4){
 const center=pt(l),a=pt(l-4),b=pt(l+4),ang=Math.atan2(b.y-a.y,b.x-a.x)
 const fold=Math.sin(l/87+Math.cos(l/94)),radius=half*(.18+.82*Math.abs(fold))
 points.push([center.x,center.y,-Math.sin(ang)*radius,Math.cos(ang)*radius,fold])
 }
 const bands=broad?22:14
 for(let k=0;k<bands;k++){
 const u=2*k/bands-1,v=2*(k+1)/bands-1
 const band=new Path2D()
 for(let j=0;j<points.length;j++){let [x,y,dx,dy]=points[j];band.lineTo(x+u*dx,y+u*dy)}
 for(let j=points.length-1;j>=0;j--){let [x,y,dx,dy]=points[j];band.lineTo(x+v*dx,y+v*dy)}
 band.closePath()
 const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
 let tex=Math.exp(-Math.pow((u+.32)/(broad?.32:.5),2))
 const col=color===1?mix('#154a38','#347557',.5+.48*Math.cos((u+.13)*2.25)):k===0||k===bands-1?(broad?'#fad68b':light):mix(mix(base,shade,.13+.52*Math.abs(u)),light,tex*.91)
 g.fillStyle=col;g.fill(band);stroke(band,col,.96)
 }
 if(mat===3){
 const num=Math.round(length/147)
 for(let j=0;j<num;j++){
 const a=pt(length*(j+.42)/num)
 appleShape(g,a.x,a.y,38+width*1.35,.38*Math.sin(j*5))
 }}
 }else if(mat===4||mat===5){
 const wax=mat===4,w=width*(wax?2:3.7)
 for(let k=0;k<(wax?7:12);k++){
 g.save();g.translate((rand()-.5)*w*.6,(rand()-.5)*w*.6)
 stroke(p,base,w*(.44+.58*rand()),wax?.19:.085);g.restore()
 }
 for(let l=0;l<length;l+=wax?1.35:3.6){
 let a=pt(l),b=pt(l+13),dx=(rand()-.5)*w*1.28,dy=(rand()-.5)*w*1.28
 g.strokeStyle=base;g.globalAlpha=rand()*(wax?.93:.1);g.lineWidth=wax?.5+rand()*2.7:w*(.32+rand()*.47)
 g.beginPath();g.moveTo(a.x+dx,a.y+dy);g.lineTo(b.x+dx,b.y+dy);g.stroke()
 }
 g.globalAlpha=1
 const data=g.getImageData(0,0,tile.width,tile.height),d=data.data
 for(let i=3;i<d.length;i+=4)if(d[i])d[i]*=wax?(rand()<.17?.05:.53+rand()*.47):.76+rand()*.24
 g.putImageData(data,0,0)
 }
 if(covered)return tile
 if(mat===3)appleShape(g,540,15,92,-.12)
 else{if(mat>0){g.fillStyle=mat<=2?'#ffe6a0':base;g.fill(star)}stroke(star,base,Math.min(width,12))}
 return tile
}
let weightTimer=0
$('lineWeight').addEventListener('input',()=>{
 clearTimeout(weightTimer);weightTimer=setTimeout(()=>{weightTimer=0;queuePaint()},155)
})
function drawTree(g,style,color,width,px,py,scale){
 if(style<0)return
 const {x,y}=treePeak(scale)
 const covered=g===c&&showStickers&&stickers.some(st=>isTopper(st.k)&&Math.hypot(st.x-x,st.y-y)<Math.min(38*scale,st.s*80))
 if(g===c&&weightTimer&&!busy&&!cutout){
 g.save();g.translate(px-540*scale,py-655*scale);g.scale(scale,scale);g.lineJoin='round';g.strokeStyle=treePalette[color][1];g.lineWidth=width;g.stroke(new Path2D(paths[style]));if(!covered)g.stroke(new Path2D(starPath));g.restore();return}
 const key=[style,color,width,fabric].join('/')+(covered?'/bare':'')
 if(packedTrees[key]&&!packedTrees[key].getAttribute('src')){
  const im=packedTrees[key]
  im.onload=()=>{if(treeKey===key){treeKey='';queuePaint()}}
  loadTree(im)
 }
 if(key!==treeKey){treeCache=packedTrees[key]?.naturalWidth?packedTrees[key]:treeArt(style,color,width,fabric,covered);treeKey=key}
 g.save();g.translate(px,py);g.scale(scale,scale);g.drawImage(treeCache,-600,-745);g.restore()
}
function materialButtons(){
 Array.from($('treeMats').children).forEach((b,i)=>b.setAttribute('aria-pressed',fabric===i))
}
fabrics.forEach((name,i)=>{
 const b=document.createElement('button'),sw=canvas(160,50),g=sw.getContext('2d')
 const sample=preTree[i]
 sample.onload=()=>{g.clearRect(0,0,160,50);g.drawImage(sample,0,0)}
 onVisible(sw,()=>{
  const fallback=treeArt(-1,[0,3,4,1,0,2][i],i===0?9:14,i,true)
  g.drawImage(fallback,0,0,160,50);fallback.width=0
  loadTree(sample)
 });b.append(sw,name)
 b.onclick=()=>{fabric=i;if(treeStyle<0)treeStyle=[0,3,5,3,4,4][i];treeButtons();materialButtons();draw()}
 $('treeMats').append(b)
})
materialButtons()
function treeLayer(c=ctx){
 c.save();c.translate(treeX,treeY);c.rotate(+$('treeTurn').value*Math.PI/180);drawTree(c,treeStyle,treeColor,+$('lineWeight').value,0,0,+$('treeSize').value/100);c.restore()
}
const lampNames=['圣诞彩梨','双层香槟','星月垂帘','冬青丝绒','冰蓝雪瀑','糖果拼灯']
function lampArt(j,width=1080,animated=false,dpr=2){
 const H=[182,222,295,202,280,217][j],tile=canvas(Math.round(width*dpr),Math.round(H*dpr)),base=tile.getContext('2d')
 let g=base,group=0,layer=0
 if(animated){
 tile.bulbs=[0,1].map(()=>{const t=canvas(tile.width,tile.height),ctx=t.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';return t})
 }
 function luminous(fn){
 if(!animated)return fn()
 g=tile.bulbs[group].getContext('2d')
 fn();g=base
 }
 g.scale(dpr,dpr);g.lineCap='round';g.lineJoin='round'
 const dark='#193e36',brass='#9c682b',gold='#ffcb5d',cream='#fffae0',red='#f64346',aqua='#46e2c5'
 const wire=[dark,brass,'#a5793d',dark,'#779eb5','#7a3240'][j]
 function line(p,k,l){g.lineWidth=l;g.strokeStyle=k;g.stroke(p)}
 function paint(p,k){g.fillStyle=k;g.fill(p)}
 function dot(x,y,r,k){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=k;g.fill()}
 function at(x,y,r,cb){g.save();g.translate(x,y);g.rotate(r);cb();g.restore()}
 function glow(x,y,r,k){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,k+'ac');v.addColorStop(.42,k+'42');v.addColorStop(1,k+'00');dot(x,y,r,v)}
 function filament(p,w){line(p,'#fff8d98a',w+2);line(p,wire,w)}
 function lamp(x,y,r,k,kind){
 at(x,y,r,()=>{
 const big=kind==='pear',size=big?13:kind==='bead'?7:11
 glow(0,size,size*3.6,k)
 const p=new Path2D(big?'M-8 0C-18 10 -11 31 0 34C11 31 18 10 8 0Z':'')
 if(!big)p.arc(0,size,size,0,7)
 line(p,wire,2.6);paint(p,k);if(animated){glow(0,size,size*2.8,k);dot(0,size,size*.39,'#fffce2')}
 if(big)line(new Path2D('M-5 6Q-9 13 -3 22'),cream,3)
 else dot(-size*.3,size*.69,size*.35,cream)
 g.fillStyle=wire;g.fillRect(-size*.55,-9,size*1.1,11);g.fillStyle='#ffcf83';g.fillRect(-size*.5,-5,size,2)
 })
 }
 function charm(x,y,k,r){
 at(x,y,.14,()=>{
 glow(0,0,r*1.9,k)
 if(j===4){for(let v=0;v<6;v++){g.rotate(Math.PI/3);let p=new Path2D('M0 0V-'+r+'m-7 6l7 6 7 -6');line(p,'#658aa8',5);line(p,'#f2ffff',3)}return}
 const p=new Path2D()
 for(let v=0;v<10;v++){const t=v*Math.PI/5-Math.PI/2,u=v%2?r*.49:r;p.lineTo(u*Math.cos(t),u*Math.sin(t))}
 p.closePath();line(p,'#a0632a',4);paint(p,k);g.scale(.65,.65);paint(p,cream)
 })
 }
 function bow(x,y){
 at(x,y,0,()=>{for(let u of [-1,1]){g.save();g.scale(u,1)
 paint(new Path2D('M0 0Q11 32 28 47L27 33L41 35Q19 19 13 0'),'#bf1f3b')
 const loop=new Path2D('M1 0Q48 -40 44 -6Q44 22 1 0');line(loop,'#9c1931',3);paint(loop,'#e6394e')
 line(new Path2D('M11 -3Q25 -13 35 -13'),'#ffaaaa',2.7);g.restore()}
 dot(0,0,8,'#a02135');dot(0,-2,6,'#f65755')})
 }
 function strand(count,curve,step,cb,thick=4){
 const x=t=>22+t*(width-44),p=new Path2D()
 for(let i=0;i<=250;i++)p.lineTo(x(i/250),curve(i/250))
 filament(p,thick)
 for(let t of [0,1]){dot(x(t),curve(t),6,wire);dot(x(t),curve(t),3,gold)}
 const row=layer++,N=Math.max(count,Math.round((width-44)/step))
 for(let i=0;i<N;i++){const t=(i+.5)/N;group=(i+row)%2
 if(j===2||j===4||(j===3&&row===0))cb(x(t),curve(t),i,t)
 else luminous(()=>cb(x(t),curve(t),i,t))}
 }
 const wave=(t,n)=>Math.abs(Math.sin(Math.PI*t*n))
 if(j===0)strand(8,t=>25+99*4*t*(1-t),55,(x,y,i,t)=>lamp(x,y+7,.43-.86*t,[red,gold,aqua,'#fef0ba','#6fb8ff'][i%5],'pear'),5)
 if(j===1){
 strand(9,t=>58+104*wave(t,2),42,(x,y,i)=>lamp(x,y+7,0,i%2?'#fff3bc':gold,'bead'),2.8)
 strand(8,t=>23+77*wave(t,3),71,(x,y,i)=>{if(i%3===1)charm(x,y+15,gold,19);else lamp(x,y+7,0,'#ffe79f')})
 }
 if(j===2||j===4){
 strand(8,t=>23+30*wave(t,3),59,(x,y,i)=>{
 const len=(j===4?[64,153,94,176,112,56]:[72,151,43,117,183,66,126])[i%(j===4?6:7)]
 filament(new Path2D('M'+x+' '+y+'v'+len),2)
 const k=j===4?'#baf5ff':'#ffd572'
 luminous(()=>{for(let l=9;l<len-18;l+=34){glow(x,y+l,13,k);dot(x,y+l,4,k);dot(x,y+l,2,'white')}
 if(j===2&&i%5===1)at(x,y+len,.4,()=>{glow(0,0,48,k);let p=new Path2D('M10 -22A25 25 0 1 0 20 14A22 22 0 0 1 10 -22Z');line(p,brass,3);paint(p,k)})
 else if(i%2===0)charm(x,y+len,k,20+i%3*3)
 else lamp(x,y+len,0,k)})
 },3)
 }
 if(j===3){
 const y=t=>41+85*wave(t,3)
 strand(10,y,20,(x,v,i,t)=>at(x,v,Math.atan((y(t+.002)-y(t-.002))/(width*.004)),()=>{
 for(let u of [-1,1]){const p=new Path2D('M-14 0Q-8 '+u*20+' 19 '+u*17+'Q14 1 -14 0');paint(p,u<0?'#17644c':'#2d8357');line(new Path2D('M-7 0L13 '+u*14),'#bace87',1)}
 if(i%3===0){dot(0,0,7,'#b01c32');dot(8,-5,6,red);dot(6,-7,2,cream)}
 }))
 strand(7,t=>y(t)+18,65,(x,v,i)=>lamp(x,v+7,0,i%2?'#fff2b3':gold),2.5)
 for(let t of [1/3,2/3])bow(22+t*(width-44),54)
 }
 if(j===5){
 strand(8,t=>22+122*wave(t,2),54,(x,y,i)=>lamp(x,y+8,0,[red,'#ffe1aa',aqua][i%3],'pear'))
 strand(10,t=>58+33*wave(t,4),43,(x,y,i)=>i%4===2?charm(x,y+15,gold,15):lamp(x,y+6,0,'#fff5c4','bead'),2.5)
 bow(width/2,31)
 }
 if(animated){
 for(const t of tile.bulbs){
 const ctx=t.getContext('2d'),dark=canvas(t.width,t.height),d=dark.getContext('2d')
 d.drawImage(t,0,0);d.globalCompositeOperation='source-in';d.fillStyle='#2d2530';d.fillRect(0,0,t.width,t.height)
 base.save();base.globalAlpha=.8;base.drawImage(dark,0,0,width,H);base.restore();dark.width=0
 }
 }
 tile.dpr=dpr;return tile
}
function paintString(s,clock,run){
 const tile=lightImage(s),w=tile.width/tile.dpr,h=tile.height/tile.dpr
 const drawTile=im=>c.drawImage(im,-w/2,-h/2,w,h)
 drawTile(tile)
 const phase=s.blink!==false&&run?Math.cos(2*Math.PI*clock*(s.rate??1)):0
 const level=(s.bright??100)/100
 for(let i=0;i<2;i++){
 const dim=liveTime===null?1:Math.sin(Math.PI*liveTime/3)**2
 const power=level*(s.blink!==false&&run?1-dim*(.43-(i===0?.43:-.43)*phase):1)
 c.save();c.globalAlpha*=Math.min(1,power);drawTile(tile.bulbs[i]);c.restore()
 if(power>1){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=power-1;drawTile(tile.bulbs[i]);c.restore()}
 }
}
let lampTime=0,lastLamp=0
function lampTick(now){
 if(tab===1&&stickerGroup===3&&!drag&&!playing&&!busy&&!document.hidden&&!document.querySelector('dialog[open]')&&stickers.some(v=>v.light!=null&&v.blink!==false)){
 if(now-lastLamp>=32){lampTime+=Math.min(100,now-lastLamp)/1000;lastLamp=now;draw()}
 }else lastLamp=now
 requestAnimationFrame(lampTick)
}
requestAnimationFrame(lampTick)
function lightImage(s){
 const dpr=narrow.matches&&!busy&&!cutout?1:Math.min(2,4096/s.span)
 if(!s.lampTile||s.lampTile.dpr!==dpr||s.lampTile.width!==Math.round(s.span*dpr)){
 if(s.lampTile){s.lampTile.width=0;for(const a of s.lampTile.bulbs)a.width=0}
 s.lampTile=lampArt(s.light,s.span,true,dpr)
 }
 return s.lampTile
}
lampNames.forEach((name,j)=>{
 const b=document.createElement('button'),tile=lampArt(j,1080,false,.25)
 b.append(tile,name);b.onclick=()=>{
 if(stickerGroup!==3)stickerCategory(3)
 const span=Math.round(1060/ratio),y=655-(720-35-tile.height/tile.dpr/2)/ratio
 pick=stickers.push({k:'lights'+j,light:j,span,x:540,y,s:1,r:0})-1;update()
 };$('lampTray').append(b)
})

function pencilTile(i){
 const a=canvas(724,724),g=a.getContext('2d')
 let seed=971+i
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const white='#fff',ink='#181818'
 g.scale(2,2);g.lineJoin=g.lineCap='round'
 function pen(d,fill=null,w=9){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  g.strokeStyle=ink
  for(let j=0;j<6;j++){
   g.save();g.globalAlpha=j===0?.85:.26
   g.translate((rand()-.5)*5,(rand()-.5)*4)
   g.lineWidth=w*(.64+.45*rand());g.stroke(p);g.restore()
  }
 }
 const paper=(d,w)=>pen(d,white,w),black=(d,w)=>pen(d,ink,w)
 function oval(x,y,w,h,fill=ink,t=5){const p=new Path2D();p.ellipse(x,y,w,h,0,0,7);pen(p,fill,t)}
 function star(x,y,r){g.save();g.translate(x,y);g.scale(r/30,r/30);paper('M0 -34Q3 -4 27 0Q4 4 0 34Q-4 3 -27 0Q-4 -3 0 -34Z',7);g.restore()}
 const jump=i===3
 g.save();g.translate(180,jump?78:115)
 if(i===0||i===2||i===7){
  black('M-66 -25Q-77 28 -95 50Q-88 66 -48 63L-26 43H37L54 69Q86 68 99 54Q74 22 67 -20Z')
  if(i===7)black('M-44 -42Q-98 -83 -115 -26Q-123 7 -145 8Q-97 42 -71 -2Z')
 }
 if(i===5||i===6){
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   if(i===5){
    for(let j=0;j<4;j++)oval(57+7*j,32+15*j,12,13)
    paper('M81 79L67 71L67 90L82 85L96 94L98 75Z',5)
    black('M79 87L79 107L99 104L87 88Z',4)
   }else black('M63 -14Q80 43 93 68Q82 80 44 68L37 29Z')
   g.restore()
  }
 }
 g.restore()
 if(jump){
  pen('M158 211 Q139 246 77 242 M205 212 Q229 246 281 222',null,15)
  oval(70,232,10,23);oval(289,212,11,23)
  pen('M121 295Q186 286 245 292M148 312L203 309',null,5)
 }else{
  pen('M160 250L153 318 M203 250L211 317',null,14)
  black('M154 309Q123 307 118 325L158 324Z',6);black('M207 310Q238 305 247 323L208 325Z',6)
 }
 g.save();if(jump)g.translate(0,-37)
 const dark=[0,3,5,7].includes(i)
 const shirt=dark?black:paper
 shirt('M160 165Q126 174 120 264Q181 278 241 261Q227 172 197 166Z')
 if([2,4,6].includes(i))for(let y=196;y<263;y+=18)pen('M132 '+y+'q49 9 95 -2',null,6)
 if(i===0||jump){
  black('M141 180Q108 186 79 126L54 144Q76 224 135 225Z')
  paper('M80 135Q99 90 78 101L73 113Q70 74 59 88L58 109Q39 84 38 101L48 122Q21 114 34 134Q42 146 60 148Z',7)
  pen('M37 62L26 41M66 59L76 36',null,7)
 }
 if(jump){
  black('M217 178Q251 186 276 120L303 132Q290 217 227 216Z')
  oval(294,110,16,20,white,8);star(76,245,20)
 }else if(i===0||i===5){
  black('M219 180Q264 203 265 245L238 250L216 222Z')
  oval(253,257,13,14,white,7)
  if(i===5){black('M138 177Q95 186 97 245L127 248L145 194Z');oval(108,257,13,14,white,7)}
 }
 if(i===7){
  black('M139 182Q110 180 100 244L128 250L141 215Z');oval(111,257,12,14,white,7)
  black('M216 187Q260 169 278 114L302 128Q287 215 227 224Z')
  paper('M279 116Q267 88 282 89L289 99L303 70Q313 61 312 81L306 99Q333 105 301 132Z',7)
  star(302,39,22);star(251,74,13);star(59,154,18)
 }
 g.save();g.translate(180,115);g.rotate([.14,-.12,0,-.12,.1,-.04,.06,.28][i])
 paper('M-70 -6C-74 -86 66 -88 70 -6C99 -19 97 22 69 21C58 76 -55 75 -68 21C-99 24 -99 -20 -70 -6Z',9)
 if(i===5||i===6){
  oval(0,-78,18,16,white,7)
  black('M-69 -29Q-53 -91 22 -69Q55 -62 68 -28Z')
  paper('M-75 -40Q-7 -53 73 -36L74 -15Q4 -27 -75 -15Z',8)
  for(let x=-62;x<=62;x+=17)pen('M'+x+' -36l-1 12',null,4)
 }else if(i===1||i===4||i===3){
  if(i===1){oval(-72,-42,24,23);oval(72,-42,24,23)}else if(i===3){black('M-60 -29Q-121 -78 -141 -8Q-157 28 -119 12Q-97 2 -83 -20ZM65 -34Q116 -83 136 -18Q147 10 131 10Q111 8 97 -16Z')}else oval(-12,-70,31,23)
  black('M-70 -4C-87 -85 70 -91 70 -3L40 -30L29 -16L18 -35L-1 -15L-13 -34L-36 -16L-41 -30Z',7)
 }else{
  black('M-69 10C-104 -87 65 -100 71 -8L64 9Q45 -14 35 -36Q20 -12 -13 -9L-5 -25Q-27 -11 -51 -12L-58 -27Z',7)
  pen('M-55 -35Q-42 -51 -23 -51 M-43 -31L-28 -42',null,3)
 }
 if(i===0||i===4||i===7){
  g.save();g.translate(i===7?-57:42,-46);g.rotate(i===7?-.54:.32)
  paper('M0 0Q-32 -32 -30 -7Q-36 22 -3 7Q29 29 29 2Q32 -24 0 0Z',6)
  oval(0,2,6,7,white,4);g.restore()
 }
 if(i===2){pen('M-61 -25L-46 -19M-58 -34L-43 -28',null,4)}
 if(jump||i===1)pen('M-43 10Q-31 -9 -20 9M20 9Q32 -10 43 10',null,7)
 else{oval(-30,4,3,6);oval(29,3,3,6)}
 if(!jump&&i!==1)pen('M-31 1L-38 -4M30 1L37 -4',null,4)
 if(i===7)oval(0,26,6,7,white,5)
 else if(jump||i===0)black('M-15 21Q0 27 16 20Q2 56 -15 21Z',5)
 else pen('M-14 23Q0 36 13 21',null,6)
 for(const x of [-52,41])for(let j=0;j<3;j++)pen('M'+(x+j*5)+' 20l-3 6',null,2)
 g.restore()
 if(i===0)star(292,113,25)
 if(i===5){
  paper('M138 187Q92 175 49 217L70 238Q103 210 143 212Z')
  paper('M117 159Q180 186 237 159L245 188Q181 213 113 187Z')
  pen('M139 171l-3 19M163 177l-3 17M211 176l3 15M96 192l9 17M72 204l12 16',null,7)
  for(const x of [49,57,65])pen('M'+x+' '+(x+170)+'l-14 10',null,6)
  star(44,116,17);star(294,78,25)
 }
 if([1,2,4,6].includes(i)){
  if(i===1){black('M177 269C44 191 140 126 180 182C229 120 307 191 177 269Z');star(65,141,17);star(290,206,23)}
  if(i===2){
   black('M105 151L139 151L147 135L200 135L211 152L253 152L252 223L104 223Z')
   oval(180,187,34,34,white,6);oval(180,187,21,21);oval(172,180,6,6,white,1)
   g.fillStyle=white;g.fillRect(219,160,18,10);star(290,126,26)
  }
  if(i===4){
   paper('M118 193H243L241 263H120Z');paper('M110 184H250V207H110Z')
   black('M171 185L189 184L190 262H171Z',4)
   pen('M181 184C117 181 152 137 181 184C219 135 243 181 181 184',null,8);star(66,149,22)
  }
  if(i===6){
   pen('M217 199Q266 190 246 217Q235 228 211 221',null,8)
   paper('M132 186Q180 191 224 185L213 244Q181 250 145 244Z')
   black('M179 231Q143 200 180 211Q214 197 179 231Z',4)
   pen('M251 175C230 157 271 145 251 128M276 180Q268 172 283 152',null,6)
  }
  for(const dir of [1,-1]){
   g.save();g.translate(180,i===2?-20:0);g.scale(dir,1)
   paper('M-56 205Q-95 185 -94 226Q-88 254 -50 232Z')
   oval(-55,214,15,15,white,7);g.restore()
  }
 }
 g.restore()
 const im=g.getImageData(0,0,724,724),d=im.data
 for(let j=0;j<d.length;j+=4)if(d[j+3]&&d[j]<200){
  const dust=rand(),v=Math.min(240,d[j]+Math.floor(36*rand()+112*dust**6))
  d[j]=d[j+1]=d[j+2]=v
  if(dust>.97)d[j+3]*=.55
 }
 g.putImageData(im,0,0)
 return a
}
const holidayIcons=['圣诞帽','拐杖糖','冬青果','金铃铛','礼物盒','圣诞袜','姜饼人','小雪人','松树','圣诞球','蝴蝶结','烛光']
const handTiles=[]
function handTile(i){
 if(handTiles[i])return handTiles[i]
 const a=canvas(362,362),g=a.getContext('2d')
 g.translate(181,181);g.scale(1.03,1.03);g.lineCap=g.lineJoin='round'
 const r='#cf393c',w='#fff9e9',h='#235c45',y='#efb348',k='#482f28',b='#be713d'
 function P(d,c,l=k,t=6){let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=t;g.stroke(p)}}
 function O(x,y,z,c,l=k){g.beginPath();g.arc(x,y,z,0,7);g.fillStyle=c;g.fill();if(l){g.lineWidth=5;g.strokeStyle=l;g.stroke()}}
 function bow(){P('M0 0 Q-142 -118 -123 -17 Q-122 62 0 0 Q133 66 123 -34 Q117 -108 0 0Z',r);P('M0 5Q-5 55 -78 98L-43 94L-37 119Q-3 75 0 9Q19 78 67 105L64 75L94 79Q25 45 0 5',r);O(0,0,19,r);P('M-23 -6L-57 -18M23 -5L55 -19',null,'#892928',5)}
 if(i===0){P('M-120 75Q-91 -164 38 -103Q100 -92 126 2L61 -26L89 72Z',r);P('M-123 42Q-25 19 88 40Q126 47 103 99Q-14 81 -120 106Q-152 81 -123 42Z',w);O(123,8,32,w)}
 if(i===1){g.rotate(.38);let d='M-47 141L-46 -60C-46 -151 95 -143 88 -43';P(d,null,k,61);P(d,null,w,50);g.lineCap='butt';g.setLineDash([27,33]);P(d,null,r,48)}
 if(i===2){P('M0 41Q-74 52 -87 18Q-84 -22 -144 -51Q-86 -34 -68 -83Q-39 -40 -6 -64Q23 -18 0 41Z',h);P('M8 36Q19 -57 63 -54Q87 -16 147 -43Q113 6 147 38Q86 15 74 69Q36 43 8 36',h);P('M-87 -32L0 40L96 0',null,'#98b884');for(let [x,z] of [[-27,43],[32,42],[0,84]]){O(x,z,32,r);O(x-9,z-10,6,w,null)}}
 if(i===3){O(0,-97,26,y);O(0,98,31,y);P('M-119 90Q-80 55 -80 -11C-75 -118 75 -118 80 -11Q80 54 119 90Q0 113 -119 90Z',y);P('M-94 57Q0 78 93 57M-49 -7Q-45 -31 -32 -38',null,w,11);g.translate(0,-80);g.scale(.55,.55);bow()}
 if(i===4){P('M-114 -46L112 -54L115 118L-107 123Z',h);P('M-132 -72L127 -76L132 -20L-129 -14Z',r);P('M-22 -72L16 -72L22 120L-17 120Z',y);g.translate(0,-75);g.scale(.72,.72);bow()}
 if(i===5){P('M-96 -88H39V24C182 -37 173 106 32 132Q-89 167 -91 71Z',r);P('M-111 -129L56 -121L53 -62L-114 -68Z',w);P('M95 11Q51 58 110 109Q182 44 95 11M-92 55Q-17 45 -24 137Q-100 139 -92 55',w);P('M-64 -19L-30 11L6 -20',null,w,10)}
 if(i===6){P('M-38 -44C-136 -182 133 -183 38 -44C199 -79 137 58 59 18L92 99C105 159 26 153 0 76C-29 157 -111 158 -91 94L-57 17C-162 63 -172 -89 -38 -44Z',b);for(let x of [-19,19])O(x,-94,6,k);P('M-20 -73Q0 -54 21 -73M-101 -38L-93 4M101 -39L93 5M-82 85L-41 102M81 83L41 101',null,w,8);O(0,0,11,r);O(0,40,11,h)}
 if(i===7){O(0,55,88,w);O(0,-61,69,w);for(let x of [-25,22])O(x,-71,5,k);P('M-4 -51L62 -42L-4 -35Z','#f18532');P('M-74 -14Q0 12 72 -14L76 16L52 21L80 91L44 99L19 23L-77 15Z',r);P('M-91 -101H86M-50 -105L-54 -153H49L53 -104Z',h,h,11);O(0,53,7,k);O(0,88,7,k)}
 if(i===8){P('M-19 86H19V147H-19Z',b);P('M0 -137L-86 -27L-49 -30L-114 40L-69 37L-140 112Q0 98 140 112L68 36L113 42L47 -30L87 -28Z',h);P('M-62 3Q10 38 60 -6M-94 69Q0 111 86 63',null,y,9);O(0,-129,20,y);O(-37,48,15,r);O(39,30,13,r)}
 if(i===9){O(0,-119,27,y);O(0,19,115,r);P('M-33 -92V-120H33V-92Z',y);P('M-105 -10Q0 23 105 -10M-106 37Q0 70 106 37M-65 -46L-48 -61',null,w,12)}
 if(i===10)bow()
 if(i===11){P('M-52 -37H53V120H-52Z',w);P('M0 -48C-70 -53 5 -121 2 -151Q82 -64 0 -48Z',y);P('M-45 3L43 52M-45 48L44 97',null,r,18);P('M-100 115H100Q79 145 0 143Q-78 146 -100 115',h)}
 return handTiles[i]=a
}
const topperNames=['亮粉金星','金丝灯星','暖光纸星']
const firstTopper=decals.length
const topperFiles=['./assets/gold-dust.webp','./assets/gold-wire.webp','./assets/warm-paper-star.webp']
names.push(...topperNames)
sources.push(...topperFiles)
decals.length=sources.length
function isTopper(k){return typeof k==='number'&&k>=firstTopper&&k<firstTopper+topperNames.length}
const topperPreviews=new Map()
function topperTile(i){
 const k=firstTopper+i
 if(decals[k])return decals[k]
 if(!topperPreviews.has(i)){
  const t=canvas(150,150),g=t.getContext('2d')
  g.translate(75,75);g.scale(.41,.41)
  const p=new Path2D(starPath)
  g.scale(3.4,3.4);g.translate(-540,-16)
  const metal=g.createLinearGradient(502,-19,575,49)
  const stops=['#ad590d','#fff4a5','#df8e15','#ffde76','#aa510c']
  stops.forEach((c,j)=>metal.addColorStop(j/4,c))
  g.fillStyle=metal;g.fill(p);g.strokeStyle=stops[0];g.stroke(p)
  topperPreviews.set(i,t)
 }
 return topperPreviews.get(i)
}
function treePeak(scale){
 const angle=+$('treeTurn').value*Math.PI/180
 return {x:treeX+640*scale*Math.sin(angle),y:treeY-640*scale*Math.cos(angle)}
}
function placeTopper(i){
 leaveDecoration()
 const scale=+$('treeSize').value/100
 let {x,y}=treePeak(scale)
 if(treeStyle<0){
  const top=slots.map((_,j)=>photoRect(j)).filter((_,j)=>!removed(j)).sort((a,b)=>(a[1]-a[3]/2)-(b[1]-b[3]/2))[0]
  x=top?top[0]:540;y=top?top[1]-top[3]/2-52:15
 }
 const s=Math.max(.36,Math.min(.55,.45*(treeStyle<0?1:scale))),pad=172*s
 const clampX=v=>Math.max(540-540/ratio+pad,Math.min(540+540/ratio-pad,v))
 x=clampX(x);y=Math.max(655-720/ratio+pad,Math.min(655+720/ratio-pad,y))
 for(const offset of [0,-1,1,-2,2,-3,3]){
  const trial=clampX(x+offset*pad*1.8)
  if(!stickers.some(st=>isTopper(st.k)&&Math.hypot(st.x-trial,st.y-y)<pad)){
   x=trial;break
  }
 }
 pick=stickers.push({k:firstTopper+i,x,y,s,r:0})-1
 update()
}
function topperLibrary(grid){
 topperNames.forEach((name,i)=>{
  const el=document.createElement('button'),t=canvas(150,150)
  const paint=()=>{const g=t.getContext('2d');g.clearRect(0,0,150,150);g.drawImage(topperTile(i),0,0,150,150)}
  paint()
  if(!decals[firstTopper+i])ensureTile(firstTopper+i).then(paint)
  el.append(t,name);el.dataset.topper=i;el.title=name+' · 添加到树顶'
  el.onclick=()=>{ensureTile(firstTopper+i).then(paint);placeTopper(i)};grid.append(el)
 })
}


function handLibrary(grid){
 holidayIcons.forEach((name,i)=>{
 const el=document.createElement('button'),t=canvas(150,150)
 t.getContext('2d').drawImage(handTile(i),0,0,150,150);el.append(t,name);el.dataset.holiday=i
 el.onclick=()=>{leaveDecoration();pick=stickers.push({k:'h'+i,x:540,y:655,s:.42,r:0})-1;update()};grid.append(el)
 })
}

const simpleNames=['实心圆点','空心圆圈','三颗小点','散落雪粒','细雪花','枝晶雪花','四角星芒','闪光组合','五角星','小爱心','空心爱心','小花朵','弯箭头','强调三笔','波浪线','手绘圈']
const sketchNames=['挥挥手','抱颗心','拍张照','开心跳','送礼物','围巾女孩','捧热饮','看星星']
const accentColors=['#ffffff','#fff0c6','#f6bf43','#c53844','#ee9eae','#265948','#85bcd3','#232120']
let accentInk=accentColors[3]
const extraTiles=new Map()
function basicTile(i,color){
 const a=canvas(362,362),g=a.getContext('2d')
 g.translate(181,181);g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=color
 function circle(x,y,r,line=0){g.beginPath();g.arc(x,y,r,0,7);if(line){g.lineWidth=line;g.stroke()}else g.fill()}
 function path(d,w=0){const p=new Path2D(d);if(w){g.lineWidth=w;g.stroke(p)}else g.fill(p)}
 function repeat(n,fn){g.save();for(let k=0;k<n;k++){fn(k);g.rotate(2*Math.PI/n)}g.restore()}
 function glint(x,y,s){g.save();g.translate(x,y);g.scale(s,s);path('M0 -150 Q12 -12 121 0 Q12 12 0 150 Q-12 12 -121 0 Q-12 -12 0 -150');g.restore()}
 if(i===0)circle(0,0,125)
 if(i===1)circle(0,0,120,24)
 if(i===2)for(let x of [-109,0,109])circle(x,0,34)
 if(i===3)for(const p of [[-122,-70,23],[19,-132,14],[135,-55,27],[-37,-18,33],[60,50,14],[-112,112,17],[78,133,23]])circle(...p)
 if(i===4||i===5)repeat(6,()=>{path('M0 0V-150 M-39 -110L0 -73L39 -110',i===4?14:18);if(i===5){path('M-27 -136L0 -110L27 -136M0 -51L36 -62L44 -26',13);circle(0,-150,13)}})
 if(i===6)glint(0,0,1.08)
 if(i===7){glint(-45,24,.88);glint(86,-90,.44);glint(112,87,.29)}
 if(i===8)path('M0 -158L46 -50L162 -42L73 32L100 147L0 86L-100 147L-73 32L-162 -42L-46 -50Z')
 if(i===9||i===10)path('M0 133 C-274 -54 -93 -207 0 -87 C102 -211 267 -46 0 133Z',i===10?18:0)
 if(i===11){repeat(6,()=>circle(0,-89,62));circle(0,0,63);g.globalCompositeOperation='destination-out';circle(0,0,34)}
 if(i===12)path('M-151 88Q-79 -125 141 -50M76 -120L149 -49L65 5',18)
 if(i===13)path('M-100 9L-148 -91M-23 -22L-9 -132M53 10L135 -65',25)
 if(i===14)path('M-156 8Q-121 -81 -76 0T0 0T76 0T156 -5',19)
 if(i===15)path('M93 -68C-75 -130 -238 41 -99 79C34 116 213 -22 131 -71C91 -97 19 -91 -47 -66',12)
 return a
}
function extraTile(s){
 const id=s.k+':'+(s.ink||'')
 if(!extraTiles.has(id)){
  if(extraTiles.size>90)extraTiles.clear()
  extraTiles.set(id,s.ink?basicTile(+s.k.slice(1),s.ink):pencilTile(+s.k.slice(1)))
 }
 return extraTiles.get(id)
}
function paintExtras(list,basic){
 if(basic){
 $('extraInk').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ink===accentInk))
 $('extraColor').value=accentInk
 }
 const labels=basic?simpleNames:sketchNames
 labels.forEach((name,i)=>{
  const k=(basic?'b':'p')+i,ink=basic?accentInk:null
  const b=document.createElement('button'),a=canvas(154,154)
  a.getContext('2d').drawImage(extraTile({k,ink}),0,0,154,154)
  if(basic&&parseInt(ink.slice(1,3),16)+parseInt(ink.slice(3,5),16)+parseInt(ink.slice(5),16)>570)b.className='darkSample'
  b.append(a,name);b.dataset.extra=k
  b.onclick=()=>{
   leaveDecoration();pick=stickers.push({k,ink,x:540,y:720,s:basic?[.14,.23,.32,.38,.27,.32,.21,.32,.25,.24,.28,.26,.54,.34,.55,.72][i]:.67,r:0})-1
   update()
  }
  list.append(b)
 })
}
function setExtraInk(ink){
 accentInk=ink
 const s=stickers[pick]
 if(s?.ink){s.ink=ink;draw()}
 const top=$('catalog').scrollTop
 renderLibrary();$('catalog').scrollTop=top
}
for(const ink of accentColors){
 const b=document.createElement('button')
 b.dataset.ink=ink;b.style.background=ink;b.title='颜色 '+ink;b.onclick=()=>setExtraInk(ink)
 $('extraInk').insertBefore(b,$('extraColor'))
}
$('extraColor').oninput=e=>setExtraInk(e.target.value)

const kindNames=['全部','基础图形','树形线稿','灯串','圣诞贴纸',null,'动物','食物饮品','手账纸片','文字','自定义']
const kindOrder=[0,4,1,8,6,7,10]
const packKinds={
 4:[1,53,79,4,7,25,44,78,3,50,76,51,26,28,42,74,27,45,54,48,43,61,52,55,5,56,2,75,47,58,62,6,63,64,65],
 6:[0,8,46,49,57,60,73,77,81],
 7:[82,83,84,85,86,87,88,89,90,91,92,93],
 8:[9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,66,67,68,80,32,33,34,35,36,37,38,39,40,41],
 9:[29,30,31,69,70,71,72]
}
const groupOf=new Map()
for(const [kind,ids] of Object.entries(packKinds))for(const k of ids)groupOf.set(k,+kind)
const libraryTiles=new Map()
let browseID=-1
function filterButton(parent,label,id,fn){
 const b=document.createElement('button')
 b.textContent=label;b.dataset.filter=id;b.onclick=()=>fn(id);parent.append(b)
}
function buildFilters(){
 $('stickerTabs').replaceChildren()
 for(const id of kindOrder)if(id!==10||packs.length>5)filterButton($('stickerTabs'),kindNames[id],id,k=>{
  if(browseID>=0&&!packMatches(browseID,k))browseID=-1
  stickerCategory(k)
  revealStickerGrid()
 })
 const filter=$('styleFilters')
 filter.replaceChildren(new Option('全部风格',-1))
 packs.forEach((pack,i)=>filter.add(new Option(pack.name,i)))
 filter.onchange=()=>filterStyle(+filter.value)
}
function packMatches(id,kind){
 if(!kind)return true
 const pack=packs[id]
 for(let j=0;j<pack.count;j++)if(names[pack.first+j]&&(groupOf.get(pack.first+j)??10)===kind)return true
 return false
}
function filterStyle(id){
 if(stickerGroup===2||stickerGroup===3)stickerGroup=lastKind
 browseID=id
 stickerCategory(id>=0&&!packMatches(id,stickerGroup)?0:stickerGroup)
 revealStickerGrid()
}
function leaveDecoration(){
 if(!showStickers)msg('已添加，打开「显示贴纸」即可在画布查看')
 if(stickerGroup!==2&&stickerGroup!==3)return
 stickerGroup=lastKind
 $('decoBody').hidden=true
 for(const b of $('decoCards').children)b.setAttribute('aria-expanded',false)
 $('stickerTip').hidden=$('stickerEdit').hidden=false
}
function revealStickerGrid(){
 if(!narrow.matches||tab!==1)return
 const tabs=$('stickerTabs').getBoundingClientRect()
 const top=sheet.querySelector('nav').getBoundingClientRect().bottom+8
 const bottom=sheet.getBoundingClientRect().bottom
 if(tabs.bottom+106>bottom||tabs.top<top)sheet.scrollTop+=tabs.top-top
}
let previewSheet=null,previewRequest=null
// Word previews must also work when the sticker sheet is unavailable.
const wordFallbacks=new Map()
function wordFallback(k){
 if(wordFallbacks.has(k))return wordFallbacks.get(k)
 const t=canvas(362,362),g=t.getContext('2d')
 g.textAlign='center';g.textBaseline='middle'
 g.shadowColor='#603920';g.shadowBlur=3;g.fillStyle='#ffebbe'
 if(k>=69){
  g.font=['bold italic 50px Georgia,serif','900 41px Arial,sans-serif','bold 59px serif','italic 46px Georgia,serif'][k-69]
  g.fillText(crystalCopy[k-66],181,181,326)
 }else if(k===29){
  g.font='italic 52px Georgia,serif';g.fillText('Starlit Wishes',181,181,326)
 }else{
  g.font=k===30?'bold 26px Georgia,serif':'bold 51px serif'
  g.fillText(k===30?'THE MIDNIGHT':'雪落在肩头',181,k===30?155:164,320)
  g.font=k===30?'bold 53px Arial,sans-serif':'bold 22px Georgia,serif'
  g.fillText(k===30?'SNOW CLUB':'S O F T  ·  S N O W',181,k===30?198:213,326)
 }
 wordFallbacks.set(k,t)
 return t
}
function paintLibraryPreview(k,tile){
 const g=tile.getContext('2d')
 g.clearRect(0,0,128,128)
 if(groupOf.get(k)===9)g.drawImage(decals[k]||wordFallback(k),0,0,128,128)
 else if(decals[k])g.drawImage(decals[k],0,0,128,128)
 else if(previewSheet){
  const n=previewSheet.naturalWidth/10
  g.drawImage(previewSheet,(k%10)*n,Math.floor(k/10)*n,n,n,0,0,128,128)
 }else{
  g.fillStyle='#92765f';g.font='22px sans-serif';g.textAlign='center'
  g.fillText(tileFailures.has(k)?'重试':'加载中',64,71)
 }
}
function requestLibraryPreviews(){
 if(previewSheet||previewRequest)return
 function fallback(){
  for(const [k,b] of libraryTiles){
   const tile=b.querySelector('canvas')
   if(!decals[k]&&b.isConnected)onVisible(tile,()=>{if(!previewSheet&&!decals[k])ensureTile(k)})
  }
 }
 const slow=setTimeout(fallback,2200)
 previewRequest=imageReady('./assets/sticker-preview-v3.webp').then(im=>{
  previewSheet=im
  for(const [k,b] of libraryTiles)paintLibraryPreview(k,b.querySelector('canvas'))
 }).catch(()=>{previewRequest=null;fallback()}).finally(()=>clearTimeout(slow))
}
window.addEventListener('online',()=>{if(tab===1&&libraryTiles.size)requestLibraryPreviews()})
function libraryTile(k,pack){
 if(groupOf.get(k)!==9&&!decals[k])requestLibraryPreviews()
 if(libraryTiles.has(k)){
  const b=libraryTiles.get(k)
  paintLibraryPreview(k,b.querySelector('canvas'))
  return b
 }
 const b=document.createElement('button'),tile=canvas(128,128)
 paintLibraryPreview(k,tile)
 if((k>=69&&k<=72)||(k>=29&&k<=31))tile.style.background='#344663'
 b.append(tile,names[k]);b.title=pack.name+' · '+names[k];b.dataset.key=k
 b.onclick=()=>{if(!decals[k])ensureTile(k);leaveDecoration();pick=stickers.push({k,x:540,y:720,s:editableGem(k)?(k<69?.86:1.18):.52,r:0})-1;update()}
 libraryTiles.set(k,b)
 return b
}
function isWord(s){return groupOf.get(s?.k)===9}
function renderTextStickers(){
 if(!$('typeLibrary').childElementCount){
  for(const editable of [true,false]){
   const h=document.createElement('b'),grid=document.createElement('div')
   h.className='kindTitle';h.textContent=editable?'可改文字':'固定字样'
   grid.className='libGrid'
   if(editable)grid.style.gridTemplateColumns='repeat(2,minmax(0,1fr))'
   for(const k of packKinds[9]){
    if(editableGem(k)!==editable)continue
    const b=libraryTile(k,packs.find(p=>k>=p.first&&k<p.first+p.count))
    grid.append(b)
   }
   $('typeLibrary').append(h,grid)
  }
 }
 for(const k of packKinds[9]){
  const tile=libraryTiles.get(k).querySelector('canvas')
  paintLibraryPreview(k,tile)
  if(!decals[k])ensureTile(k)
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted&&tab===2)renderTextStickers()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab===2)renderTextStickers()})
function groupTitle(label){
 const h=document.createElement('b');h.textContent=label;h.className='kindTitle';$('catalog').append(h)
}
function renderLibrary(){
 const area=$('catalog')
 $('trayStore').append(treeTray,lampTrayEl,inkTray)
 area.replaceChildren()
 const special=stickerGroup===2||stickerGroup===3
 const category=special?lastKind:stickerGroup
 for(const b of $('decoCards').children)b.setAttribute('aria-expanded',+b.dataset.deco===stickerGroup)
 $('decoBody').hidden=!special
 if(special){
  const tray=stickerGroup===2?treeTray:lampTrayEl
  $('decoBody').append(tray);tray.hidden=false
 }
 for(const b of $('stickerTabs').children)b.setAttribute('aria-pressed',+b.dataset.filter===category)
 $('styleFilters').value=browseID
 $('useStyle').hidden=browseID<0||browseID===packID
 const buckets=new Map()
 packs.forEach((pack,id)=>{
  if(browseID>=0&&browseID!==id)return
  for(let j=0;j<pack.count;j++){
   const k=pack.first+j,kind=groupOf.get(k)??10
   if(!names[k])continue
   if(kind===9||(category&&category!==kind))continue
   if(!buckets.has(kind))buckets.set(kind,[])
   buckets.get(kind).push(libraryTile(k,pack))
  }
 })
 for(const kind of kindOrder.slice(1)){
  if(category&&kind!==category)continue
  const tiles=buckets.get(kind)||[]
  if(!tiles.length&&(browseID>=0||kind!==1))continue
  if(!category)groupTitle(kindNames[kind])
  if(kind===4)tiles.sort((a,b)=>packKinds[4].indexOf(+a.dataset.key)-packKinds[4].indexOf(+b.dataset.key))
  const grid=document.createElement('div');grid.className='libGrid'
  if(kind===1&&browseID<0){area.append(inkTray);inkTray.hidden=false}
  area.append(grid)
  if(browseID<0){
   if(kind===1)paintExtras(grid,true)
   if(kind===4){topperLibrary(grid);handLibrary(grid)}
   if(kind===8){addSeries(grid,1);addSeries(grid,0)}
  }
  grid.append(...tiles)
 }
 area.scrollTop=0
}
let lastKind=0
function showDecorations(){
 const lamp=$('lightCard').getContext('2d'),tree=$('treeCard').getContext('2d')
 for(const [g,a,b] of [[lamp,'#182534','#374555'],[tree,'#123e35','#2c6050']]){
  const bg=g.createLinearGradient(0,0,0,180);bg.addColorStop(0,a);bg.addColorStop(1,b)
  g.fillStyle=bg;g.fillRect(0,0,480,180)
  for(let i=0;i<60;i++){g.fillStyle=i%4?'#ffffff58':'#ffdf98bd';g.beginPath();g.arc(i*127%480,i*i*13%179,1+i%3*.55,0,7);g.fill()}
 }
 lamp.drawImage(lampArt(0,1080,false,1),-30,-8,540,89)
 lamp.drawImage(lampArt(2,1080,false,1),-15,44,510,136)
 for(const [j,x] of [[0,88],[1,240],[2,392]]){
  tree.save();tree.translate(x,90);tree.scale(.112,.112);tree.translate(-540,-655)
  tree.strokeStyle=['#fff2d4','#ffd77e','#f4edd7'][j];tree.lineJoin=tree.lineCap='round';tree.lineWidth=40
  tree.stroke(new Path2D(paths[j]));tree.fillStyle='#ffdc86';tree.fill(new Path2D(starPath));tree.restore()
 }
}
showDecorations()
for(const button of $('decoCards').children)button.onclick=()=>{
 const id=+button.dataset.deco
 stickerCategory(stickerGroup===id?lastKind:id)
}
function stickerCategory(i){
 if(i!==2&&i!==3)lastKind=Math.max(0,i)
 stickerGroup=Math.max(0,i);pick=-1
 $('stickerTip').hidden=$('stickerEdit').hidden=i===2
 renderLibrary()
 if(photos.length)update()
}
const treeTray=$('treePanel'),lampTrayEl=$('lampTray'),inkTray=$('extraInk')
$('useStyle').onclick=()=>{if(browseID>=0)changePack(browseID)}
$('treeReset').onclick=()=>{treeX=540;treeY=655;$('treeSize').value=100;$('treeTurn').value=0;draw()}
$('treeRemove').onclick=()=>{treeStyle=-1;treeButtons();draw()}
function treeButtons(){
 Array.from($('treeShapes').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===treeStyle))
 Array.from($('treeColors').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===treeColor))
}
;treeNames.forEach((name,i)=>{
 let b=document.createElement('button')
 b.innerHTML='<svg viewBox="-20 -55 1120 1320" width="33" height="37"><path d="'+paths[i]+'" stroke="currentColor" stroke-width="42" fill="none" stroke-linejoin="round"/></svg>'
 b.append(name);b.onclick=()=>{if(stickerGroup!==2)stickerCategory(2);treeStyle=i;treeButtons();draw()};$('treeShapes').append(b)
})
treePalette.forEach(([name,base],i)=>{
 let b=document.createElement('button')
 b.innerHTML='<i style="background:'+base+'"></i>'
 b.append(name);b.onclick=()=>{treeColor=i;treeButtons();draw()};$('treeColors').append(b)
})
$('treePNG').onclick=()=>{
 if(treeStyle<0){msg('请先选择树形');return}
 const tile=canvas(1080,1440),g=tile.getContext('2d')
 g.translate(540,720);g.scale(ratio,ratio);g.translate(-540,-655);treeLayer(g)
 saveArtwork(tile,'树形线稿.png')
}
treeButtons();$('lineWeight').oninput=()=>draw()

let showStickers=true
const layerSwitches=document.querySelectorAll('.layerToggle')
layerSwitches.forEach(el=>el.onclick=()=>{
 if(drag||busy||playing)return
 showStickers=!showStickers
 layerSwitches.forEach(b=>b.setAttribute('aria-checked',String(showStickers)))
 document.body.classList.toggle('noStickers',!showStickers);$('overlay').textContent=showStickers?'透明边框与贴纸　PNG':'透明边框与线条　PNG'
 if(!showStickers&&stickers[pick]?.light==null)pick=-1
 update()
})
function draw(time=8,clock=time){
 if(kitSwitch)return
 const previewSize=c!==ctx?c.canvas.width:narrow.matches&&!busy&&!cutout?(playing?540:600):1080
 if(c===ctx&&art.width!==previewSize){art.width=previewSize;art.height=previewSize*4/3}
 c.setTransform(previewSize/1080,0,0,previewSize/1080,0,0)
const anim=!cutout&&(liveTime!==null||playing||(busy&&videoExport)||(!busy&&tab===6)),over=$('overPics').checked
if(liveTime!==null){
 c.save()
 const push=1+(hidePhotos||!photos.some(Boolean) ? .024 : 0)*Math.sin(Math.PI*liveTime/3)**2
 c.translate(540,720);c.scale(push,push);c.translate(-540,-720)
}
if(cutout)c.clearRect(0,0,1080,1440);if(mode===-1)paper();if(!cutout){c.drawImage(bg,0,0);if(anim&&!over)flurry(c,clock)}
c.save();c.translate(540,720);c.scale(ratio,ratio);c.translate(-540,-655)
treeLayer(c);let t=$('enterPics').checked?time:8,ink=theme===1?'#173a31':[3,4,8,13,16,18].includes(theme)?'#28473e':mode===5?'#fff4d9':'#392e2b'
let title=$('headline').value.trim(),m=chosen[0],redInk=mode===5?'#ffdba4':'#a22c3b',greenInk=mode===5?'#fff1ce':'#204d40'
let parts=title.split(/\s+/);if(parts.length===1&&title.length>=4&&/[一-龥]/.test(title))parts=[title.slice(0,Math.ceil(title.length/2)),title.slice(Math.ceil(title.length/2))]
const tx=kits[kitId]?.lines||kits[0].lines
typeArt(parts[0],m,tx[0],parts.length>1?tx[1]:(tx[1]+tx[5])/2,m<4?58:tx[2],tx[3],redInk,tx[8],c,parts.length===1,textInks[0])
typeArt(parts.slice(1).join(' '),m,tx[4],tx[5],m<4?59:tx[6],tx[7],redInk,tx[8],c,true,textInks[0])
typeArt($('year').value,chosen[1],tx[9],tx[10],tx[11],tx[12],greenInk,tx[13],c,true,textInks[1])
const follow=t<photoStart(slots.length-1)+.60?stickerTiming():null
order.forEach(i=>frame(i,t))
stickers.forEach(({k,x,y,s,r},i)=>{if(!showStickers&&stickers[i].light==null)return;transform(x,y,r,t,follow?follow(x,y):0);c.scale(s,s);if(stickers[i].light!=null){paintString(stickers[i],playing||busy?clock:tab===6?fxIntro:lampTime,!cutout&&(liveTime!==null||playing||(busy&&videoExport)||(!busy&&(tab===6||tab===1&&stickerGroup===3))))}else c.drawImage(stickerTile(stickers[i]),-181,-181,362,362);off();c.restore()})
typeArt($('wish').value,chosen[2],540,theme===1?1270:1286,chosen[2]<4?57:78,540,theme===1?'#173a31':[3,4,8,13,16,18].includes(theme)?'#28473e':greenInk,-.035,c,true,textInks[2])
if($('caption').value){
 const x=tx[9],y=tx[10],accent=textInks[3]||textInks[1]||'#924034'
 c.save();c.translate(x,y+39);c.strokeStyle=accent;c.fillStyle=accent;c.lineWidth=2.5;c.beginPath();c.moveTo(-86,1);c.quadraticCurveTo(-8,-4,85,0);c.stroke();c.beginPath();c.moveTo(0,-10);c.lineTo(7,0);c.lineTo(0,10);c.lineTo(-7,0);c.fill();c.restore()
 typeArt($('caption').value,chosen[3],x,y+76,39,237,accent,0,c,true,accent)
}
if(drag?.target>=0&&!playing&&!cutout&&!busy){
 const [x,y,w,h,r]=photoRect(drag.target)
 c.save();c.translate(x,y);c.rotate(r*Math.PI/180)
 c.fillStyle='#ffffff26';c.fillRect(-w/2,-h/2,w,h)
 c.strokeStyle='#fff';c.lineWidth=12;c.strokeRect(-w/2,-h/2,w,h)
 c.strokeStyle='#ae3946';c.lineWidth=7;c.strokeRect(-w/2,-h/2,w,h)
 c.restore()
}
if(freeMode&&freeIndex>=0&&!playing&&!cutout&&!busy){const box=freeBox(freeIndex);handles(box,box)}
if(stickers[pick]&&(showStickers||stickers[pick].light!=null)&&!playing&&!cutout&&!busy)handles(stickers[pick]);c.restore();if(anim&&over)flurry(c,clock);if(liveTime!==null)c.restore()
}
const photo=im=>({im,x:.5,y:.5,z:1})
let samples=[],savedBank=null,sampleBusy=false
let personal=[]
const demoDetail=()=>({...photo(personal[0]),x:.77,y:.68,z:2.05,repeat:true,demoDetail:true})
const sampleImages=new Map()
function sampleImage(src){
 if(!sampleImages.has(src))sampleImages.set(src,imageReady(src).catch(e=>{sampleImages.delete(src);throw e}))
 return sampleImages.get(src)
}
const exampleSources=["./assets/snow-2.jpg", "./assets/snow-5.jpg", "./assets/snow-3.jpg", "./assets/snow-7.jpg", "./assets/snow-4.jpg", "./assets/snow-6.jpg", "./assets/snow-8.jpg"]
function showReal(){
 if(!demo)return
 bank=savedBank;savedBank=null;demo=false
 photos=keys.map(k=>removedPhotos.has(k)?null:bank[k]||null)
 $('example').textContent='照片示例';$('example').setAttribute('aria-pressed','false')
 sel=-1
}
$('example').onclick=async()=>{
 if(sampleBusy||loadingFiles||busy||playing||drag)return
 if(freeMode)setFree(false)
 if(demo){if(hidePhotos)$('photoVis').click();showReal();update();return}
 const button=$('example')
 sampleBusy=true;button.disabled=true;button.textContent='载入中…'
 try{
 if(!personal.length){
 let done=0,progressOwner={};button.progressOwner=progressOwner
 const imgs=await Promise.all(exampleSources.map(async src=>{
  const im=await sampleImage(src)
  if(button.progressOwner===progressOwner)button.textContent='加载示例 '+(++done)+'/'+exampleSources.length
  return im
 }))
 personal=imgs
 }
 if(busy||playing||loadingFiles||drag)return
 if(hidePhotos)$('photoVis').click()
 syncBank();savedBank=bank
 bank=personal.map((im,i)=>({...photo(im),x:[.48,.53,.82,.51,.49,.49,.44][i]}))
 bank.push(keys.length===6?{...photo(personal[4]),demoDetail:true}:demoDetail(),{...bank[2],x:.98,z:1.65,repeat:true},{...bank[1],x:.7,y:.24,z:1.58,repeat:true})
 
 photos=keys.map(k=>removedPhotos.has(k)?null:bank[k]);demo=true;sel=-1
 button.setAttribute('aria-pressed','true');update()
 }catch(e){msg('示例照片加载失败，点击照片示例重试。'+e.message)}
 finally{button.progressOwner=null;sampleBusy=false;button.disabled=false;button.textContent=demo?'退出示例':'照片示例'}
}
function reset(){bank=Array(10).fill(null);photos=keys.map(()=>null);defaults();attachStickers();applyDensity();sel=pick=-1;panel(5)}
function panel(n){if(freeMode)setFree(false);tab=n;if(n===2)$('design').scrollTop=0;document.querySelectorAll('section').forEach((a,i)=>a.hidden=i!==n);document.querySelectorAll('nav button').forEach(a=>{a.className=+a.dataset.page===n?'on':'';a.setAttribute('aria-pressed',+a.dataset.page===n)});fxWatch();document.querySelector('aside').scrollTop=0;if(n!==1||isWord(stickers[pick]))pick=-1;if(n===2)renderTextStickers();update();if(n===5)syncSwatches();if(n===2)refreshText();if(n===1){if(stickerGroup===2&&pick>=0)stickerGroup=0;$('stickerEdit').hidden=stickerGroup===2;renderLibrary()}}
document.querySelectorAll('nav button').forEach((a,i)=>a.onclick=()=>panel(+a.dataset.page))
function update(){if(kitSwitch)return;
 if(document.body.classList.contains('sampleMode')!==demo){
 document.body.classList.toggle('sampleMode',demo)
 document.querySelectorAll('[data-layout]').forEach(btn=>btn.querySelector('img').src=layoutPreview(+btn.dataset.layout))
 document.querySelectorAll('#kitList img').forEach((img,i)=>{if(img.hasAttribute('src'))img.src=demo&&!hidePhotos?kitThumbs[i]:emptyThumbs[i]})
 }
 freeStatus();layoutStatus();
renderFrames();
$('count').textContent=demo?'预置照片 · '+photos.filter(Boolean).length+' 张':photos.filter(p=>p&&!personal.includes(p.im)&&!samples.includes(p.im)).length+' / '+slots.length+' 张已添加'
if(tab===0){$('grid').replaceChildren()
slots.forEach((_,i)=>{let el=document.createElement('button'),p=photos[i];el.className=i===sel?'active':'';if(hidePhotos){el.textContent=''}else if(p){el.innerHTML='<img alt="" src="'+thumbFor(p.im)+'">'}else el.textContent=removed(i)?'＋ 补图':'＋';el.innerHTML+='<b>'+(p?.repeat?'复用':i+1)+'</b>';el.onclick=()=>choose(i);$('grid').append(el)})
}
let p=photos[sel],s=stickers[pick]
$('photoEdit').innerHTML=p?'<div class="row">缩放<input style="width:45%" id="zoom" type="range" min="1" max="3" step=".01" value="'+p.z+'"><button id="replace" class="link">替换照片</button></div><small>多选时先替换当前照片，再补空位，剩余按顺序替换其他照片。框内拖动调整取景，拖到另一张照片或缩略图上松开即可互换。<button class="link" id="all">返回全部照片</button></small>':'<small>拖动画布照片或缩略图可互换位置，点选可调整取景或替换。重新选图只保留本次选择，补空位会保留已有照片。</small>'
if(demo)$('layoutHint').textContent='示例中选图会开始新的一组。要保留之前的照片，请先退出示例。'
if(p){$('all').onclick=()=>{sel=-1;update()};$('zoom').oninput=e=>{p.z=+e.target.value;queuePaint()};$('replace').onclick=()=>upload(sel)}
const wordSelected=isWord(s)
if(wordSelected) {
 $('typeEdit').append($('stickerEdit'));$('stickerEdit').hidden=false
}else if($('stickerEdit').parentElement===$('typeEdit')){
 $('stickerTip').after($('stickerEdit'));$('stickerEdit').hidden=stickerGroup===2
}
$('stickerEdit').innerHTML=s?'<div class="row">大小<input id="size" type="range" min="'+(s.ink ? .04:.14)+'" max="2.5" step=".01" value="'+s.s+'" style="width:80%"></div><div class="row">旋转<input id="rotate" type="range" min="-180" max="180" value="'+s.r+'" style="width:80%"></div><div class="row"><button id="front">置顶</button><button id="remove">删除贴纸</button></div>':''
if(s&&s.light!=null){
 const label=document.createElement('label');label.className='row';label.innerHTML='长度<input id="lampRange" type="range" min="300" max="2800" step="1" value="'+s.span+'"><output id="lampSpan"></output>'
 const controls=document.createElement('div');controls.id='lightMotion'
 controls.innerHTML='<label class="row"><b>灯泡交替闪烁</b><input type="checkbox" id="blinkOn" style="width:auto"></label><label class="row">闪烁速度<input type="range" min=".25" max="2" step=".125" id="blinkRate"><output id="rateOut"></output></label><label class="row">亮度<input type="range" min="0" max="180" step="5" id="blinkBright"><output id="brightOut"></output></label>'
 $('stickerEdit').prepend(controls,label)
 $('blinkOn').checked=s.blink!==false;$('blinkRate').value=s.rate??1;$('blinkBright').value=s.bright??100
 function showLight(){
 $('blinkRate').disabled=s.blink===false
 $('rateOut').textContent=s.blink===false?'常亮':$('blinkRate').value+'×'
 $('brightOut').textContent=$('blinkBright').value+'%'
 }
 showLight()
 controls.oninput=()=>{s.blink=$('blinkOn').checked;s.rate=+$('blinkRate').value;s.bright=+$('blinkBright').value;showLight();queuePaint()}
 const readSpan=()=>$('lampSpan').textContent=Math.round(s.span*s.s*ratio/10.8)+'%'
 $('lampRange').oninput=e=>{s.span=+e.target.value;readSpan();queuePaint()}
 $('size').addEventListener('input',()=>requestAnimationFrame(readSpan));readSpan()
}
if(wordSelected)$('remove').textContent='删除字样'
if(s&&(editableGem(s.k)||String(s.k).startsWith('paper-')&&s.text!=null)){
 const field=document.createElement('label'),input=document.createElement('input')
 field.textContent=String(s.k).startsWith('paper-')||s.k<69?'便签文字（清空可留白）':'文字内容'
 input.id='gemCopy';input.maxLength=24;input.value=s.text??crystalCopy[s.k-66]
 input.oninput=()=>{s.text=input.value;s.tile=null;s.draftTile=null;bounds[s.k]=null;draw()}
 field.append(input);$('stickerEdit').prepend(field)
}
if(s&&(narrow.matches&&tab===1||wordSelected&&tab===2)&&!drag)requestAnimationFrame(()=>{if((tab===1||tab===2)&&pick>=0)$('stickerEdit').scrollIntoView({block:'nearest'})});if(s){$('size').oninput=e=>{s.s=+e.target.value;queuePaint()};$('rotate').oninput=e=>{s.r=+e.target.value;queuePaint()};$('remove').onclick=removeSticker;$('front').onclick=()=>{stickers.push(...stickers.splice(pick,1));pick=stickers.length-1;update()}}
draw()}
function choose(i){if(loadingFiles)return;sel=i;panel(tab===4?4:0);if(!photos[i])upload(i);else if(narrow.matches&&tab===0)$('photoEdit').scrollIntoView({block:'nearest'})}
const winterDecals=[],loadingNotes=new Set(),failedNotes=new Set()
const needsNote=s=>editableGem(s.k)&&s.k<69&&s.text!=null&&!winterDecals[s.k-17]
function loadNote(k){
 if(loadingNotes.has(k)||winterDecals[k-17])return
 failedNotes.delete(k);loadingNotes.add(k)
 imageReady(noteSources[k-66]).then(im=>{
  winterDecals[k-17]=im;delete bounds[k];queuePaint()
 }).catch(()=>{
  failedNotes.add(k);msg('便签底图加载失败，联网后点导出可重试')
 }).finally(()=>loadingNotes.delete(k))
}
window.addEventListener('online',()=>{for(const s of stickers)if(needsNote(s))loadNote(s.k)})
function crystalInk(d,k,text){
 const W=724,H=250,Y=237
 const mask=canvas(W,H),m=mask.getContext('2d')
 const fonts=['bold 132px "Snell Roundhand",cursive','900 114px "Arial Black",Arial','bold 146px "Songti SC",serif','bold italic 110px Georgia,serif']
 m.font=fonts[k-52];m.textBaseline='middle';m.textAlign='center'
 m.lineJoin='round';m.lineWidth=[4,3,5,4][k-52]
 m.strokeText(text,362,125,638);m.fillText(text,362,125,638)
 const pixel=m.getImageData(0,0,W,H),rgba=pixel.data
 const dist=new Float32Array(W*H)
 for(let i=0;i<dist.length;i++)dist[i]=rgba[4*i+3]>110?100:0
 for(const step of [1,-1]){
  for(let i=step>0?W+1:dist.length-W-2;i>=W+1&&i<dist.length-W-1;i+=step){
   if(!dist[i])continue
   dist[i]=Math.min(dist[i],dist[i-step]+1,dist[i-step*W]+1,dist[i-step*(W+1)]+1.414,dist[i-step*(W-1)]+1.414)
  }
 }
 const palettes=[[[255,141,194],[177,169,255],[255,215,176]],[[88,180,246],[157,235,255],[171,153,255]],[[255,180,71],[255,233,155],[255,144,125]],[[192,141,255],[245,173,217],[114,220,245]]]
 const palette=palettes[k-52]
 for(let i=W;i<dist.length-W;i++){
  if(!rgba[i*4+3])continue
  const x=i%W,y=i/W|0,z=dist[i]
  const nx=(dist[i+1]-dist[i-1])*.5,ny=(dist[i+W]-dist[i-W])*.5
  const u=x*.045+y*.031,v=y*.055-x*.022
  const facet=Math.floor(u)+Math.floor(v)*2+(u%1>v%1?1:0)
  const base=palette[(facet+300)%3]
  const ray=Math.sin(x*.11+y*.063+z*.56)
  let light=.22+.24*Math.sin(.095*y+facet)+.22*ray
  if(z<4) light=.06+.77*(nx*.62+ny*.78)
  if(z>=4&&z<5.2)light=.89
  if(z>5&&Math.abs(u%1-v%1)<.042)light=.96
  if(Math.sin(x*.057+y*.036)>.968)light+=.58
  for(let ch=0;ch<3;ch++){
   const val=base[ch]
   rgba[4*i+ch]=light>0?val+(255-val)*light:val*(1+.65*light)
  }
  rgba[4*i+3]*=z>5&&light<.5?.84:1
 }
 m.putImageData(pixel,0,0)
 d.save();d.resetTransform()
 d.font=m.font;d.textBaseline='middle';d.textAlign='center';d.lineJoin='round'
 for(const [extra,color,offset] of [[5,'#794333',3],[4,'#ffc773',1],[2,'#fff5da',0]]){
  d.strokeStyle=color;d.lineWidth=m.lineWidth+extra;d.strokeText(text,362,362+offset,638)
 }
 d.globalCompositeOperation='destination-out';d.drawImage(mask,0,Y)
 d.globalCompositeOperation='source-over';d.drawImage(mask,0,Y)
 let prev=-80
 for(let x=26;x<W-26;x++){
  if(x-prev<98)continue
  for(let y=18;y<126;y++)if(dist[y*W+x]>2){
   d.save();d.translate(x,y+Y);d.fillStyle='white';d.shadowColor='#fff';d.shadowBlur=6
   d.fill(new Path2D('M0 -17 Q1 -2 13 0 Q1 2 0 17 Q-1 2 -13 0 Q-1 -2 0 -17'));d.restore()
   prev=x;break
  }
 }
 d.restore()
}

const crystalWords=['雾蓝云笺','蔷薇花笺','星月折笺','流光花体','冰晶印字','鎏金手书','星河细体']
const crystalCopy=['云端来信','A little magic','冬夜微光','Moonlit Waltz','FROST & LIGHT','星河入梦','Wish upon a star']
const editableGem=k=>k>=66&&k<73
function gemTile(k,text=crystalCopy[k-49]){
 const tile=canvas(724,724),d=tile.getContext('2d'),note=k<52
 d.scale(2,2);d.translate(181,181)
 if(note){
  if(winterDecals[k])d.drawImage(winterDecals[k],-181,-181,362,362)
  else{d.fillStyle='#fff4da';d.fillRect(-161,-65,322,130)}
 }
 if(k===51)d.translate(-21,0);if(k===50)d.translate(22,0)
 d.textAlign='center';d.textBaseline='middle'
 if(note){
  d.font=k===50?'bold italic 33px Georgia,serif':'bold 35px "Kaiti SC","Songti SC",serif'
  d.fillStyle='#573458'
  d.fillText(text,0,2,242)
 }else{
  crystalInk(d,k,text)
 }
 return tile
}
const scraps=[
 [['note',102,183,72,-6,'Dear Santa'],['strip',184,249,59,4,'WITH LOVE'],['burst',184,126,33,10],['loop',67,249,45,-18]],
 [['ticket',197,182,76,6,'NO. 1224'],['script',83,263,71,-7,'by moonlight'],['burst',96,130,29,-10],['loop',232,253,42,5]],
 [['strip',99,189,72,-5,'SPECIAL MAIL'],['note',186,252,68,7,'for you!'],['burst',70,253,32,-12],['loop',142,128,39,-9]],
 [['script',186,139,68,6,'December'],['ticket',104,256,74,-7,'XMAS EVE'],['burst',198,248,34,7],['loop',85,190,39,-13]],
 [['note',196,230,67,5,'snow day'],['script',94,152,70,-6,'let it snow'],['burst',99,227,30,-14],['loop',219,312,42,-15]]
]
const paperColors=[['#a22a39','#ffedcf','#f3b9ad'],['#34385d','#ffedab','#b4daeb'],['#97381f','#fff0c4','#b5d4ba'],['#205241','#ffe29c','#ebaaa0'],['#32597a','#eff8ff','#a2cfe6']]
function scrapTile(s){
 if(s.tile)return s.tile
 const [,kind,num]=s.k.split('-'),[ink,paper,tape]=paperColors[num]
 const a=canvas(724,724),g=a.getContext('2d');g.scale(2,2);g.translate(181,181)
 g.lineJoin=g.lineCap='round'
 const path=(d,fill,stroke,w)=>{let p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
 const shade=()=>{g.shadowColor='#36242055';g.shadowOffsetY=10;g.shadowOffsetX=3;g.shadowBlur=13}
 const off=()=>{g.shadowColor='transparent'}
 const label=(text,font,y,col,max,outline)=>{g.textAlign='center';g.textBaseline='middle';g.font=font;if(outline){g.strokeStyle=outline;g.lineWidth=15;g.strokeText(text,0,y,max)}g.fillStyle=col;g.fillText(text,0,y,max)}
 const star=(x,y,z,r)=>{g.save();g.translate(x,y);g.scale(z,z);g.rotate(r);path('M0 -139L32 -37L142 -40L52 22L90 127L-3 61L-96 122L-59 17L-141 -44L-34 -39Z',num==4?'#9dcfe7':'#ffc544','#fffaf0',17);path('M0 -120L28 -33L119 -34L43 18L76 107L-3 51L-80 103L-51 14L-119 -37L-30 -34Z',null,ink,7);g.restore()}
 shade()
 if(kind==='note'){
 path('M-157 -64L156 -67L151 49L128 68L-158 64L-154 48L-161 36L-155 18L-160 0L-154 -18L-160 -35Z',paper);off()
 for(let y=-42;y<=58;y+=24)path('M-154 '+y+'h304',null,ink+'33',2)
 path('M-124 -63V63',null,ink+'55',2)
 path('M126 68L128 43L151 49Z',ink+'55')
 g.save();g.rotate(-.08);path('M-60 -87L68 -86L62 -74L69 -60L64 -45H-66L-62 -57L-69 -70Z',tape+'ec');g.restore()
 label(s.text,'bold italic 59px Georgia,serif',9,ink,252)
 }else if(kind==='strip'){
 path('M-161 -42L158 -43L153 -18L162 8L155 43L-160 41L-153 18L-164 -3L-154 -24Z',ink);off()
 label(s.text,'bold 38px Courier New,monospace',2,'#fffaf1',282)
 }else if(kind==='ticket'){
 path('M-161 -57H162V-17Q130 0 162 17V57H-161V18Q-128 0 -161 -18Z',paper);off()
 g.setLineDash([6,6]);g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(-135,-45,270,90);g.setLineDash([])
 label(s.text,'bold 43px Georgia,serif',2,ink,239)
 }else if(kind==='script'){
 label(s.text,'italic bold 66px Georgia,serif',-3,ink,302,'#fffdf2');off()
 path('M-105 43Q-3 27 118 44',null,paper,8)
 }else if(kind==='burst'){
 star(-28,15,.86,.12);off();star(97,-95,.3,-.23);star(112,75,.18,.14)
 }else{
 path('M-145 26Q-51 -53 9 -26C94 11 -23 100 -28 17Q-30 -39 123 -12M83 -52L135 -11L90 24',null,ink,22);off()
 path('M-145 26Q-51 -53 9 -26C94 11 -23 100 -28 17Q-30 -39 123 -12M83 -52L135 -11L90 24',null,paper,12)
 }
 return s.tile=a
}

const bits=['奶油纸星','细长星芒','八角底花','牛皮信封','麻绳吊牌','齿孔邮票','手写信纸','撕边纸条','森林胶带','复古铭牌','十二月历','牛皮相角']
function cutPaper(s){
 if(s.tile)return s.tile
 const i=+s.k.slice(9),a=canvas(724,724),g=a.getContext('2d');g.scale(2,2);g.translate(181,181)
 const cream='#fff3d5',red='#a33232',brown='#774431',pine='#486048'
 function shape(d,c,w=0){let p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function txt(t,y,size,c,font='italic Georgia',max=260,x=0){g.font=font.replace(' ', ' '+size+'px ');g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y,max)}
 g.shadowColor='#251f272f';g.shadowBlur=13;g.shadowOffsetY=8
 if(i===0)shape('M-8 -158L39 -47L156 -56L63 26L111 137L1 72L-114 146L-68 18L-160 -35L-44 -43Z',cream)
 if(i===1)shape('M0 -163Q8 -8 119 0Q7 8 0 163Q-8 8 -119 0Q-8 -8 0 -163',cream)
 if(i===2)shape('M0 -166L16 -45L110 -126L44 -15L161 0L44 16L110 126L16 45L0 166L-16 45L-110 126L-44 16L-161 0L-44 -16L-110 -126L-16 -45Z','#9aab6dba')
 if(i===3){box(-156,-95,312,190,'#e8b881');shape('M-156 -95L0 25L156 -95','#f7cf9c');shape('M-156 -95L0 25L156 -95M-156 95L-33 -1M156 95L33 -1','#995735',2);box(-155,-11,310,22,red);box(-10,-95,20,190,red);shape('M0 0C-158 -99 -105 64 0 0C158 -99 105 64 0 0M0 0Q-56 38 -44 101M0 0Q24 76 85 88',red,13);dot(0,0,13,'#891f27')}
 if(i===4){shape('M-95 -41L-54 -89H54L95 -41V150H-95Z','#efcfba');dot(0,-52,14,brown);shape('M0 -52C-18 -170 -170 -126 -83 -102C15 -82 90 -173 116 -127C130 -79 -18 -94 0 -52M0 -93Q-89 -94 -133 9M0 -92L121 -6','#c9976c',7);txt('✶',37,90,red);txt(s.text,108,31,brown,'italic Georgia',165)}
 if(i===5||i===10){let w=i===5?143:115,h=i===5?110:149;box(-w,-h,w*2,h*2,cream);g.shadowColor='transparent';g.globalCompositeOperation='destination-out';for(let x=-w;x<=w;x+=20)for(let k of [-1,1])dot(x,h*k,6,'black');for(let y=-h;y<h;y+=20)for(let k of [-1,1])dot(w*k,y,6,'black');g.globalCompositeOperation='source-over';g.strokeStyle=red;g.lineWidth=2;g.strokeRect(-w+15,-h+15,w*2-30,h*2-30)}
 g.shadowColor='transparent'
 if(i===5){txt('POST   •   25',-65,23,red,'bold Georgia');for(let x of [-63,0,63]){g.save();g.translate(x,0);shape('M0 -40L-28 8L-16 6L-36 42H36L16 6L28 8Z',red);g.restore()}txt(s.text,68,28,red)}
 if(i===6||i===7){shape('M-157 -77L153 -80L149 -64L156 -38L151 -14L155 20L149 63L155 76L-151 80L-155 45L-151 1L-156 -23Z',i===6?'#f9e4de':'#ffe178');if(i===6){for(let y=-36;y<76;y+=31)box(-142,y,282,1,'#96695a69');txt(s.text,-21,35,brown);txt('with love, always',31,30,brown)}else txt(s.text,0,49,brown)}
 if(i===8){shape('M-151 -45H155L139 -2L155 45H-154L-141 4Z',pine);for(let x=-96;x<=96;x+=48){g.save();g.translate(x,0);shape('M0 -30L-14 -4H-8L-19 18H-3V26H3V18H19L8 -4H14Z',cream);g.restore()}}
 if(i===9){g.beginPath();g.roundRect(-160,-83,320,166,23);g.fillStyle=cream;g.fill();g.lineWidth=6;g.strokeStyle=red;g.stroke();for(let x of [-140,140])for(let y of [-61,61])dot(x,y,5,brown);txt('20     WINTER     26',-54,22,red,'bold Georgia');txt(s.text,0,59,red,'bold Arial',283);txt('DECEMBER  •  25',57,20,brown,'bold Georgia')}
 if(i===10){txt('December',-97,40,red,'italic Georgia',189);txt('2026',-61,18,brown,'bold Georgia');for(let j=0;j<31;j++){const n=j+2;txt(j+1,-26+Math.floor(n/7)*31,18,j===24?red:brown,'bold Georgia',21,(n%7-3)*27)}shape('M35 64Q53 40 77 64Q81 90 37 78Z',red,2)}
 if(i===11){shape('M-134 -134H138L-134 138Z','#b38a66');shape('M-134 -134L135 -134L1 0Z','#e3c49b');shape('M-134 -134L-134 132L1 0Z','#c29f78')}
 return s.tile=a
}
const series34=[
 ['奶油纸星','细长星芒','八角底花','折纸星','描边星','偏心星','双星','星轨','十字闪','钻石芒','碎光','六角雪星','太阳花','波边圆','锯齿章','花瓣底'],
 ['牛皮信封','酒红火漆','航空信封','露头信笺','麻绳吊牌','圆形礼签','车票吊牌','长条书签','松林邮票','雪山邮票','月夜邮票','爱心邮票','手写信纸','蓝格便签','日记页','活页纸','撕边纸条','打字纸条','折角便条','燕尾缎带','森林胶带','红格胶带','条纹胶带','星点胶带','复古铭牌','酒店钥匙牌','电影票根','椭圆封签','十二月历','翻页日签','横版周历','日期圆章','牛皮相角','双线相角','镂空相角','贴布相角']
]
function make34(group,j){
 const idx=group?3+Math.floor(j/4):j
 const k=group?(j%4===0?'paper-bit'+idx:'paper-set'+j):j<3?'paper-bit'+j:'paper-sky'+j
 const text=group?({3:'Dear you',4:'Merry',5:'For you',6:'NO. 25',7:'December',8:'North Pole',9:'ALPS',10:'MIDNIGHT',11:'Love',12:'Dear Santa,',13:'note to self',14:'Dear diary',15:'my list',16:'snow days',17:'on film',18:'hello!',19:'JOY',24:'MEMORIES',25:'ROOM 25',26:'ADMIT ONE',27:'with love',29:'25',31:'DEC 25'})[j]:undefined
 return {k,text,x:540,y:660,r:0,s:group?(j>=32?.31:.61):.26}
}
function draw34(s){
 if(s.tile)return s.tile
 const sky=s.k.startsWith('paper-sky'),n=+s.k.slice(9),c=canvas(724,724),g=c.getContext('2d')
 g.scale(2,2);g.translate(181,181);g.lineJoin='round';g.lineCap='round'
 const milk='#fff2ce',r='#b1353b',jade='#355847',blue='#345179',gold='#edbb5e',paper='#fff9ea',pink='#eab3b6',tan='#c69061',ink='#593833',ice='#c1dce3'
 function path(d,col,w){const p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke(p)}else{g.fillStyle=col;g.fill(p)}}
 function rect(x,y,w,h,col,z=0){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,z);g.fill()}
 function oval(x,y,a,b,col,w){g.beginPath();g.ellipse(x,y,a,b,0,0,7);if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
 function label(t,x,y,z,col,max=250,font='bold Georgia'){g.font=font.replace(' ',' '+z+'px ');g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y,max)}
 function star(x,y,a,b,k,col,w,rot=0){let d='';for(let i=0;i<k*2;i++){let t=i*Math.PI/k+rot,l=i%2?b:a;d+=(i?'L':'M')+(x+l*Math.sin(t))+' '+(y-l*Math.cos(t))}path(d+'Z',col,w)}
 function edge(){g.shadowColor='#2b1c1c42';g.shadowOffsetY=8;g.shadowBlur=12}
 function flat(){g.shadowColor='transparent'}
 function flash(x,y,z,col){g.save();g.translate(x,y);g.scale(z,z);path('M0 -100Q6 -6 80 0Q6 6 0 100Q-6 6 -80 0Q-6 -6 0 -100',col);g.restore()}
 if(sky){
 if(n===3){star(0,0,161,69,5,gold);for(let j=0;j<5;j++){path('M0 -161L40 -56L0 0Z',milk);g.rotate(Math.PI*.4)}}
 if(n===4)star(0,0,151,66,5,milk,12,.22)
 if(n===5)path('M-64 -150L13 -47L147 -110L64 17L140 114L-16 65L-89 159L-73 25L-159 -42L-42 -43Z',pink)
 if(n===6){star(-47,31,112,45,5,milk,0,-.2);star(86,-81,65,30,5,gold,0,.32)}
 if(n===7){path('M-157 73Q-96 -25 65 -47M-145 100Q-61 24 23 4',milk,9);star(76,-47,82,36,5,gold,0,.25)}
 if(n===8){flash(0,0,1.56,milk);star(0,0,105,13,4,milk,0,.785)}
 if(n===9)path('M0 -158L25 -30L106 0L23 25L0 158L-19 31L-105 0L-20 -28Z',ice)
 if(n===10){flash(-54,19,1.15,milk);flash(68,-81,.67,gold);flash(100,60,.46,milk);oval(-131,-75,11,11,pink)}
 if(n===11){for(let j=0;j<6;j++){path('M0 0V-147M-38 -116L0 -76L38 -116',ice,13);g.rotate(Math.PI/3)}}
 if(n===12)star(0,0,157,76,16,gold)
 if(n===13){for(let j=0;j<14;j++){oval(0,-120,33,34,milk);g.rotate(Math.PI/7)}oval(0,0,126,126,milk)}
 if(n===14)star(0,0,157,125,24,pink)
 if(n===15){for(let j=0;j<8;j++){oval(0,-88,48,70,ice);g.rotate(Math.PI/4)}oval(0,0,75,75,ice)}
 return s.tile=c
 }
 edge()
 if(n<4){
 let bg=n===1?tan:n===2?paper:ice
 if(n===3){rect(-146,-46,292,164,blue);flat();rect(-125,-123,250,187,paper);label(s.text,0,-77,39,ink,210,'italic Georgia');for(let j=0;j<3;j++)rect(-100,-43+j*20,200,2,tan)}
 rect(-151,n===3?-24:-97,302,n===3?143:194,bg);flat()
 if(n!==3){path('M-150 -96L0 30L150 -96',n===1?'#dbad84':ice);path('M-150 -96L0 30L150 -96M-150 97L-30 6M150 97L30 6',ink,3)}
 else path('M-151 -27L0 67L151 -27V-42L-151 -42',paper)
 if(n===1){oval(0,28,37,35,r);oval(0,28,26,26,'#842d25',4);star(0,28,20,9,5,gold)}
 if(n===2)for(let x=-147,i=0;x<126;x+=24,i++)for(let y of [-92,81])path('M'+x+' '+y+'h14l9 11h-14Z',i%2?r:blue)
 }
 if(n>=5&&n<=7){
 let col=n===5?r:n===6?jade:blue
 if(n===5)oval(0,27,120,120,col)
 if(n===6)path('M-93 -87H93V-7Q62 8 93 26V144H-93V26Q-62 7 -93 -7Z',col)
 if(n===7)path('M-65 -87H65V152L0 116L-65 152Z',col)
 flat();let y=n===5?-63:-59;oval(0,y,14,14,gold);oval(0,y,8,8,ink)
 path('M0 -59C-92 -180 85 -200 0 -59M0 -59L56 -140',tan,6)
 if(n===7){g.rotate(-Math.PI/2);label(s.text,-30,0,38,milk,156,'italic Georgia')}
 else{label(s.text,0,33,47,milk,n===5?193:142,'italic Georgia');star(0,95,18,7,5,gold)}
 }
 if(n>=9&&n<=11){
 rect(-123,-150,246,300,paper);flat()
 g.globalCompositeOperation='destination-out';for(let i of [-1,1]){for(let j=-110;j<120;j+=22)oval(j,i*150,6,6,ink);for(let j=-137;j<150;j+=22)oval(i*123,j,6,6,ink)}g.globalCompositeOperation='source-over'
 rect(-102,-129,204,207,[ice,blue,pink][n-9])
 if(n===9){path('M-102 34L-19 -97L42 4L68 -43L102 25V78H-102Z',blue);path('M-56 -38L-19 -97L17 -37L-5 -47L-21 -30L-34 -51Z',paper);oval(54,-87,18,18,r)}
 if(n===10){oval(-15,-40,62,62,milk);oval(6,-59,58,58,blue);star(55,-29,24,7,4,gold);star(-56,36,12,5,4,paper)}
 if(n===11)path('M0 48C-175 -70 -29 -147 0 -65C36 -148 171 -65 0 48Z',r)
 label(s.text,0,106,27,blue,185)
 }
 if(n>=13&&n<=15){
 rect(-126,-138,252,276,n===13?'#e6f3f4':paper);flat()
 if(n===13){for(let j=-120;j<=120;j+=24){rect(j,-137,1,274,'#8bb9be');rect(-126,j,252,1,'#8bb9be')}rect(-52,-153,104,32,'#dd8c819c')}
 if(n===14)for(let j=0;j<7;j++)rect(-108,-25+j*23,212,2,'#c79481')
 if(n===15){for(let j=-96;j<=96;j+=32)oval(j,-119,7,7,ink);for(let y=0;y<120;y+=36){rect(-97,y,15,15,blue);rect(-93,y+4,7,7,paper);rect(-68,y+13,160,2,ice)}}
 label(s.text,0,n===13?0:-63,43,n===14?r:blue,216,'italic Georgia')
 }
 if(n>=17&&n<=19){
 if(n===17)path('M-156 -42L155 -46L151 0L160 38L-147 43L-142 23Z',blue)
 if(n===18){rect(-120,-91,240,177,pink);flat();path('M71 86L120 35V86Z','#d09081');path('M71 86L120 35H71Z',paper)}
 if(n===19)path('M-161 -53H161L126 0L161 53H-161L-124 0Z',r)
 flat();label(s.text,0,0,49,n===18?ink:milk,205,n===17?'bold monospace':'italic Georgia')
 }
 if(n>=21&&n<=23){
 let p=new Path2D('M-153 -48L157 -51L147 -28L157 -9L148 9L159 26L150 51L-157 48L-149 24L-161 0L-149 -22Z')
 g.fillStyle=n===23?blue:milk;g.fill(p);flat();g.clip(p)
 if(n===21){for(let x=-157;x<170;x+=36)rect(x,-54,17,108,'#c2364390');for(let y=-47;y<55;y+=36)rect(-170,y,340,17,'#c2364390')}
 if(n===22){g.rotate(.43);for(let x=-180;x<182;x+=36)rect(x,-140,16,280,jade)}
 if(n===23)for(let x=-117;x<130;x+=58){star(x,0,21,8,5,gold);oval(x+29,0,4,4,milk)}
 }
 if(n===25){path('M0 -152L131 0L0 152L-131 0Z',jade);flat();path('M0 -136L115 0L0 136L-115 0Z',gold,3);oval(0,-85,12,12,gold);label(s.text,0,0,39,milk,185);star(0,72,15,6,4,gold)}
 if(n===26){path('M-160 -78H160V-19Q125 0 160 19V78H-160V19Q-125 0 -160 -19Z',pink);flat();g.setLineDash([7,5]);path('M83 -77V77',ink,3);label(s.text,-30,0,37,ink,187);label('12',111,0,21,ink,36)}
 if(n===27){oval(0,0,158,89,r);flat();oval(0,0,145,77,milk,3);label(s.text,0,0,54,milk,255,'italic Georgia')}
 if(n===29){rect(-119,-123,238,264,paper,10);flat();rect(-119,-123,238,65,r,6);for(let x of [-72,72])rect(x-7,-145,14,47,ink,6);label('DEC',0,-88,28,milk);label(s.text,0,34,130,r,198)}
 if(n===30){rect(-162,-72,324,144,ice);flat();label('DECEMBER',0,-34,28,blue);for(let j=0;j<7;j++){if(j===4)oval(-132+j*44,22,20,20,r);label(21+j,-132+j*44,22,25,j===4?milk:blue,38)}}
 if(n===31){flat();for(let z of [123,136])oval(0,0,z,z,r,4);path('M-119 39H119M-119 -39H119',r,4);label(s.text,0,0,49,r,200);for(let y of [-79,79])star(0,y,21,8,5,r)}
 if(n===33){path('M-139 -136H136L-139 138Z',blue);flat();path('M-124 98V-120H98Z',gold,4);path('M-110 68V-106H68Z',gold,2)}
 if(n===34){path('M-138 -138H129L85 -94H-93V84L-138 129Z',jade);flat();path('M-138 129L129 -138',jade,12)}
 if(n===35){path('M-141 -141H137L-141 137Z',r);flat();g.setLineDash([10,8]);path('M-124 -124H99L-124 99Z',milk,5)}
 return s.tile=c
}

function addSeries(grid,group){
 series34[group].forEach((name,j)=>{
 const el=document.createElement('button'),t=canvas(154,154),obj=make34(group,j)
 t.getContext('2d').drawImage(stickerTile(obj),0,0,154,154)
 if(!group)el.className='darkSample'
 el.dataset.series=group+'-'+j;el.append(t,name)
 el.onclick=()=>{leaveDecoration();pick=stickers.push(make34(group,j))-1;update()};grid.append(el)
 })
}
function stickerTile(s){
 if(isTopper(s.k))return topperTile(s.k-firstTopper)
 if(String(s.k).startsWith('paper-bit'))return cutPaper(s)
 if(/^paper-(set|sky)/.test(s.k))return draw34(s)
if(String(s.k).startsWith('paper-'))return scrapTile(s);if(/^h[0-9]+$/.test(s.k))return handTile(+s.k.slice(1))
 if(typeof s.k==='string'&&/^[bp]\d+$/.test(s.k))return extraTile(s)
 if(!editableGem(s.k)||s.text==null)return tileFor(s.k)
 if(needsNote(s)){
  if(!failedNotes.has(s.k))loadNote(s.k)
  if(!s.draftTile)s.draftTile=gemTile(s.k-17,s.text)
  return s.draftTile
 }
 s.draftTile=null
 if(!s.tile)s.tile=gemTile(s.k-17,s.text)
 return s.tile
}


const packs=[
 {name:'复古蜡笔拼贴',label:'手绘',other:'纸片',first:0,count:17,split:9,picks:[0,8,9]},
 {name:'水彩手账',label:'手账',other:'纸条与字',first:17,count:25,split:12,picks:[23,17,20]},
 {name:'琉璃冬信',label:'琉璃饰品',other:'便签与字',first:42,count:31,split:24,picks:[42,60,66]},
 {name:'银线水彩',label:'银线水彩',other:'',first:73,count:9,split:9,picks:[73,77,81]},
 {name:'银色勾边',label:'银色勾边',other:'',first:82,count:12,split:12,picks:[82,86,93]}
]
let packID=0
const packLayouts=new Map(),layoutStickers=new Map()
function packDefault(base,id){
 if(packs[id].first===82)return base.slice(0,8).map((s,i)=>({...s,k:82+[0,5,1,6,4,11,9,8][i],s:Math.min(.43,s.s*.8)}))
 if(packs[id].first===73)return base.slice(0,9).map((s,i)=>({...s,k:73+[7,0,1,5,4,8,3,6,2][i],s:Math.min(.44,s.s*.78)}))
 const pack=packs[id]
 const keys=Array.from({length:pack.count},(_,i)=>pack.first+i).filter(k=>names[k])
 return base.map((s,i)=>({...s,k:keys[i%keys.length],s:s.s*(s.k>=9?.86:1)}))
}
function packKey(){return packID+':'+current}
function rememberStickers(){packLayouts.set(packKey(),stickers)}
function attachStickers(){
 if(!layoutStickers.has(current))layoutStickers.set(current,stickers.map(s=>({...s})))
 if(!packLayouts.has(packKey()))packLayouts.set(packKey(),packID===0?layoutStickers.get(current).map(s=>({...s})):packDefault(layoutStickers.get(current),packID))
 stickers=packLayouts.get(packKey())
}
function changePack(id){
 if(!photos.length||busy||playing)return
 rememberStickers();packID=id
 if(!packLayouts.has(packKey()))packLayouts.set(packKey(),packDefault(layoutStickers.get(current),id))
 stickers=packLayouts.get(packKey());drag=null;pick=-1
 refreshPackButtons();openStyle(id)
}
function refreshPackButtons(){
 const key=packs[packID].picks[0];$('badge').src=sources[key]||thumbFor(decals[key])
 buildFilters()
}
function openStyle(i){browseID=i;stickerCategory(0)}
$('importPack').onclick=()=>$('packFiles').click()
$('packFiles').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';if(!files.length)return
 const first=decals.length;$('importPack').disabled=true
 const added=[]
 for(let f of files){
  try{const im=await createImageBitmap(f),tile=canvas(362,362),r=362/Math.max(im.width,im.height)
  tile.getContext('2d').drawImage(im,181-im.width*r/2,181-im.height*r/2,im.width*r,im.height*r)
  im.close();added.push([tile,f.name.replace(/\.[^.]+$/,'')])}catch{}
 }
 $('importPack').disabled=false
 if(!added.length){$('importHint').textContent='没有可用的图片，请选 PNG 或 WebP 文件。';return}
 added.forEach(([tile,name])=>{decals.push(tile);names.push(name)})
 const n=added.length
 packs.push({name:$('newName').value.trim()||'自定义贴纸 '+packs.length,first,count:n,split:n,label:'贴纸',other:'',picks:Array.from({length:Math.min(3,n)},(_,i)=>first+i)})
 $('newName').value='';refreshPackButtons();openStyle(packs.length-1)
}
const thumbsCache=new Map()
let rimSettings=slots.map(()=>[100,100]),widthDrag=false,widthRequest=0
const rimColors=[['雪白','#ffffff'],['奶油','#fff0d2'],['樱粉','#edb4b9'],['莓红','#ab3946'],['松绿','#25574a'],['雾蓝','#90baca'],['焦糖','#be8954'],['墨黑','#302e30']]
function showRimColor(){
 const value=rimSettings[sel<0?0:sel][2]
 const mixed=sel<0&&rimSettings.some(row=>row[2]!==value)
 const match=rimColors.find(([,hex])=>hex===value)
 $('rimColorName').textContent=mixed?'各张不同':match?.[0]||value?.toUpperCase()||'原色'
 for(const b of $('rimChips').querySelectorAll('button'))b.setAttribute('aria-pressed',!mixed&&value===b.dataset.color)
 const custom=$('rimCustom').parentElement,chosen=!mixed&&value&&!match
 custom.classList.toggle('chosen',!!chosen)
 custom.style.background=chosen?value:''
 custom.style.color=chosen?'white':''
 custom.style.textShadow=chosen?'0 0 3px #333':''
 if(value&&!mixed&&$('rimCustom').value!==value)$('rimCustom').value=value
}
function applyRimColor(color){
 rimSettings.forEach((row,i)=>{if(sel<0||sel===i){if(color)row[2]=color;else row.length=2}})
 cache.clear();draw();renderFrames()
}
for(const [name,color] of rimColors){
 const b=document.createElement('button')
 b.title=name;b.setAttribute('aria-label',name);b.dataset.color=color
 b.style.setProperty('--chip',color);b.onclick=()=>applyRimColor(color)
 $('rimChips').insertBefore(b,$('rimCustom').parentElement)
}
$('rimOriginal').onclick=()=>applyRimColor(null)
$('rimCustom').oninput=e=>changeWidth(2,e.target.value)
$('rimCustom').onchange=finishWidth
function showWidths(){
 showRimColor()
 const first=rimSettings[sel<0?0:sel]
 ;['rim','foot'].forEach((name,k)=>{
 const mixed=sel<0&&rimSettings.some(row=>row[k]!==first[k])
 $(name+'Size').value=first[k];$(name+'Val').textContent=mixed?'不同':first[k]+'%'
 $(name+'Size').setAttribute('aria-valuetext',mixed?'各张不同':first[k]+'%')
 })
}
function changeWidth(k,v){
 rimSettings.forEach((row,i)=>{if(sel<0||sel===i)row[k]=v})
 showWidths()
 if(!widthRequest)widthRequest=requestAnimationFrame(()=>{widthRequest=0;cache.clear();draw()})
}
function finishWidth(){
 widthDrag=false;cancelAnimationFrame(widthRequest);widthRequest=0;cache.clear();draw();renderFrames()
}
;['rimSize','footSize'].forEach((id,k)=>{
 $(id).addEventListener('input',e=>{widthDrag=true;changeWidth(k,+e.target.value)})
 $(id).addEventListener('change',finishWidth)
 $(id).addEventListener('pointercancel',finishWidth)
 $(id).addEventListener('blur',()=>{if(widthDrag)finishWidth()})
})
$('resetWidths').onclick=()=>{changeWidth(0,100);changeWidth(1,100);finishWidth()}
let festive=true
$('festiveMix').onclick=()=>{sel=-1;styles=slots.map((_,i)=>[9,10,12,11,13,14,16,17,15,9][i%10]);cache.clear();update()}
Array.from($('edgeTabs').children).forEach((b,j)=>b.onclick=()=>{festive=!j;renderFrames()})
function renderFrames(){
 if(tab!==4)return
 showWidths()
 const index=sel>=0?sel:Math.max(0,photos.findIndex(Boolean)),p=photos[index]||photo(blankTile)
 $('scopeName').textContent=sel<0?'全部 '+slots.length+' 张':'第 '+(sel+1)+' 张'
 $('whole').hidden=sel<0
 $('framePhotos').replaceChildren()
 photos.forEach((q,i)=>{
 const b=document.createElement('button'),tile=canvas(96,96),g=tile.getContext('2d')
 if(hidePhotos||!q){g.fillStyle="white";g.fillRect(0,0,96,96);g.fillStyle="#584638";g.font="36px sans-serif";g.fillText(i+1,29,61)}else if(q){let im=q.im,z=Math.max(96/im.width,96/im.height)*q.z;g.drawImage(im,(96-im.width*z)*q.x,(96-im.height*z)*q.y,im.width*z,im.height*z)}
 b.append(tile);b.setAttribute('aria-label','选中第 '+(i+1)+' 张');b.disabled=removed(i);b.setAttribute('aria-pressed',sel===i);b.onclick=()=>{sel=i;update()};$('framePhotos').append(b)
 })
 $('festiveMix').hidden=!festive; $('frameGrid').replaceChildren()
 const [,,w,h]=slots[index],params=rimSettings[index],margin=params[0]/1000,tail=margin*Math.max(0,params[1]/100-1),z=Math.min(festive?256:270,308/(1+2*margin+tail))/Math.max(w,h),W=Math.round(w*z),H=Math.round(h*z)
 Array.from($('edgeTabs').children).forEach((b,j)=>b.setAttribute('aria-pressed',festive===!j))
 edges.forEach((name,i)=>{
 if((i>=9)!==festive)return
 const b=document.createElement('button'),tile=canvas(340,322),g=tile.getContext('2d')
 g.fillStyle='#dfdbd0';g.fillRect(0,0,340,322)
 const key=[W,H,i,...params].join('_')
 if(!thumbsCache.has(key)){if(thumbsCache.size>80)thumbsCache.clear();thumbsCache.set(key,makeBorder(i,W,H,params))}
 const border=thumbsCache.get(key),im=p.im,r=Math.max(W/im.width,H/im.height)*p.z
 g.translate(170,161-(border.height-H-2*border.inset)/2);g.save();g.beginPath();g.rect(-W/2,-H/2,W,H);g.clip()
 if(hidePhotos||!photos[index]){g.fillStyle="white";g.fillRect(-W/2,-H/2,W,H)}else g.drawImage(im,-W/2+(W-im.width*r)*p.x,-H/2+(H-im.height*r)*p.y,im.width*r,im.height*r);g.restore()
 placeRim(g,border,-border.width/2,-H/2-border.inset,1)
 b.append(tile,name);b.setAttribute('aria-pressed',sel<0?styles.every(v=>v===i):styles[sel]===i)
 b.onclick=()=>applyFrame(i);$('frameGrid').append(b)
 })
}
function applyFrame(n){order.forEach(i=>{if(sel<0||i===sel){styles[i]=n<0?presets[i]:n;if(n<0)rimSettings[i]=[100,100]}});cache.clear();renderFrames();draw()}
$('whole').onclick=()=>{sel=-1;update()}
$('defaultFrames').onclick=()=>applyFrame(-1)
$('toFrames').onclick=()=>panel(4)

document.querySelectorAll('section:not(#fxPanel) input:not(#textCustom):not(#extraColor):not(#rimCustom):not(#rimSize):not(#footSize):not(#density),select').forEach(a=>a.oninput=()=>{queuePaint()})
$('reset').onclick=()=>{if(confirm('恢复样板会清除当前照片和编辑，继续吗？'))location.reload()}
$('shuffle').onclick=()=>{if(loadingFiles)return;let ids=photos.flatMap((p,i)=>p&&p.im!==samples[8]?[i]:[]);while(ids.length){let i=ids.pop(),j=ids[Math.floor(Math.random()*(ids.length+1))]??i;[photos[i],photos[j]]=[photos[j],photos[i]]}update()}
// Keep each picker result isolated. Only explicit append and targeted edits retain photos.
function pickerBusy(){return loadingFiles||sampleBusy||busy||playing}
function upload(i){
 if(pickerBusy())return
 const input=$('files')
 input.dataset.dest=i;input.value=''
 input.click()
}
// A separate, unfiltered native input lets Android offer its document picker.
// Snapshot the destination on this input so cancelling another picker cannot
// turn an append into a replacement.
$('browsePhotos').onclick=e=>{
 if(pickerBusy()){e.preventDefault();return}
 const input=e.currentTarget
 input.dataset.dest=$('appendPhotos').hidden?-1:-2
 input.value=''
}
$('batch').onclick=()=>upload(-1)
$('appendPhotos').onclick=()=>upload(-2)
$('browsePhotos').onchange=$('files').onchange=async e=>{
 const input=e.target,list=Array.from(input.files),dest=Number(input.dataset.dest)
 input.value='';delete input.dataset.dest
 if(!list.length||pickerBusy()||!Number.isInteger(dest))return
 const fresh=dest===-1||demo
 // Keep the native picker in multiple mode for every entry point.
 const empty=i=>!photos[i]&&!removed(i)
 let ids=fresh?order.slice():order.filter(empty)
 if(dest>=0){
  const start=order.indexOf(dest)
  const rest=order.slice(start+1).concat(order.slice(0,start))
  ids=[dest,...rest.filter(i=>fresh||empty(i))]
  // Only the explicit replace action may overwrite other occupied slots.
  if(!fresh&&photos[dest])ids.push(...rest.filter(i=>photos[i]))
 }
 const placed=[]
 loadingFiles=true
 const controls=['batch','appendPhotos','browsePhotos','replace','layoutOpen','preview','shuffle'].map($).filter(Boolean)
 controls.forEach(b=>b.disabled=true)
 try{
  for(const file of list){
   if(placed.length===ids.length)break
   if(input.id==='browsePhotos'&&!(/^image\/(jpeg|png|gif|webp|bmp|avif|heic|heif)$/i.test(file.type)||((!file.type||file.type==='application/octet-stream')&&/\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i.test(file.name))))continue
   const url=URL.createObjectURL(file)
   try{
    const a=await imageReady(url),r=Math.min(1,(narrow.matches?1280:1800)/Math.max(a.width,a.height))
    const im=canvas(Math.max(1,Math.round(a.width*r)),Math.max(1,Math.round(a.height*r)))
    im.getContext('2d').drawImage(a,0,0,im.width,im.height)
    a.src=''
    placed.push(photo(im))
   }catch{continue}
   finally{URL.revokeObjectURL(url)}
   if(narrow.matches)await new Promise(done=>requestAnimationFrame(done))
  }
  if(!placed.length){msg('没有可用的新照片，已保留原图');return}
  if(fresh){
   if(demo)showReal()
   bank=Array(10).fill(null);photos=keys.map(()=>null);original=null
   // Keep intentionally deleted slots hidden, without retaining old photo data.
   for(const key of removedPhotos.keys())removedPhotos.set(key,null)
  }
  placed.forEach((p,j)=>{const i=ids[j];photos[i]=p;removedPhotos.delete(keys[i])})
  syncBank();sel=dest>=0?dest:-1
  if(hidePhotos)$('photoVis').click()
  if(placed.length<list.length)msg('已放入 '+placed.length+' 张，超出位置或无法读取的照片已跳过')
  else if(androidPicker&&list.length===1&&photos.some((p,i)=>!p&&!removed(i)))msg('已添加 1 张，可继续添加或用「从文件补图」')
 }finally{
  loadingFiles=false
  controls.forEach(b=>b.disabled=false)
  update()
 }
}
function pos(e){let b=art.getBoundingClientRect();return [540+((e.clientX-b.left)*1080/b.width-540)/ratio,655+((e.clientY-b.top)*1440/b.height-720)/ratio]}
function local(x,y,r){let a=r*Math.PI/180;return [x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a)]}
const bounds=[]
function stickerBox(s){
 if(s.light!=null){const im=lightImage(s);bounds[s.k]=[im.width/im.dpr/2,im.height/im.dpr/2]}else if(!bounds[s.k]){
 const view=canvas(362,362);view.getContext('2d').drawImage(stickerTile(s),0,0,362,362)
 const d=view.getContext('2d').getImageData(0,0,362,362).data
 let w=0,h=0
 for(let i=3;i<d.length;i+=4)if(d[i]>60){let j=i>>2;w=Math.max(w,Math.abs(j%362-181));h=Math.max(h,Math.abs(Math.floor(j/362)-181))}
 bounds[s.k]=[w,h]
 }
 const u=1080/art.getBoundingClientRect().width/ratio
 const [a,b]=bounds[s.k],w=Math.max(21*u,a*s.s+6*u),h=Math.max(21*u,b*s.s+6*u)
 const buttons=[['delete',w,-h],['turn',w,h],['move',-w,-h],['scale',-w,h]].map(([name,x,y])=>{
 let [dx,dy]=local(x,y,-s.r)
 const keep=(x,l,r)=>Math.min(r-14*u,Math.max(l+14*u,x))
 return [name,keep(s.x+dx,540-540/ratio,540+540/ratio),keep(s.y+dy,655-720/ratio,655+720/ratio)]
 })
 return {u,w,h,buttons}
}
function handles(s,box=stickerBox(s)){
 const {u,w,h,buttons}=box
 c.save();c.translate(s.x,s.y);c.rotate(s.r*Math.PI/180);c.lineWidth=u*3;c.strokeStyle='#ffffffed';c.strokeRect(-w,-h,2*w,2*h);c.lineWidth=u*1.5;c.strokeStyle='#275958';c.strokeRect(-w,-h,2*w,2*h);c.restore()
 for(const [name,x,y] of buttons){
 c.save();c.translate(x,y);c.scale(u,u);c.fillStyle=name==='delete'?'#b43943':'#215857';c.strokeStyle='white';c.lineWidth=1.6;c.lineJoin='round';c.lineCap='round';c.beginPath();c.arc(0,0,12.5,0,7);c.fill();c.stroke()
 const icons={delete:'M-4 -4L4 4M4 -4L-4 4',turn:'M5 -2 A5.5 5.5 0 1 0 5 3M5 -6V-1H0',scale:'M-5 5L5 -5M1 -5H5V-1M-5 1V5H-1',move:'M-7 0H7M0 -7V7M-4 -3L-7 0L-4 3M4 -3L7 0L4 3M-3 -4L0 -7L3 -4M-3 4L0 7L3 4'}
 c.stroke(new Path2D(icons[name]));c.restore()
 }
}
function takeSticker(x,y,i,action,e){
 const s=stickers[i]
 if(tab===1&&typeof s.k==='string'&&/^[bp]\d+$/.test(s.k)){
  if(s.ink)accentInk=s.ink
  const group=s.ink?4:5
  browseID=-1;stickerCategory(group===4?1:5)
 }
 if((tab===1||narrow.matches)&&s.light!=null&&stickerGroup!==3){stickerCategory(3)}pick=i
 if(action==='delete'){removeSticker();return}
 drag={s,action,x:x-s.x,y:y-s.y,angle:Math.atan2(y-s.y,x-s.x),dist:Math.hypot(x-s.x,y-s.y)||1,startR:s.r,startS:s.s,pid:e.pointerId}
 art.setPointerCapture(e.pointerId);art.style.cursor='grabbing'
 const dest=isWord(s)?2:1
 if(tab!==dest&&(narrow.matches||isWord(s)||tab===2)){panel(dest);pick=i}
 if(tab===dest)update();else{$('operationHint').hidden=false;draw()}
}
const removedStickers=[]
function removeSticker(){
 if(pick<0)return
 removedStickers.push([stickers,pick,stickers.splice(pick,1)[0]])
 pick=-1;drag=null;update();$('undoSticker').hidden=false
}
$('undoSticker').onclick=()=>{
 let j=removedStickers.length-1;while(j>=0&&removedStickers[j][0]!==stickers)j--;if(j<0)return
 const [list,i,s]=removedStickers.splice(j,1)[0];list.splice(i,0,s);if(isWord(s)&&tab!==2)panel(2);pick=i;update()
}
function photoAt(x,y){
 for(let n=order.length-1;n>=0;n--){
  const i=order[n];if(removed(i))continue
  const [X,Y,w,h,r]=photoRect(i),[u,v]=local(x-X,y-Y,r)
  if(Math.abs(u)<w/2&&Math.abs(v)<h/2)return i
 }
 return -1
}
function clearPhotoPreview(d){
 d.over?.classList.remove('swapOver')
 d.ghost?.remove()
}
function previewPhoto(d,e){
 if(!d.ghost){
  const a=d.ghost=document.createElement('canvas'),im=d.p.im
  a.width=a.height=144;a.id='swapGhost'
  const z=Math.max(144/im.width,144/im.height)*d.p.z,w=im.width*z,h=im.height*z
  a.getContext('2d').drawImage(im,(144-w)*d.ox,(144-h)*d.oy,w,h)
  document.body.append(a)
 }
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'
}
function swapTarget(d,e,x,y){
 d.over?.classList.remove('swapOver')
 d.over=null
 if(Math.hypot(e.clientX-d.cx,e.clientY-d.cy)<6)return -1
 const button=document.elementFromPoint(e.clientX,e.clientY)?.closest('#grid button,#framePhotos button')
 if(button){
  const i=Array.from(button.parentNode.children).indexOf(button)
  if(i===d.from||!photos[i])return -1
  d.over=button;button.classList.add('swapOver')
  return i
 }
 const b=art.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)return -1
 const i=photoAt(x,y)
 return i!==d.from&&photos[i]?i:-1
}
function restoreCrop(d){d.p.x=d.ox;d.p.y=d.oy}
art.onpointerdown=e=>{
 if(loadingFiles||playing||busy||drag||e.button!==0)return
 let [x,y]=pos(e)
 if(freeMode)return beginFree(e,x,y)
 if(tab===1&&stickerGroup===2&&treeStyle>=0){art.setPointerCapture(e.pointerId);drag={tree:true,pid:e.pointerId,x:x-treeX,y:y-treeY};return}
 if(pick>=0){
 const s=stickers[pick],{buttons,u,w,h}=stickerBox(s)
 const hit=buttons.find(([,a,b])=>Math.hypot(x-a,y-b)<=(narrow.matches?21:16)*u)
 if(hit)return takeSticker(x,y,pick,hit[0],e)
 const [dx,dy]=local(x-s.x,y-s.y,s.r)
 if(Math.abs(dx)<w&&Math.abs(dy)<h)return takeSticker(x,y,pick,'move',e)
 }
 for(let i=stickers.length-1;i>=0;i--){if(!showStickers&&stickers[i].light==null)continue;
 let s=stickers[i],[dx,dy]=local(x-s.x,y-s.y,s.r)
 if(s.light!=null){
 const im=lightImage(s),u=dx/s.s*im.dpr+im.width/2,v=dy/s.s*im.dpr+im.height/2
 if(u>=-18&&u<=im.width+18&&v>=-18&&v<=im.height+18&&im.getContext('2d').getImageData(u-18,v-18,36,36).data.some((v,j)=>j%4===3&&v>55))return takeSticker(x,y,i,'move',e)
 continue
 }
 if(Math.max(Math.abs(dx),Math.abs(dy))>183*s.s)continue
 if(hitSticker(stickerTile(s),dx/s.s+178,dy/s.s+178))return takeSticker(x,y,i,'move',e)
 }
 if(pick!==-1){pick=-1;if(photoAt(x,y)<0){update();return}draw()}
 const hit=rects.findIndex(([l,t,r,b],i)=>x>=l&&x<=r&&y>=t&&y<=b&&(tab===2||$(fields[i]).value.trim()))
 if(hit>=0){e.preventDefault();panel(2);$('design').scrollTop=0;selectText(hit,true);return}
 art.setPointerCapture(e.pointerId)
 const i=photoAt(x,y)
 if(i<0)return
 const p=photos[i]
 if(!p){drag={empty:i,pid:e.pointerId,x:e.clientX,y:e.clientY};return}if(hidePhotos)return choose(i)
 drag={p,from:i,target:-1,x,y,cx:e.clientX,cy:e.clientY,ox:p.x,oy:p.y,pid:e.pointerId}
 art.style.cursor='grabbing'
}
const clamp=v=>Math.min(1,Math.max(0,v))
art.onpointermove=e=>{
 if(!drag||drag.pid!==e.pointerId||drag.empty!=null)return
 let [x,y]=pos(e),{s,p}=drag
 if(drag.free)return adjustFree(drag,x,y)
 if(drag.tree){treeX=Math.max(0,Math.min(1080,x-drag.x));treeY=Math.max(0,Math.min(1440,y-drag.y));queuePaint();return}
 if(s){
 if(drag.action==='turn')s.r=((drag.startR+180/Math.PI*(Math.atan2(y-s.y,x-s.x)-drag.angle)+900)%360)-180
 else if(drag.action==='scale')s.s=Math.max(s.ink ? .04 : .14,Math.min(2.5,drag.startS*Math.hypot(x-s.x,y-s.y)/drag.dist))
 else{s.x=540+(clamp(.5+(x-drag.x-540)*ratio/1080)-.5)*1080/ratio;s.y=655+(clamp(.5+(y-drag.y-655)*ratio/1440)-.5)*1440/ratio}
 if((tab===1||tab===2)&&$('size')){$('size').value=s.s;$('rotate').value=s.r;if($('lampSpan'))$('lampSpan').textContent=Math.round(s.span*s.s*ratio/10.8)+'%'}
  }else{
 drag.target=swapTarget(drag,e,x,y)
 if(drag.target>=0||drag.thumb||photoAt(x,y)!==drag.from){
  if(Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)>=6)previewPhoto(drag,e)
  restoreCrop(drag);queuePaint();return
 }
 clearPhotoPreview(drag);drag.ghost=null
 let [,,w,h,r]=photoRect(drag.from),[u,v]=local(x-drag.x,y-drag.y,r);let z=Math.max(w/p.im.width,h/p.im.height)*p.z;p.x=clamp(drag.ox-u/Math.max(1,p.im.width*z-w));p.y=clamp(drag.oy-v/Math.max(1,p.im.height*z-h))}
 queuePaint()
}
art.onpointercancel=art.onlostpointercapture=art.onpointerup=e=>{
 const d=drag
 if(d?.pid!==e.pointerId)return
 drag=null;art.style.cursor=''
 if(d.empty!=null){if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<14)choose(d.empty);return}
 if(d.free){
  if(e.type!=='pointerup'){
   if(d.prior)edits().set(d.i,d.prior);else edits().delete(d.i)
   freeStatus();draw()
  }
  return
 }
 if(!d.p){if(d.s&&narrow.matches&&pick>=0)$('stickerEdit').scrollIntoView({block:'nearest'});return}
 clearPhotoPreview(d)
 if(e.type!=='pointerup'||photos[d.from]!==d.p||hidePhotos||busy||playing){
  restoreCrop(d);draw();return
 }
 const to=swapTarget(d,e,...pos(e))
 clearPhotoPreview(d)
 if(to<0){
  if(d.thumb){draw();return}
  return choose(d.from)
 }
 restoreCrop(d)
 const from=d.from
 ;[photos[from],photos[to]]=[photos[to],photos[from]]
 syncBank()
 choose(to)
}
for(const list of [$('grid'),$('framePhotos')]){
 list.ondragstart=e=>e.preventDefault()
 list.onpointerdown=e=>{
  const button=e.target.closest('button')
  if(!button||loadingFiles||playing||busy||drag||hidePhotos||e.button!==0)return
  const from=Array.from(list.children).indexOf(button),p=photos[from]
  if(!p)return
  button.setPointerCapture(e.pointerId)
  drag={p,from,thumb:true,target:-1,cx:e.clientX,cy:e.clientY,ox:p.x,oy:p.y,pid:e.pointerId}
 }
 list.onpointermove=art.onpointermove
 list.onpointercancel=list.onlostpointercapture=list.onpointerup=art.onpointerup
}
window.addEventListener('keydown',e=>{if(pick<0||busy||playing||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key==='Escape'){pick=-1;update()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();removeSticker()}})
window.addEventListener('resize',()=>{if((freeMode||pick>=0)&&!busy&&!playing)draw()})
window.addEventListener('keydown',e=>{
 if(!freeMode||playing||busy||drag||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
 if(e.key==='Escape'){setFree(false);draw()}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();removeFree()}
})
let original
function fill(){original=photos;photos=photos.slice()}
function stop(){playing=false;photos=original;document.body.classList.remove('play');$('preview').textContent='▷ 预览';draw()}
$('preview').onclick=()=>{if(loadingFiles)return;if(playing)return stop();fill();playing=true;document.body.classList.add('play');$('preview').textContent='退出预览';let last=-100,start=performance.now();function loop(){if(!playing)return;const sec=(performance.now()-start)/1000;if(!narrow.matches||sec-last>=.03){last=sec;draw(sec%8,sec)}requestAnimationFrame(loop)}loop()}
// Keep the original file available for another genuine user tap.
function retireFile(url){
 if(url)setTimeout(()=>URL.revokeObjectURL(url),120000)
}
function supportsFileShare(file){
 try{return typeof navigator.share==='function'&&(typeof navigator.canShare!=='function'||navigator.canShare({files:[file]}))}catch{return false}
}
const albumMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const androidSave=androidPicker
const appleSave=albumMobile&&!androidSave
let stillGeneration=0
const preparedImages=new Map()
function clearPrepared(){
 stillGeneration++
 for(const item of preparedImages.values()){
  if(item.anchor)item.anchor.remove()
  if(item.url)URL.revokeObjectURL(item.url)
  item.button.hidden=false
  item.button.disabled=false
  item.button.textContent=item.title
 }
 preparedImages.clear()
}
function renderPNG(transparent){
 const surface=canvas(1080,1440),prior=cutout
 try{
  cutout=transparent
  renderOutput(surface,'still')
  return snapshot(surface)
 }finally{cutout=prior;surface.width=0}
}
// Encode before the tap. A delayed share or download can lose browser user activation.
async function prepareImages(){
 if(!albumMobile)return
 const generation=stillGeneration
 const hint=$('albumHint')
 hint.hidden=false
 hint.textContent=appleSave?'点保存后，在系统面板选择「存储图像」。也可长按生成的原图。':'可长按上方原图保存，或直接下载。相册未显示时，请查看「下载」。'
 for(const id of ['png','overlay']){
  const button=$(id)
  preparedImages.set(id,{button,title:button.textContent})
  button.disabled=true
  button.textContent=id==='png'?'正在准备高清图片…':'正在准备透明图…'
 }
 for(const [id,item] of preparedImages){
  const transparent=id==='overlay',button=item.button
  try{
   const blob=await renderPNG(transparent)
   if(generation!==stillGeneration)return
   if(!blob.size)throw Error('empty')
   const file=pngFile(blob,transparent?'镂空.png':'png')
   item.file=file
   if(!transparent&&popup.open&&!$('stillOptions').hidden){
    const preview=$('stillResult')
    preview.onload=()=>{
     if(generation!==stillGeneration||!popup.open||$('stillOptions').hidden)return
     demoButton.hidden=true;preview.hidden=false
    }
    preview.src=URL.createObjectURL(file)
   }
   if(androidSave){
    // Real download anchors also work when scripted downloads are blocked.
    const a=document.createElement('a')
    item.anchor=a;item.url=URL.createObjectURL(file)
    a.href=item.url;a.download=file.name;a.className='fileLink'+(transparent?' altDownload':'')
    a.textContent=transparent?'下载透明边框与贴纸 · PNG':'下载高清图片 · PNG'
    a.onclick=()=>showImage(file,true)
    button.hidden=true;button.after(a)
   }else{
    button.textContent=supportsFileShare(file)?item.title:(transparent?'查看透明图并长按保存':'查看高清原图并长按保存')
    if(!supportsFileShare(file))hint.textContent='此浏览器无法调起系统面板，请打开原图后长按保存。'
   }
  }catch{
   if(generation!==stillGeneration)return
   button.textContent='重新准备'+(transparent?'透明图':'高清图片')
  }finally{if(generation===stillGeneration)button.disabled=false}
 }
}
function bindFile(file,url,link,share,status){
 link.href=url;link.download=file.name
 share.hidden=!supportsFileShare(file)
 const video=file.type.startsWith('video/'),png=file.type==='image/png'
 const prefer=appleSave&&!share.hidden&&/^(image|video)\//.test(file.type)
 link.classList.toggle('altDownload',prefer)
 share.classList.toggle('albumAction',prefer)
 if(prefer){
  link.before(share)
  share.textContent=video?'保存视频 · 打开系统面板':png?'存储图像 · 打开系统面板':'保存动图 · 打开系统面板'
  link.textContent='下载原文件 · '+file.name.split('.').pop().toUpperCase()
 }else{
  if(albumMobile)link.textContent='下载原文件 · '+file.name.split('.').pop().toUpperCase()
  else if(png)link.textContent='重新下载 PNG'
  share.textContent=androidSave?'分享原文件':'分享或存入相册'
  link.after(share)
 }
 const help=video?'在系统面板选择「存储视频」。':'在系统面板选择「存储图像」，或长按上方原图保存。'
 const downloads=video?'Movies':'Pictures'
 const androidHelp='请在「下载」中查看。相册未显示时，将文件移到 '+downloads+' 文件夹。'
 status.textContent=prefer?help:androidSave?androidHelp:appleSave?(video?'请下载后从「文件」中分享并选择「存储视频」。':'请长按上方原图，选择「存储到照片」。'):''
 link.onclick=()=>{
  status.textContent=androidSave?androidHelp:appleSave?'下载位置为「文件」。要放入相册，请从文件的分享菜单选择存储。':'已请求下载，请查看浏览器下载列表。未找到可再次下载。'+(png?'也可长按原图保存。':'')
 }
 let sharing=false
 share.onclick=async()=>{
  if(sharing||link.href!==url)return
  sharing=true
  try{
   status.textContent=prefer?help:'正在打开系统面板…'
   await navigator.share({files:[file]})
   if(link.href===url)status.textContent='请到相册或所选应用中确认。原文件仍可下载。'
  }catch(e){
   if(link.href===url)status.textContent=(e.name==='AbortError'?'已取消，原文件仍在。':'未能打开系统面板。')+(appleSave&&!video?'可重试或长按上方原图保存。':'可重试或下载原文件。')
  }finally{sharing=false}
 }
 return prefer
}
function clearFile(link,share){
 link.removeAttribute('href');link.onclick=null;share.onclick=null
}
function releaseStill(){
 clearPrepared()
 const img=$('stillResult');img.onload=null
 retireFile(img.getAttribute('src'));img.removeAttribute('src');img.hidden=true
 $('imageReadyPanel').hidden=true;clearFile($('retryImage'),$('shareImage'))
 $('saveChoices').hidden=false;$('backStill').hidden=false
}
function pngFile(blob,ext,customName){
 if(!blob?.size)throw Error('empty PNG')
 const name=customName||((hidePhotos?'空白模板-':'雪地来信-')+layoutName(current).split(' ')[0]+'-'+(plain?'纯白底':holidayNames[theme]+'-'+tone(theme)[0])+'.'+ext)
 return new File([blob],name,{type:'image/png'})
}
function download(blob,ext,customName){showImage(pngFile(blob,ext,customName))}
function showImage(file,requested=false){
 const link=$('retryImage'),url=URL.createObjectURL(file)
 const sendToAlbum=bindFile(file,url,link,$('shareImage'),$('imageStatus'))
 const preview=$('stillResult')
 preview.onload=null;retireFile(preview.getAttribute('src'))
 $('stillResult').src=url;$('stillResult').hidden=false
 demoButton.hidden=true;$('stillOptions').hidden=true;$('imageReadyPanel').hidden=false
 $('info').textContent='PNG · '+(file.size/1048576).toFixed(2)+' MB · 原图已生成'
 popup.scrollTop=0
 if(requested){link.onclick();return}
 if(sendToAlbum){$('shareImage').onclick();return}
 if(appleSave)return
 try{link.click()}catch{$('imageStatus').textContent='自动下载未启动，请点下方按钮或长按原图。'}
}
async function saveArtwork(surface,name){
 if(busy||popup.open)return
 busy=true
 try{
  const blob=await snapshot(surface)
  if(!blob.size)throw Error('empty')
  popup.showModal();$('saveChoices').hidden=true;$('backStill').hidden=true
  $('motionOptions').hidden=true
  download(blob,'png',name)
 }catch{if(popup.open)popup.close();msg('图片生成失败，请重新导出')}
 finally{busy=false}
}
$('backStill').onclick=()=>selectOutput('still')

let videoExport=false,cancelMovie=false,movieURL='',movieFile
const popup=$('box')
// Assemble browser-encoded frames without loading an encoder at startup.
const bytes=(...v)=>Uint8Array.from(v),ascii=s=>new TextEncoder().encode(s)
function numberBytes(n,length=4,little=false){
 const a=new Uint8Array(length)
 for(let j=0;j<length;j++)a[little?j:length-j-1]=n>>>(j*8)
 return a
}
const le=(n,len)=>numberBytes(n,len,true)
function riffPart(id,...parts){
 const body=new Blob(parts)
 return new Blob([ascii(id),le(body.size),body,new Uint8Array(body.size%2)])
}
function stillWebPFrame(data){
 const view=new DataView(data.buffer)
 for(let i=12;i+8<=data.length;){
  const size=view.getUint32(i+4,true),tag=String.fromCharCode(...data.subarray(i,i+4))
  if(tag==='VP8 '||tag==='VP8L')return riffPart(tag,data.slice(i+8,i+8+size))
  i+=8+size+size%2
 }
 throw Error('WebP 编码失败')
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{
 for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0)
 return i
})
function pngPart(id,...parts){
 const tag=ascii(id)
 let crc=0xffffffff,len=0
 for(const arr of [tag,...parts]){
  len+=arr.length
  for(let i=0;i<arr.length;i++)crc=crcTable[(crc^arr[i])&255]^(crc>>>8)
 }
 return new Blob([numberBytes(len-4),tag,...parts,numberBytes(crc^0xffffffff)])
}
function pngData(data){
 const view=new DataView(data.buffer),parts=[]
 for(let i=8;i+12<=data.length;){
  const size=view.getUint32(i),tag=String.fromCharCode(...data.subarray(i+4,i+8))
  if(tag==='IDAT')parts.push(data.slice(i+8,i+8+size))
  i+=12+size
 }
 if(!parts.length)throw Error('PNG 编码失败')
 return parts
}
function snapshot(surface,type='image/png',quality=.84){
 return new Promise((ok,fail)=>surface.toBlob(blob=>blob?ok(blob):fail(Error('图片编码失败')),type,quality))
}
// gifenc 1.0.3 (MIT), bundled for offline export.
/*
The MIT License (MIT)
Copyright (c) 2017 Matt DesLauriers

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE
OR OTHER DEALINGS IN THE SOFTWARE.

*/
function gifTools(){
var X={signature:"GIF",version:"89a",trailer:59,extensionIntroducer:33,applicationExtensionLabel:255,graphicControlExtensionLabel:249,imageSeparator:44,signatureSize:3,versionSize:3,globalColorTableFlagMask:128,colorResolutionMask:112,sortFlagMask:8,globalColorTableSizeMask:7,applicationIdentifierSize:8,applicationAuthCodeSize:3,disposalMethodMask:28,userInputFlagMask:2,transparentColorFlagMask:1,localColorTableFlagMask:128,interlaceFlagMask:64,idSortFlagMask:32,localColorTableSizeMask:7};function F(t=256){let e=0,s=new Uint8Array(t);return{get buffer(){return s.buffer},reset(){e=0},bytesView(){return s.subarray(0,e)},bytes(){return s.slice(0,e)},writeByte(r){n(e+1),s[e]=r,e++},writeBytes(r,o=0,i=r.length){n(e+i);for(let c=0;c<i;c++)s[e++]=r[c+o]},writeBytesView(r,o=0,i=r.byteLength){n(e+i),s.set(r.subarray(o,o+i),e),e+=i}};function n(r){var o=s.length;if(o>=r)return;var i=1024*1024;r=Math.max(r,o*(o<i?2:1.125)>>>0),o!=0&&(r=Math.max(r,256));let c=s;s=new Uint8Array(r),e>0&&s.set(c.subarray(0,e),0)}}var O=12,J=5003,lt=[0,1,3,7,15,31,63,127,255,511,1023,2047,4095,8191,16383,32767,65535];function at(t,e,s,n,r=F(512),o=new Uint8Array(256),i=new Int32Array(J),c=new Int32Array(J)){let x=i.length,a=Math.max(2,n);o.fill(0),c.fill(0),i.fill(-1);let l=0,f=0,g=a+1,h=g,b=!1,w=h,_=(1<<w)-1,u=1<<g-1,k=u+1,B=u+2,p=0,A=s[0],z=0;for(let y=x;y<65536;y*=2)++z;z=8-z,r.writeByte(a),I(u);let d=s.length;for(let y=1;y<d;y++){t:{let m=s[y],v=(m<<O)+A,M=m<<z^A;if(i[M]===v){A=c[M];break t}let V=M===0?1:x-M;for(;i[M]>=0;)if(M-=V,M<0&&(M+=x),i[M]===v){A=c[M];break t}I(A),A=m,B<1<<O?(c[M]=B++,i[M]=v):(i.fill(-1),B=u+2,b=!0,I(u))}}return I(A),I(k),r.writeByte(0),r.bytesView();function I(y){for(l&=lt[f],f>0?l|=y<<f:l=y,f+=w;f>=8;)o[p++]=l&255,p>=254&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0),l>>=8,f-=8;if((B>_||b)&&(b?(w=h,_=(1<<w)-1,b=!1):(++w,_=w===O?1<<w:(1<<w)-1)),y==k){for(;f>0;)o[p++]=l&255,p>=254&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0),l>>=8,f-=8;p>0&&(r.writeByte(p),r.writeBytesView(o,0,p),p=0)}}}var $=at;function D(t,e,s){return t<<8&63488|e<<2&992|s>>3}function G(t,e,s,n){return t>>4|e&240|(s&240)<<4|(n&240)<<8}function j(t,e,s){return t>>4<<8|e&240|s>>4}function R(t,e,s){return t<e?e:t>s?s:t}function T(t){return t*t}function tt(t,e,s){var n=0,r=1e100;let o=t[e],i=o.cnt,c=o.ac,x=o.rc,a=o.gc,l=o.bc;for(var f=o.fw;f!=0;f=t[f].fw){let h=t[f],b=h.cnt,w=i*b/(i+b);if(!(w>=r)){var g=0;s&&(g+=w*T(h.ac-c),g>=r)||(g+=w*T(h.rc-x),!(g>=r)&&(g+=w*T(h.gc-a),!(g>=r)&&(g+=w*T(h.bc-l),!(g>=r)&&(r=g,n=f))))}}o.err=r,o.nn=n}function Q(){return{ac:0,rc:0,gc:0,bc:0,cnt:0,nn:0,fw:0,bk:0,tm:0,mtm:0,err:0}}function ut(t,e){let s=e==="rgb444"?4096:65536,n=new Array(s),r=t.length;if(e==="rgba4444")for(let o=0;o<r;++o){let i=t[o],c=i>>24&255,x=i>>16&255,a=i>>8&255,l=i&255,f=G(l,a,x,c),g=f in n?n[f]:n[f]=Q();g.rc+=l,g.gc+=a,g.bc+=x,g.ac+=c,g.cnt++}else if(e==="rgb444")for(let o=0;o<r;++o){let i=t[o],c=i>>16&255,x=i>>8&255,a=i&255,l=j(a,x,c),f=l in n?n[l]:n[l]=Q();f.rc+=a,f.gc+=x,f.bc+=c,f.cnt++}else for(let o=0;o<r;++o){let i=t[o],c=i>>16&255,x=i>>8&255,a=i&255,l=D(a,x,c),f=l in n?n[l]:n[l]=Q();f.rc+=a,f.gc+=x,f.bc+=c,f.cnt++}return n}function H(t,e,s={}){let{format:n="rgb565",clearAlpha:r=!0,clearAlphaColor:o=0,clearAlphaThreshold:i=0,oneBitAlpha:c=!1}=s;if(!t||!t.buffer)throw new Error("quantize() expected RGBA Uint8Array data");if(!(t instanceof Uint8Array)&&!(t instanceof Uint8ClampedArray))throw new Error("quantize() expected RGBA Uint8Array data");let x=new Uint32Array(t.buffer),a=s.useSqrt!==!1,l=n==="rgba4444",f=ut(x,n),g=f.length,h=g-1,b=new Uint32Array(g+1);for(var w=0,u=0;u<g;++u){let C=f[u];if(C!=null){var _=1/C.cnt;l&&(C.ac*=_),C.rc*=_,C.gc*=_,C.bc*=_,f[w++]=C}}T(e)/w<.022&&(a=!1);for(var u=0;u<w-1;++u)f[u].fw=u+1,f[u+1].bk=u,a&&(f[u].cnt=Math.sqrt(f[u].cnt));a&&(f[u].cnt=Math.sqrt(f[u].cnt));var k,B,p;for(u=0;u<w;++u){tt(f,u,!1);var A=f[u].err;for(B=++b[0];B>1&&(p=B>>1,!(f[k=b[p]].err<=A));B=p)b[B]=k;b[B]=u}var z=w-e;for(u=0;u<z;){for(var d;;){var I=b[1];if(d=f[I],d.tm>=d.mtm&&f[d.nn].mtm<=d.tm)break;d.mtm==h?I=b[1]=b[b[0]--]:(tt(f,I,!1),d.tm=u);var A=f[I].err;for(B=1;(p=B+B)<=b[0]&&(p<b[0]&&f[b[p]].err>f[b[p+1]].err&&p++,!(A<=f[k=b[p]].err));B=p)b[B]=k;b[B]=I}var y=f[d.nn],m=d.cnt,v=y.cnt,_=1/(m+v);l&&(d.ac=_*(m*d.ac+v*y.ac)),d.rc=_*(m*d.rc+v*y.rc),d.gc=_*(m*d.gc+v*y.gc),d.bc=_*(m*d.bc+v*y.bc),d.cnt+=y.cnt,d.mtm=++u,f[y.bk].fw=y.fw,f[y.fw].bk=y.bk,y.mtm=h}let M=[];var V=0;for(u=0;;++V){let L=R(Math.round(f[u].rc),0,255),C=R(Math.round(f[u].gc),0,255),Y=R(Math.round(f[u].bc),0,255),E=255;if(l){if(E=R(Math.round(f[u].ac),0,255),c){let st=typeof c=="number"?c:127;E=E<=st?0:255}r&&E<=i&&(L=C=Y=o,E=0)}let K=l?[L,C,Y,E]:[L,C,Y];if(xt(M,K)||M.push(K),(u=f[u].fw)==0)break}return M}function xt(t,e){for(let s=0;s<t.length;s++){let n=t[s],r=n[0]===e[0]&&n[1]===e[1]&&n[2]===e[2],o=n.length>=4&&e.length>=4?n[3]===e[3]:!0;if(r&&o)return!0}return!1}function U(t,e){var s=0,n;for(n=0;n<t.length;n++){let r=t[n]-e[n];s+=r*r}return s}function P(t,e){return e>1?Math.round(t/e)*e:t}function et(t,{roundRGB:e=5,roundAlpha:s=10,oneBitAlpha:n=null}={}){let r=new Uint32Array(t.buffer);for(let o=0;o<r.length;o++){let i=r[o],c=i>>24&255,x=i>>16&255,a=i>>8&255,l=i&255;if(c=P(c,s),n){let f=typeof n=="number"?n:127;c=c<=f?0:255}l=P(l,e),a=P(a,e),x=P(x,e),r[o]=c<<24|x<<16|a<<8|l<<0}}function nt(t,e,s="rgb565"){if(!t||!t.buffer)throw new Error("quantize() expected RGBA Uint8Array data");if(!(t instanceof Uint8Array)&&!(t instanceof Uint8ClampedArray))throw new Error("quantize() expected RGBA Uint8Array data");if(e.length>256)throw new Error("applyPalette() only works with 256 colors or less");let n=new Uint32Array(t.buffer),r=n.length,o=s==="rgb444"?4096:65536,i=new Uint8Array(r),c=new Array(o),x=s==="rgba4444";if(s==="rgba4444")for(let a=0;a<r;a++){let l=n[a],f=l>>24&255,g=l>>16&255,h=l>>8&255,b=l&255,w=G(b,h,g,f),_=w in c?c[w]:c[w]=gt(b,h,g,f,e);i[a]=_}else{let a=s==="rgb444"?j:D;for(let l=0;l<r;l++){let f=n[l],g=f>>16&255,h=f>>8&255,b=f&255,w=a(b,h,g),_=w in c?c[w]:c[w]=bt(b,h,g,e);i[l]=_}}return i}function gt(t,e,s,n,r){let o=0,i=1e100;for(let c=0;c<r.length;c++){let x=r[c],a=x[3],l=q(a-n);if(l>i)continue;let f=x[0];if(l+=q(f-t),l>i)continue;let g=x[1];if(l+=q(g-e),l>i)continue;let h=x[2];l+=q(h-s),!(l>i)&&(i=l,o=c)}return o}function bt(t,e,s,n){let r=0,o=1e100;for(let i=0;i<n.length;i++){let c=n[i],x=c[0],a=q(x-t);if(a>o)continue;let l=c[1];if(a+=q(l-e),a>o)continue;let f=c[2];a+=q(f-s),!(a>o)&&(o=a,r=i)}return r}function rt(t,e,s=5){if(!t.length||!e.length)return;let n=t.map(i=>i.slice(0,3)),r=s*s,o=t[0].length;for(let i=0;i<e.length;i++){let c=e[i];c.length<o?c=[c[0],c[1],c[2],255]:c.length>o?c=c.slice(0,3):c=c.slice();let x=N(n,c.slice(0,3),U),a=x[0],l=x[1];l>0&&l<=r&&(t[a]=c)}}function q(t){return t*t}function W(t,e,s=U){let n=Infinity,r=-1;for(let o=0;o<t.length;o++){let i=t[o],c=s(e,i);c<n&&(n=c,r=o)}return r}function N(t,e,s=U){let n=Infinity,r=-1;for(let o=0;o<t.length;o++){let i=t[o],c=s(e,i);c<n&&(n=c,r=o)}return[r,n]}function ot(t,e,s=U){return t[W(t,e,s)]}function ct(t={}){let{initialCapacity:e=4096,auto:s=!0}=t,n=F(e),r=5003,o=new Uint8Array(256),i=new Int32Array(r),c=new Int32Array(r),x=!1;return{reset(){n.reset(),x=!1},finish(){n.writeByte(X.trailer)},bytes(){return n.bytes()},bytesView(){return n.bytesView()},get buffer(){return n.buffer},get stream(){return n},writeHeader:a,writeFrame(l,f,g,h={}){let{transparent:b=!1,transparentIndex:w=0,delay:_=0,palette:u=null,repeat:k=0,colorDepth:B=8,dispose:p=-1}=h,A=!1;if(s?x||(A=!0,a(),x=!0):A=Boolean(h.first),f=Math.max(0,Math.floor(f)),g=Math.max(0,Math.floor(g)),A){if(!u)throw new Error("First frame must include a { palette } option");pt(n,f,g,u,B),it(n,u),k>=0&&dt(n,k)}let z=Math.round(_/10);wt(n,p,z,b,w);let d=Boolean(u)&&!A;ht(n,f,g,d?u:null),d&&it(n,u),yt(n,l,f,g,B,o,i,c)}};function a(){ft(n,"GIF89a")}}function wt(t,e,s,n,r){t.writeByte(33),t.writeByte(249),t.writeByte(4),r<0&&(r=0,n=!1);var o,i;n?(o=1,i=2):(o=0,i=0),e>=0&&(i=e&7),i<<=2;let c=0;t.writeByte(0|i|c|o),S(t,s),t.writeByte(r||0),t.writeByte(0)}function pt(t,e,s,n,r=8){let o=1,i=0,c=Z(n.length)-1,x=o<<7|r-1<<4|i<<3|c,a=0,l=0;S(t,e),S(t,s),t.writeBytes([x,a,l])}function dt(t,e){t.writeByte(33),t.writeByte(255),t.writeByte(11),ft(t,"NETSCAPE2.0"),t.writeByte(3),t.writeByte(1),S(t,e),t.writeByte(0)}function it(t,e){let s=1<<Z(e.length);for(let n=0;n<s;n++){let r=[0,0,0];n<e.length&&(r=e[n]),t.writeByte(r[0]),t.writeByte(r[1]),t.writeByte(r[2])}}function ht(t,e,s,n){if(t.writeByte(44),S(t,0),S(t,0),S(t,e),S(t,s),n){let r=0,o=0,i=Z(n.length)-1;t.writeByte(128|r|o|0|i)}else t.writeByte(0)}function yt(t,e,s,n,r=8,o,i,c){$(s,n,e,r,t,o,i,c)}function S(t,e){t.writeByte(e&255),t.writeByte(e>>8&255)}function ft(t,e){for(var s=0;s<e.length;s++)t.writeByte(e.charCodeAt(s))}function Z(t){return Math.max(Math.ceil(Math.log2(t)),1)}var Bt=ct;
return {GIFEncoder:ct,quantize:H,applyPalette:nt}
}
const gifSpec={gif:true,w:1080,h:1440,fps:15,name:'GIF',ext:'gif',mime:'image/gif'}
// A conservative size budget for sharing, independent of platform limits.
const shareBudget=4900000
const shareSizes=[[1080,12],[1080,10],[960,10],[864,10],[768,10],[720,10],[672,10],[576,9],[480,8],[420,8],[360,6]].map(([w,fps])=>({...gifSpec,w,h:w*4/3,fps}))
const shareGifSpec=shareSizes[0]
const mediumGifSpec=shareSizes.find(spec=>spec.w===720)
// Use the same RGB lookup for every frame so moving photos don't change the
// palette mapping of stationary pixels. Index 255 is reserved for transparency.
function gifPixels(data,palette,lookup,indexed,previous,first,compact){
 for(let n=0,j=0;n<indexed.length;n++,j+=4){
  const r=data[j],g=data[j+1],b=data[j+2]
  const key=((r>>2)<<12)|((g>>2)<<6)|(b>>2)
  let index=lookup[key]
  if(index===255){
   let best=Infinity
   for(let k=0;k<palette.length;k++){
    const p=palette[k],dr=r-p[0],dg=g-p[1],db=b-p[2]
    const d=dr*dr+dg*dg+db*db
    if(d<best){best=d;index=k;if(!d)break}
   }
   lookup[key]=index
  }
  // Compare against the last displayed pixel. Small changes accumulate until
  // updating the pixel improves the match, without softening the first frame.
  if(compact&&!first&&previous[n]!==index){
   const a=palette[previous[n]],next=palette[index]
   const oldError=(r-a[0])**2+(g-a[1])**2+(b-a[2])**2
   const newError=(r-next[0])**2+(g-next[1])**2+(b-next[2])**2
   if(oldError-newError<3*14*14){indexed[n]=255;continue}
  }
  indexed[n]=!first&&previous[n]===index?255:index
  previous[n]=index
 }
}
async function encodeShare(){
 for(let i=shareSizes.indexOf(imageFormat());i<shareSizes.length;){
  checkCancel()
  const spec=shareSizes[i]
  const blob=await encodeGIF(spec,spec!==imageFormat()?'正在调整文件大小':'正在生成')
  checkCancel()
  if(blob.size<=shareBudget)return {blob,spec}
  // Estimate a smaller pixel budget, then check the actual encoded bytes again.
  const budget=spec.w*spec.h*spec.fps*shareBudget/blob.size*.94
  i++
  while(i<shareSizes.length-1){
   const next=shareSizes[i]
   if(next.w*next.h*next.fps<=budget)break
   i++
  }
 }
 throw Error('分享文件过大')
}
async function encodeGIF(spec=imageFormat(),label){
 const {w,h,fps}=spec,total=liveSeconds*fps
 const surface=canvas(w,h),g=surface.getContext('2d',{willReadFrequently:true})
 const {GIFEncoder,quantize}=gifTools(),encoder=GIFEncoder()
 const lookup=new Uint8Array(1<<18).fill(255),indexed=new Uint8Array(w*h),previous=new Uint8Array(w*h)
 let palette
 try{
  for(let i=0;i<total;i++){
   checkCancel()
   renderOutput(surface,'live',i/fps)
   const data=g.getImageData(0,0,w,h).data
   if(!palette)palette=quantize(data,255,{format:'rgb565'})
   gifPixels(data,palette,lookup,indexed,previous,i===0,shareSizes.includes(spec))
   const delay=10*(Math.round((i+1)*100/fps)-Math.round(i*100/fps))
   encoder.writeFrame(indexed,w,h,{delay,repeat:0,dispose:1,transparent:i>0,transparentIndex:255,
    palette:i?null:palette.concat(Array.from({length:256-palette.length},()=>[0,0,0]))})
   movieProgress((i+1)/total,label)
   await sleepMovie(1)
  }
  encoder.finish()
  return new Blob([encoder.bytesView()],{type:gifSpec.mime})
 }finally{surface.width=0}
}
const liveSeconds=3
let gifHighQuality=false
// Android Motion Photo and Apple Live Photo resources. All processing stays local.
const deviceSpecs={
 apple:{name:'iPhone 实况配对包',w:1080,h:1440,fps:24,device:'apple'},
 android:{name:'安卓动态照片',w:1080,h:1440,fps:24,device:'android'}
}
function photoWithMarker(jpeg,marker,tail=[]){
 // Canvas may supply its own EXIF. Keep JFIF first and remove duplicate APP1 segments.
 let i=2
 const head=[jpeg.slice(0,2)]
 while(jpeg[i]===255 && jpeg[i+1]>=224 && jpeg[i+1]<=239){
  const end=i+2+(jpeg[i+2]<<8)+jpeg[i+3]
  if(end<=i+2||end>jpeg.length)throw Error('JPEG')
  if(jpeg[i+1]!==225)head.push(jpeg.slice(i,end))
  i=end
 }
 return new Blob([...head,bytes(255,225),numberBytes(marker.length+2,2),marker,jpeg.slice(i),...tail],{type:'image/jpeg'})
}
function androidMotion(jpeg,video){
 const xml='<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'+
 '<rdf:Description rdf:about="" xmlns:Camera="http://ns.google.com/photos/1.0/camera/" xmlns:Container="http://ns.google.com/photos/1.0/container/" xmlns:Item="http://ns.google.com/photos/1.0/container/item/" Camera:MotionPhoto="1" Camera:MotionPhotoVersion="1" Camera:MotionPhotoPresentationTimestampUs="1500000" Camera:MicroVideo="1" Camera:MicroVideoVersion="1" Camera:MicroVideoOffset="'+video.size+'" Camera:MicroVideoPresentationTimestampUs="1500000">'+
 '<Container:Directory><rdf:Seq><rdf:li rdf:parseType="Resource"><Container:Item Item:Mime="image/jpeg" Item:Semantic="Primary" Item:Padding="0"/></rdf:li>'+
 '<rdf:li rdf:parseType="Resource"><Container:Item Item:Mime="video/mp4" Item:Semantic="MotionPhoto" Item:Length="'+video.size+'"/></rdf:li></rdf:Seq></Container:Directory></rdf:Description></rdf:RDF></x:xmpmeta>'
 return photoWithMarker(jpeg,ascii('http://ns.adobe.com/xap/1.0/\0'+xml),[video])
}
function zipPair(files){
 const entries=[],directory=[]
 let offset=0
 for(const [name,data] of files){
  let crc=0xffffffff
  for(let i=0;i<data.length;i++)crc=crcTable[(crc^data[i])&255]^(crc>>>8)
  const filename=ascii(name)
  const header=[le(20,2),le(0,4),le(0,2),le(33,2),le(crc^0xffffffff,4),le(data.length,4),le(data.length,4),le(filename.length,2),le(0,2)]
  const entry=new Blob([le(0x04034b50,4),...header,filename,data])
  entries.push(entry)
  directory.push(new Blob([le(0x02014b50,4),le(20,2),...header,new Uint8Array(10),le(offset,4),filename]))
  offset+=entry.size
 }
 const dir=new Blob(directory)
 return new Blob([...entries,dir,le(0x06054b50,4),le(0,4),le(files.length,2),le(files.length,2),le(dir.size,4),le(offset,4),le(0,2)],{type:'application/zip'})
}
const templateBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function appleMotion(jpeg,video,stem){
 const raw=crypto.getRandomValues(new Uint8Array(16))
 raw[6]=(raw[6]&15)|64;raw[8]=(raw[8]&63)|128
 const id=ascii(Array.from(raw,(b,i)=>([4,6,8,10].includes(i)?'-':'')+b.toString(16).padStart(2,'0')).join('').toUpperCase())
 // Fixed ImageIO MakerApple tag 17 and AVFoundation timed metadata track generated
 // for a 1080x1440, 3 second clip. The marker is at the midpoint, 1.5 seconds.
 const exif=templateBytes('RXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA5J8AAcAAABFAAAARKACAAQAAAABAAAEOKADAAQAAAABAAAFoAAAAABBcHBsZSBpT1MAAAFNTQABABEAAgAAACUAAAAgAAAAADAwMTEyMjMzLTQ0NTUtNjY3Ny04ODk5LUFBQkJDQ0RERUVGRgAA')
 exif.set(id,106)
 const still=photoWithMarker(jpeg,exif)
 const data=new Uint8Array(await video.arrayBuffer()),view=new DataView(data.buffer)
 let pos=0,moov=0,size=0
 while(pos+8<=data.length){
  const n=view.getUint32(pos),type=view.getUint32(pos+4)
  if(type===0x6d6f6f76){moov=pos;size=n;break}
  if(n<8||n>data.length-pos)break
  pos+=n
 }
 if(!moov||size<116||moov+size>data.length||view.getUint32(moov+12)!==0x6d766864)throw Error('MOV')
 const mvhd=moov+8,ver=data[mvhd+8],duration=view.getUint32(mvhd+(ver?36:24))
 const next=mvhd+view.getUint32(mvhd)-4,trackID=view.getUint32(next)
 if(!duration||!trackID||trackID>65535)throw Error('MOV header')
 view.setUint32(next,trackID+1)
 const tags=templateBytes('AAACSHRyYWsAAABcdGtoZAAAAA/nSvTq50r06gAAAAEAAAAAAAAHCAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAADBlZHRzAAAAKGVsc3QAAAAAAAAAAgAAA4T/////AAEAAAAAA4QAAAAAAAEAAAAAAbRtZGlhAAAAIG1kaGQAAAAA50r06udK9OoAAAJYAAAAGVXEAAAAAAA0aGRscgAAAABtaGxybWV0YWFwcGwAAAABAAAAABNDb3JlIE1lZGlhIE1ldGFkYXRhAAABWG1pbmYAAAAgZ21oZAAAABhnbWluAAAAAABAgACAAIAAAAAAAAAAADhoZGxyAAAAAGRobHJhbGlzYXBwbAAAAAAAAAAAF0NvcmUgTWVkaWEgRGF0YSBIYW5kbGVyAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADGFsaXMAAAABAAAA1HN0YmwAAABwc3RzZAAAAAAAAAABAAAAYG1lYngAAAAAAAAAAQAAAFBrZXlzAAAASAAAAAEAAAAwa2V5ZG1kdGFjb20uYXBwbGUucXVpY2t0aW1lLnN0aWxsLWltYWdlLXRpbWUAAAAQZHR5cAAAAAAAAABBAAAAGHN0dHMAAAAAAAAAAQAAAAEAAAAZAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAABAAAAAQAAABRzdHN6AAAAAAAAAAkAAAABAAAAFHN0Y28AAAAAAAAAAQAAACQAAACsbWV0YQAAACJoZGxyAAAAAAAAAABtZHRhAAAAAAAAAAAAAAAAAAAAAAA+a2V5cwAAAAAAAAABAAAALm1kdGFjb20uYXBwbGUucXVpY2t0aW1lLmNvbnRlbnQuaWRlbnRpZmllcgAAAERpbHN0AAAAPAAAAAEAAAA0ZGF0YQAAAAEAAAAAMDAxMTIyMzMtNDQ1NS02Njc3LTg4OTktQUFCQkNDRERFRUZG'),tv=new DataView(tags.buffer)
 tags.set(id,tags.length-36)
 tv.setUint32(28,trackID)
 tv.setUint32(36,duration)
 tv.setUint32(124,Math.round(duration/2))
 tv.setUint32(136,Math.floor(duration/2))
 tv.setUint32(580,data.length+8)
 // Leave original media offsets intact. Append a new movie atom and metadata sample.
 data.set(ascii('qt  '),8);data.set(ascii('qt  '),16)
 data.set(ascii('free'),moov+4)
 const movie=new Blob([data,numberBytes(17),ascii('mdat'),numberBytes(9),numberBytes(1),bytes(0),
  numberBytes(size+tags.length),ascii('moov'),data.subarray(moov+8,moov+size),tags],{type:'video/quicktime'})
 return zipPair([[stem+'.JPG',new Uint8Array(await still.arrayBuffer())],[stem+'.MOV',new Uint8Array(await movie.arrayBuffer())]])
}
let devicePreview=''
const vivoAlbum=androidSave&&/vivo|iqoo|\bV\d{4}[A-Z]*\b/i.test(navigator.userAgent)
const vivoSteps='支持转实况的 vivo 手机可在相册打开下载的 MP4，点「编辑」→「动态照片」→「保存」。部分机型需先点「动态+剪辑」。'
$('recoverMotion').onclick=()=>{if(!busy)$('motionFile').click()}
$('motionFile').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file||busy||outputKind!=='motionPhoto')return
 stopProof();busy=true;lockExport(true)
 try{
  // Use the original XMP byte offset and check both sides of the JPEG/MP4 boundary.
  const head=new Uint8Array(await file.slice(0,131072).arrayBuffer())
  const xml=new TextDecoder().decode(head)
  const match=xml.match(/Camera:MicroVideoOffset="(\d+)"/)
  const size=Number(match?.[1]),offset=file.size-size
  if(head[0]!==255||head[1]!==216||!Number.isSafeInteger(size)||size<16||offset<2||!xml.includes('Camera:MotionPhoto="1"'))throw Error()
  const joint=new Uint8Array(await file.slice(offset-2,offset+8).arrayBuffer())
  if(joint[0]!==255||joint[1]!==217||String.fromCharCode(...joint.slice(6))!=='ftyp')throw Error()
  const video=new File([file.slice(offset)],'冬日来信-提取动态片段.mp4',{type:'video/mp4'})
  movieFile=video;movieURL=URL.createObjectURL(video)
  const clip=$('clip')
  clip.src=movieURL;clip.hidden=false;demoButton.hidden=true
  $('info').textContent='已提取原文件中的视频 · 不影响当前作品'
  $('movieHint').textContent=vivoSteps
  bindFile(video,movieURL,$('saveClip'),$('shareClip'),$('clipStatus'))
  $('saveClip').textContent='下载提取的视频 · MP4'
  $('clipReady').hidden=false;$('liveOptions').hidden=true;$('makeMovie').hidden=true
 }catch{
  releaseMovie()
  $('movieHint').textContent='未找到完整的动态片段。请从「下载」中选择本编辑器生成的原始实况 JPG，截图或转发后的图片可能只有封面。'
 }finally{busy=false;lockExport(false)}
}
async function makeDevicePhoto(spec){
 let video
 try{video=await encodeClip(3,true)}catch(e){checkCancel();video=await recordClip(3,true)}
 checkCancel()
 const cover=canvas(1080,1440)
 try{
  renderOutput(cover,'live',1.5)
  const jpeg=new Uint8Array(await (await snapshot(cover,'image/jpeg',.97)).arrayBuffer())
  if(jpeg[0]!==255||jpeg[1]!==216||!video.size||video.type!=='video/mp4')throw Error('media')
  const stem='WP_'+Date.now(),apple=spec.device==='apple'
  let out
  if(apple){
   try{out=await appleMotion(jpeg,video,stem)}
   catch{out=null} // Some MediaRecorder implementations produce fragmented movies.
  }else out=androidMotion(jpeg,video)
  checkCancel()
  const sourceFile=new File([video],stem+'.mp4',{type:video.type})
  const file=out?new File([out],stem+(apple?'.zip':'.MP.jpg'),{type:out.type}):sourceFile
  devicePreview=URL.createObjectURL(video)
  const clip=$('clip')
  clip.src=devicePreview;clip.hidden=false;demoButton.hidden=true
  movieFile=file;movieURL=URL.createObjectURL(file)

  const save=$('saveClip'),share=$('shareClip'),source=$('deviceSource')
  bindFile(file,movieURL,save,share,$('clipStatus'))
  save.textContent=!out?'下载转实况素材 · MP4':apple?'下载实况配对包 · ZIP':'下载动态照片 · JPG'
  $('movieHint').textContent=apple?(out?'在 Mac 解压后，将 JPG 和 MOV 一起导入「照片」，再同步到 iPhone。仅用手机可用下方素材转实况。':'浏览器无法生成配对包。请将素材导入转实况应用，保存为实况照片。'):'请保留原文件名，移到相册的 Pictures 文件夹。若只有静图，可用下方素材转实况。'
  $('clipStatus').textContent='相册能播放后，在朋友圈选图并确认「实况」已开启。'
  save.onclick=()=>{$('clipStatus').textContent='请在「下载」查看原文件。发朋友圈前，请在相册确认有实况标识。'}
  share.hidden=!supportsFileShare(sourceFile)
  share.textContent='用其他应用转实况 · 3 秒素材'
  share.onclick=async()=>{
   try{await navigator.share({files:[sourceFile]})}
   catch(e){if(e.name!=='AbortError')$('clipStatus').textContent='请下载素材，再导入转实况应用。'}
  }
  source.hidden=!out;source.href=devicePreview;source.download=stem+'.mp4'
  source.textContent='下载转实况素材 · MP4'
  source.className='link'
  $('returnExport').before(source)
  if(!apple){
   $('movieHint').textContent=vivoAlbum?vivoSteps:'请用系统相册打开原始 JPG。若只有静图，可下载 MP4 转实况。vivo 部分机型支持「相册 → 编辑 → 动态照片」。'
   source.className='fileLink altDownload'
   source.textContent='下载 3 秒 MP4 · 用相册转实况'
   save.after(source)
   if(vivoAlbum){
    save.before(source)
    source.classList.remove('altDownload')
    save.classList.add('altDownload')
    save.textContent='下载通用动态 JPG（可能只显示静图）'
   }
  }
  $('clipReady').hidden=false;$('liveOptions').hidden=true
  if(albumMobile)save.scrollIntoView({block:'nearest'})
 }finally{cover.width=0}
}

const motionSpec=appleSave||(!androidSave&&/Mac/.test(navigator.platform))?deviceSpecs.apple:deviceSpecs.android
function imageFormat(){return outputKind==='motionPhoto'?motionSpec:gifHighQuality?shareGifSpec:mediumGifSpec}
function isAnimatedPhoto(kind){return kind==='live'||kind==='motionPhoto'}
const proof=$('proof'),demoButton=$('motionDemo')
let proofCover=null
let outputKind='still',proofRAF=0,proofHeld=false
function renderOutput(destination,kind,time=0){
 const old=c,prevBusy=busy,prevVideo=videoExport
 c=destination.getContext('2d')
 if(!c){c=old;throw Error('画布内存不足')}
 busy=true;videoExport=kind==='movie'
 liveTime=isAnimatedPhoto(kind)?time:null
 try{draw(videoExport?time:8,time)}
 finally{liveTime=null;c=old;videoExport=prevVideo;busy=prevBusy}
}
function stopProof(reset=true){
 cancelAnimationFrame(proofRAF);proofRAF=0;proofHeld=false
 demoButton.classList.remove('active')
 $('motionBadge').textContent=isAnimatedPhoto(outputKind)?'◎ 按住播放':'▷ 播放预览'
 $('playLive').textContent='播放一次'
 if(reset&&popup.open&&!busy){
  if(proofCover)proof.getContext('2d').putImageData(proofCover,0,0)
  else renderOutput(proof,'still')
 }
 proofCover=null
}
function playProof(held=false){
 if(busy||movieFile||outputKind==='still')return
 if(proofRAF){stopProof();return}
 proofCover=proof.getContext('2d').getImageData(0,0,proof.width,proof.height)
 proofHeld=held
 const start=performance.now(),live=isAnimatedPhoto(outputKind),duration=live?liveSeconds:+$('seconds').value
 demoButton.classList.add('active')
 $('motionBadge').textContent=live?(outputKind==='motionPhoto'?'◎ 实况预览':'◎ 动图预览'):'Ⅱ 停止播放'
 $('playLive').textContent='停止播放'
 let last=-100
 function step(now){
  const elapsed=(now-start)/1000
  if(!popup.open||elapsed>=duration){stopProof();return}
  if(now-last>=1000/(live?imageFormat().fps:24)-1){
   last=now;renderOutput(proof,outputKind,elapsed)
  }
  proofRAF=requestAnimationFrame(step)
 }
 step(start)
}
demoButton.oncontextmenu=e=>e.preventDefault()
demoButton.onpointerdown=e=>{
 if(!isAnimatedPhoto(outputKind)||busy||e.button!==0||!e.isPrimary)return
 e.preventDefault()
 demoButton.setPointerCapture(e.pointerId)
 if(proofRAF)stopProof()
 playProof(true)
}
function releaseProof(){if(proofHeld)stopProof()}
demoButton.onpointerup=demoButton.onpointercancel=demoButton.onlostpointercapture=releaseProof
demoButton.onclick=e=>{if(outputKind==='movie'||(e.detail===0&&isAnimatedPhoto(outputKind)&&!proofHeld))playProof()}
demoButton.onkeydown=e=>{
 if(isAnimatedPhoto(outputKind)&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)playProof(true)}
}
demoButton.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();releaseProof()}}
demoButton.onblur=releaseProof
$('playLive').onclick=()=>playProof()
document.addEventListener('visibilitychange',()=>{if(document.hidden&&proofRAF)stopProof()})
function releaseMovie(){
 retireFile(devicePreview);devicePreview=''
 $('deviceSource').hidden=true;$('deviceSource').removeAttribute('href')
 $('shareClip').textContent='分享或存入相册'
 $('clip').pause();$('clip').removeAttribute('src');$('clip').load()
 $('clip').hidden=true;$('animationResult').removeAttribute('src');$('animationResult').hidden=true
 retireFile(movieURL);clearFile($('saveClip'),$('shareClip'))
 movieURL='';movieFile=null;$('clipReady').hidden=true;demoButton.hidden=false
}
function lockExport(locked){
 popup.querySelectorAll('button,select,input').forEach(el=>el.disabled=locked&&el.id!=='abortVideo')
 demoButton.disabled=locked||outputKind==='still'
}
function syncVideoOptions(){
 $('videoEntry').checked=$('enterPics').checked
 const effects=[fxState[0].values[0]?'飘雪':'',fxState[1].values[0]?'星光':'',stickers.some(s=>s.light!=null&&s.blink!==false)?'灯串':''].filter(Boolean)
  if($('enterPics').checked)effects.unshift('逐张贴入')
  $('effectsList').textContent=(effects.join('、')||'未开启动效，可在「动效」中设置')+'。优先导出 MP4，部分浏览器使用 WebM。'
 }
$('videoEntry').onchange=()=>{
 const replay=!!proofRAF
 stopProof()
 $('enterPics').checked=$('videoEntry').checked
 $('enterPics').dispatchEvent(new Event('change',{bubbles:true}))
 syncVideoOptions()
 if(replay)playProof()
}
function selectOutput(kind){
 if(busy)return
 stopProof(false);releaseStill();releaseMovie();outputKind=kind
 const live=isAnimatedPhoto(kind),still=kind==='still'
 $('recoverMotion').hidden=kind!=='motionPhoto'||motionSpec.device!=='android'
 for(const key of ['still','live','motionPhoto','movie'])$(key).setAttribute('aria-pressed',String(key===kind))
 $('stillOptions').hidden=!still;$('motionOptions').hidden=still;$('videoOptions').hidden=kind!=='movie';$('liveOptions').hidden=!live
 $('makeMovie').hidden=false;$('makeMovie').textContent=live?'生成动态图片':'生成视频'
 $('motionBadge').hidden=still
 demoButton.setAttribute('aria-label',still?'图片预览':live?'按住播放动态图片，松开恢复封面':'播放或停止视频预览')
 $('movieHint').textContent=''
 const spec=live?imageFormat():null
 const details=[live?spec.w+' × '+spec.h:'1080 × 1440',live?spec.name+' · 3 秒':still?'PNG':'24 帧/秒 · 无声']
 if(!showStickers)details.push('贴纸已隐藏')
 if(hidePhotos)details.push('已隐藏照片')
 else if(photos.some((p,i)=>!p&&!removed(i)))details.push('空位保留白卡')
 else if(demo)details.push('示例照片')
 else if(photos.some(p=>p?.repeat))details.push('含复用照片')
 else details.push(photos.filter(Boolean).length+' 张照片')
 $('info').textContent=details.join(' · ')
 if(live){
  $('gifMedium').setAttribute('aria-pressed',String(!gifHighQuality))
  $('gifHigh').setAttribute('aria-pressed',String(gifHighQuality))
  $('gifQuality').hidden=!!spec.device
  $('makeMovie').textContent=spec.device?'生成实况照片':'生成 GIF'
  $('liveHint').textContent=spec.device==='apple'?'网页不能直接写入 iPhone 实况相册。可用手机应用转实况，或在 Mac 导入配对包。':spec.device==='android'?'JPG 在部分相册只显示静图。vivo 用户可下载 3 秒 MP4，在支持的相册里转为动态照片。':'朋友圈可能只显示静图，动态播放可用「视频」。'
 }else if(!still){
  syncVideoOptions()
 }
 popup.scrollTop=0;lockExport(false);stopProof()
 if(still)prepareImages()
}
for(const id of ['still','live','motionPhoto','movie'])$(id).onclick=()=>selectOutput(id)
$('save').onclick=()=>{
 if(busy||loadingFiles||sampleBusy)return
 if(playing)stop()
 const pendingNotes=showStickers?stickers.filter(needsNote):[]
 if(pendingNotes.length){
  pendingNotes.forEach(s=>loadNote(s.k))
  msg('正在加载便签底图，完成后请再导出');return
 }
 const missing=stickers.filter(s=>showStickers&&typeof s.k==='number'&&!decals[s.k]&&!(editableGem(s.k)&&s.text!=null))
 if(missing.length){missing.forEach(s=>ensureTile(s.k));msg('贴纸正在加载，完成后请再导出');return}
 popup.showModal();selectOutput('still')
}
$('closeBox').onclick=()=>{if(!busy)popup.close()}
popup.oncancel=e=>{if(busy)e.preventDefault()}
popup.addEventListener('close',()=>{stopProof(false);releaseStill();releaseMovie()})
$('returnExport').onclick=()=>selectOutput(outputKind)
$('seconds').onchange=()=>stopProof()
$('abortVideo').onclick=()=>{cancelMovie=true;$('movieHint').textContent='正在取消…'}
async function saveStill(transparent){
 if(busy)return
 const item=preparedImages.get(transparent?'overlay':'png')
 if(item?.file){showImage(item.file);return}
 if(albumMobile){releaseStill();demoButton.hidden=false;prepareImages();return}
 busy=true;lockExport(true)
 try{download(await renderPNG(transparent),transparent?'镂空.png':'png')}
 catch(e){$('info').textContent='图片保存失败，请关闭其他页面后重试。'}
 finally{busy=false;lockExport(false);draw()}
}
$('png').onclick=()=>saveStill(false)
$('overlay').onclick=()=>saveStill(true)

function checkCancel(){if(cancelMovie)throw new Error('已取消')}
const sleepMovie=n=>new Promise(done=>setTimeout(done,n))
function movieProgress(f,label='正在生成'){
 const percent=Math.min(99,Math.floor(f*100));$('meter').value=percent;$('movieHint').textContent=label+' '+percent+'% · 请保持页面打开'
}
function drawClipFrame(t,moments){
 if(moments)renderOutput(art,'live',t%liveSeconds)
 else draw(t)
}
async function encodeClip(length,moments){
 let error,enc
 const config={codec:'avc1.420028',width:1080,height:1440,bitrate:7000000,framerate:24}
 if(!window.VideoEncoder||!window.VideoFrame||!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H264')
 if(!window.Mp4Muxer)await new Promise((ok,fail)=>{
  const script=document.createElement('script')
  script.src='./mux.js';script.onload=ok;script.onerror=()=>fail(Error('视频组件加载失败'))
  document.head.append(script)
 })
 const target=new Mp4Muxer.ArrayBufferTarget(),mux=new Mp4Muxer.Muxer({target,video:{codec:'avc',width:1080,height:1440},fastStart:'in-memory'})
 try{
 enc=new VideoEncoder({output:(chunk,m)=>{try{mux.addVideoChunk(chunk,m)}catch(e){error=e}},error:e=>error=e})
 enc.configure(config)
 for(let i=0;i<length*24;i++){
 checkCancel();if(error)throw error
 drawClipFrame(i/24,moments)
 const f=new VideoFrame(art,{timestamp:Math.round(i*1e6/24),duration:Math.round((i+1)*1e6/24)-Math.round(i*1e6/24)})
 try{enc.encode(f,{keyFrame:i%48===0})}finally{f.close()}
 if(i%4===0){movieProgress(i/(length*24));await sleepMovie(1)}
 while(enc.encodeQueueSize>4&&!error){checkCancel();await sleepMovie(8)}
 }
 await enc.flush();if(error)throw error;mux.finalize()
 return new Blob([target.buffer],{type:'video/mp4'})
 }finally{if(enc&&enc.state!=='closed')enc.close()}
}
async function recordClip(length,moments){
 if(!window.MediaRecorder||!art.captureStream)throw Error('unsupported')
 const mimeType=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp8','video/webm'].find(type=>(!moments||type.startsWith('video/mp4'))&&MediaRecorder.isTypeSupported(type))
 if(!mimeType)throw Error('unsupported')
 drawClipFrame(0,moments)
 const stream=art.captureStream(24),chunks=[]
 let rec,failed=false
 try{
 rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:7000000})
 const ended=new Promise(done=>{rec.onstop=done;rec.onerror=()=>{failed=true;done()}})
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.start();const start=performance.now()
 while(!failed){
 checkCancel();let t=(performance.now()-start)/1000
 if(t>=length)break
 drawClipFrame(t,moments);movieProgress(t/length);await sleepMovie(1000/24)
 }
 if(rec.state!=='inactive')rec.stop()
 await ended;if(failed||!chunks.length)throw Error('empty')
 return new Blob(chunks,{type:mimeType.split(';')[0]})
 }finally{if(rec&&rec.state!=='inactive')rec.stop();stream.getTracks().forEach(t=>t.stop())}
}
$('makeMovie').onclick=async()=>{
 if(busy)return
 stopProof();releaseMovie()
 const live=isAnimatedPhoto(outputKind),length=live?liveSeconds:+$('seconds').value
 busy=true;videoExport=!live;cancelMovie=false;fill();lockExport(true)
 $('abortVideo').hidden=false;$('meter').hidden=false;$('makeMovie').hidden=true;movieProgress(0)
 try{
  let blob,spec=live?imageFormat():null
  if(spec?.device){await makeDevicePhoto(spec);return}
  const sharing=live
  if(live){({blob,spec}=await encodeShare())}
  else try{blob=await encodeClip(length)}catch(e){checkCancel();blob=await recordClip(length)}
  checkCancel();if(!blob.size)throw Error('empty')
  const ext=live?spec.ext:blob.type==='video/mp4'?'mp4':'webm'
  movieFile=new File([blob],(sharing?'冬日来信-分享-':'冬日来信-')+length+'秒.'+ext,{type:blob.type})
  movieURL=URL.createObjectURL(movieFile)
  const media=$(live?'animationResult':'clip')
  media.src=movieURL
  if(live){
   await media.decode()
   checkCancel()
   if(blob.type!==spec.mime||media.naturalWidth!==spec.w||media.naturalHeight!==spec.h)throw Error('动图格式不匹配')
   if(sharing)$('info').textContent=$('info').textContent.replace(/^\d+ × \d+/,spec.w+' × '+spec.h)
  }
  media.hidden=false;demoButton.hidden=true
  $('movieHint').textContent=ext.toUpperCase()+' · '+length+' 秒 · '+(blob.size/1000000).toFixed(1)+' MB'+(live?' · 循环播放':'')
  $('saveClip').textContent=live?'保存动态图片 · '+imageFormat().name:'保存视频'
  bindFile(movieFile,movieURL,$('saveClip'),$('shareClip'),$('clipStatus'))
  $('clipReady').hidden=false;$('liveOptions').hidden=$('videoOptions').hidden=true
  if(albumMobile)(appleSave&&!$('shareClip').hidden?$('shareClip'):$('saveClip')).scrollIntoView({block:'nearest'})
 }catch(e){
  releaseMovie()
  $('movieHint').textContent=cancelMovie?'已取消，编辑内容已保留':live&&imageFormat().device?'无法生成实况照片，请用支持 MP4 编码的新版 Chrome 或 Safari 重试。':live?(gifHighQuality?'GIF 生成失败，请切换到中画质重试。':'GIF 生成失败，请重试。'):'此浏览器未能编码视频，请用新版 Chrome 或 Safari 重试。'
 }finally{
  videoExport=false;photos=original;busy=false;lockExport(false)
  $('makeMovie').hidden=!!movieFile;$('abortVideo').hidden=true;$('meter').hidden=true;draw()
 }
}

async function init(){
 window.bootStep(3,'正在初始化排列和相框')
 await new Promise(ok=>setTimeout(ok,0))
 stickerGroup=0;reset()
 window.bootStep(4,'正在绘制首个主题')
 await new Promise(ok=>setTimeout(ok,0))
 applyKit(0,false,true)
 window.bootDone()
}
const noteSources=["./assets/a18b7c1828f5bd13.webp", "./assets/688a84c57c71122b.webp", "./assets/c1a20d9483f748fd.webp"]
const fields=['headline','year','wish','caption'],titles=['左上标题','右上日期','底部落款','底部小字'],faces=['彩糖蜡笔','剪报拼字','错色铅印','荧光手写','信纸宋体','铅笔手记','细黑小字','旧书斜体','苹果红宋','松针细黑','银星斜体','肉桂手记'],chosen=[7,7,5,6],rects=[[68,115,380,262],[784,148,954,216],[245,1244,830,1330],[216,1332,864,1390]]
let activeField=0
const textInks=[null,null,null,null]
const textPalette=[['墨黑','#252123'],['雪白','#ffffff'],['奶油','#fff0cc'],['莓红','#ab3446'],['松绿','#215441'],['暖金','#e6ac42'],['雾蓝','#80b6d8'],['樱粉','#ed94ad']]
function syncTextInk(){
 const value=textInks[activeField],preset=textPalette.find(([,hex])=>hex===value)
 $('textToneName').textContent=preset?.[0]||value?.toUpperCase()||'原色'
 for(const b of $('textTones').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.hex===value)
 const label=$('textCustom').parentElement
 label.classList.toggle('chosen',!!value&&!preset)
 label.style.background=value&&!preset?value:''
 label.style.color=value&&!preset?'white':''
 label.style.textShadow=value&&!preset?'0 0 3px #333':''
 if(value&&$('textCustom').value!==value)$('textCustom').value=value
}
function setTextInk(value){
 textInks[activeField]=value;draw();refreshText()
}
for(const [name,hex] of textPalette){
 const b=document.createElement('button')
 b.dataset.hex=hex;b.title=name;b.setAttribute('aria-label',name);b.style.background=hex
 b.onclick=()=>setTextInk(hex)
 $('textTones').insertBefore(b,$('textCustom').parentElement)
}
$('textAuto').onclick=()=>setTextInk(null)
$('textCustom').oninput=e=>{textInks[activeField]=e.target.value;syncTextInk();draw()}
$('textCustom').onchange=()=>refreshText()
function refreshText(){if(tab!==2)return;
 syncTextInk()
 const key=fields[activeField],input=$(key),str=input.value.trim()
 fields.forEach((id,i)=>{
 let btn=$('position'+i);btn.setAttribute('aria-pressed',i===activeField)
 btn.querySelector('strong').textContent=$(id).value.trim()||'＋ 添加文字'
 $(id).hidden=i!==activeField
 })
 $('currentLabel').htmlFor=key;$('currentLabel').textContent=titles[activeField]
 $('counter').textContent=input.value.length+' / '+input.maxLength
 const sample=Array.from(str||['Winter Post','2026','冬日来信','见字如面'][activeField]).slice(0,18).join('')
 clearTimeout(faceTimer)
 const paintFaces=()=>{if(tab!==2)return;for(const i of [8,9,10,11,7,5,4,6,0,1,2,3]){
 const btn=$('font'+i),g=btn.firstChild.getContext('2d')
 btn.setAttribute('aria-pressed',chosen[activeField]===i)
 const signature=JSON.stringify([sample,activeField,textInks[activeField]])
 if(btn.sampleKey===signature)continue
 btn.sampleKey=signature
 g.clearRect(0,0,264,84);typeArt(sample,i,132,42,49,245,activeField===0?'#a22c3b':'#204d40',0,g,true,textInks[activeField])
 const tint=textInks[activeField]
 btn.firstChild.classList.toggle('lightInk',!!tint&&parseInt(tint.slice(1,3),16)*.3+parseInt(tint.slice(3,5),16)*.59+parseInt(tint.slice(5),16)*.11>185)
 }
}
faceTimer=setTimeout(paintFaces,narrow.matches?110:30)
}
function selectText(i,focus){
 activeField=i;refreshText()
 if(focus){const field=$(fields[i]);field.focus({preventScroll:true});field.select();field.scrollIntoView({block:'nearest'})}
}
fields.forEach((id,i)=>{
 const btn=document.createElement('button');btn.id='position'+i;btn.innerHTML='<small>'+titles[i]+'</small><strong></strong>';btn.onclick=()=>selectText(i,true);$('positions').append(btn)
 $(id).oninput=()=>{queuePaint();refreshText()}
})
$('applyAppleType').onclick=()=>{chosen.splice(0,4,8,9,11,10);refreshText();draw()}
for(const i of [8,9,10,11,7,5,4,6,0,1,2,3]){
 const btn=document.createElement('button');btn.id='font'+i;btn.append(canvas(264,84),faces[i]);btn.onclick=()=>{chosen[activeField]=i;draw();refreshText()};if(i===7){const title=document.createElement('b');title.textContent='其他字效';title.style.cssText='grid-column:1/-1;margin:9px 0 3px';$('faces').append(title)}$('faces').append(btn)
}
$('plain').onclick=()=>{plain=true;mode=-1;syncSwatches();draw()}
const themeLooks=[
 [0,10,7],[1,9,4],[0,14,7],[2,16,10],[3,17,7],
 [1,11,0],[2,15,10],[1,9,4],[2,16,10],[4,13,11],
 [3,12,7],[3,7,6],[0,3,7],[1,12,5],[4,0,8],
 [0,14,4],[1,16,7],[2,8,10],[3,15,5],[1,1,7]
]
let lastLook=null
function syncLook(){
 cache.clear();sel=pick=-1
 refreshPackButtons();stickerCategory(0);refreshText();syncSwatches()
}
$('applyTheme').onclick=()=>{
 if(!photos.length||busy||playing||plain)return
 const [id,edge,font]=themeLooks[theme]
 rememberStickers()
 lastLook={current,styles,rimSettings,packID,stickers,fonts:chosen.slice(),inks:textInks.slice(),key:id+':'+current,previous:packLayouts.get(id+':'+current)}
 packID=id
 const base=layoutStickers.get(current)
 stickers=id===0?base.map(s=>({...s})):packDefault(base,id)
 rememberStickers()
 styles=slots.map(()=>edge);rimSettings=slots.map(()=>[100,100])
 chosen.splice(0,4,font,font===8?9:font,font===8?11:font,6)
 textInks.fill(null)
 syncLook()
}
$('undoTheme').onclick=()=>{
 if(!lastLook||lastLook.current!==current)return
 const v=lastLook
 if(v.previous)packLayouts.set(v.key,v.previous);else packLayouts.delete(v.key)
 styles=v.styles;rimSettings=v.rimSettings;packID=v.packID;stickers=v.stickers
 chosen.splice(0,4,...v.fonts);textInks.splice(0,4,...v.inks)
 lastLook=null;rememberStickers();syncLook()
}
function syncSwatches(){if(kitSwitch)return;
 $('applyTheme').disabled=plain
 $('undoTheme').hidden=!lastLook||lastLook.current!==current

 $('plain').setAttribute('aria-pressed',plain)
 $('quickTones').parentElement.classList.toggle('plainMode',plain)
 syncInterior()
 $('trim').parentElement.hidden=plain
 
 const name=tone(theme)[0]
 $('toneName').textContent=plain?'纯白底':holidayNames[theme]+' · '+name
 $('currentTheme').textContent=plain?'':holidayNames[theme]
 Array.from($('themes').children).forEach((b,i)=>b.setAttribute('aria-pressed',!plain&&theme===i))
 for(const target of ['quickTones']){
  const group=$(target);group.replaceChildren()
  schemes[theme].forEach(([label,a,b,c],i)=>{
   const btn=document.createElement('button')
   btn.type='button';btn.title=label;btn.setAttribute('aria-label',label);btn.setAttribute('aria-pressed',toneIndex[theme]===i)
   const colors=document.createElement('i')
   colors.style.background=[3,4,8,13,16,18].includes(theme)?'linear-gradient('+a+','+b+','+c+')':'linear-gradient(115deg,'+a+' 0 45%,'+b+' 45% 76%,'+c+' 76%)'
   btn.append(colors,document.createTextNode(label))
   btn.onclick=()=>{plain=false;toneIndex[theme]=i;mode=-1;syncSwatches();draw();if(group.isConnected)group.children[i].focus({preventScroll:true})}
   group.append(btn)
  })
 }
 const tile=$('themes').children[theme].firstChild
 christmas(tile.getContext('2d'),theme,$('trim').checked)
 const rail=$('themes'),active=rail.children[theme]
 if(!plain&&rail.clientWidth){const top=active.offsetTop-rail.children[0].offsetTop;if(top<rail.scrollTop||top+active.clientHeight>rail.scrollTop+rail.clientHeight)rail.scrollTop=top}

}
$('trim').oninput=()=>{mode=-1;syncSwatches();draw()}
$('empty').onclick=()=>{$(fields[activeField]).value='';selectText(activeField,true);draw()}
holidayNames.forEach((name,i)=>{const btn=document.createElement('button'),tile=canvas(165,220),g=tile.getContext('2d');g.scale(165/1080,220/1440);onVisible(tile,()=>{if(i!==theme)christmas(g,i)});btn.append(tile,name);btn.onclick=()=>{plain=false;theme=i;mode=-1;syncSwatches();draw()};$('themes').append(btn)})
$('ratio').oninput=()=>{ratio=+$('ratio').value/100;$('percent').textContent=$('ratio').value+'%';queuePaint()}
$('fresh').onclick=()=>{const rail=$('themes');rail.scrollTop=rail.scrollHeight;rail.children[14].focus({preventScroll:true})}
$('showGallery').onclick=()=>{
 const grid=$('gallery');grid.replaceChildren()
 Array.from($('themes').children).forEach((btn,i)=>{
 const card=document.createElement('button'),artwork=canvas(165,220)
 const g=artwork.getContext('2d');g.scale(165/1080,220/1440);christmas(g,i,i!==theme||$('trim').checked)
 card.append(artwork,holidayNames[i]);card.setAttribute('aria-pressed',!plain&&theme===i)
 card.onclick=()=>{btn.click();$('album').close()};grid.append(card)
 })
 $('album').showModal()
}
$('closeAlbum').onclick=()=>$('album').close()
$('exportPaper').onclick=()=>{paper();const n=plain?'纯白':holidayNames[theme]+'-'+tone(theme)[0];saveArtwork(bg,n+'.png')}
$('restoreTone').onclick=()=>{toneIndex[theme]=0;mode=-1;syncSwatches();draw()};syncSwatches();refreshText()

const emptyThumbs=['./assets/c618e1502ae72b65.jpg','./assets/d910dc32e431dc65.jpg','./assets/5b780048a55896fa.jpg','./assets/cc419881b7d5ea22.jpg','./assets/dd47a3b0c4f2813d.jpg'];const kitThumbs=["./assets/theme-0.jpg", "./assets/theme-1.jpg", "./assets/theme-2.jpg", "./assets/theme-3.jpg", "./assets/theme-4.jpg", "./assets/theme-5.jpg", "./assets/theme-6.jpg"]
emptyThumbs.push(...["./assets/70169e35777d2265.jpg", "./assets/0faf5526141e9c18.jpg"])
const kits=[
 {name:'苹果来信',layout:-1,pack:4,theme:14,tone:1,scale:85,density:74,tree:[8,0,1,668,105,5],text:['Apple Post','12.25','','AIR MAIL'],fonts:[8,9,11,8],inks:[null,null],lines:[226,157,77,304,231,225,79,284,-.08,872,185,34,149,.05],
 edges:[3,0,1,0,6,0,0,3],lamp:[1,1040,540,-6,1,95],decor:[[82, 279, 328, 0.27, -9], ["b7", 811, 442, 0.2, 8, "#ba2f42"]]},
 {name:'静夜列车',layout:1,pack:2,theme:18,tone:0,scale:88,density:55,tree:[11,0,0,661,105,6],text:['Silent Night','DEC  24','','NIGHT EXPRESS'],fonts:[7,4,10,8],inks:['#fff6df','#fff6df'],lines:[893,176,85,321,897,252,89,314,.025,160,292,43,186,0],
 edges:[15,0,16,1,0,15],lamp:[4,1550,541,-62,.73,120],decor:[["b7", 193, 465, 0.26, 4, "#ffdf96"], ["b8", 866, 904, 0.13, 8, "#fff4df"]]},
 {name:'姜饼邮局',layout:4,pack:1,theme:9,tone:0,scale:78,density:55,tree:[10,0,0,674,112,6],text:['Merry Christmas','25 DEC','','NORTH POLE'],fonts:[11,4,5,8],inks:['#fff1cf','#fff6cb'],lines:[202,198,81,316,191,273,70,301,-.12,878,201,46,216,.035],
 edges:[13,0,3,0,6,3,0,13],lamp:[3,1190,540,6,.91,110],decor:[["h6", 826, 381, 0.32, 16], ["b7", 211, 590, 0.23, 0, "#ffe4a4"]]},
 {name:'松针金夜',layout:3,pack:0,theme:2,tone:1,trim:false,scale:77,density:34,tree:[9,0,2,666,112,7],
 text:['Golden Hour','DEC  24','','CHRISTMAS EVE'],fonts:[7,4,5,8],inks:['#ffe5aa','#fff3d8'],lines:[137,192,85,300,130,269,85,255,-.07,949,232,41,229,0],
 edges:[0,1,0,1,0,0,1,0],lamp:[1,1450,540,-8,1,110],
 decor:[["h10", 540, 590, 0.32, -7], ["b7", 936, 436, 0.22, 0, "#ffda82"]]},
 {name:'初雪留白',layout:2,pack:0,theme:8,tone:0,plain:true,trim:false,scale:82,density:17,tree:[1,0,5,646,96,7],
 text:['First Snow','12 / 25','','WINTER EDIT'],fonts:[10,4,5,8],inks:['#274966','#557086','#365670'],lines:[141,191,95,279,129,268,92,261,0,947,235,42,194,0],
 edges:[1,0,1,0,0,1],lamp:[4,1350,540,-62,.89,98],
 decor:[["b5", 822, 390, 0.24, 8, "#6893af"], ["b7", 116, 962, 0.18, 0, "#6488a3"], ["b9", 549, 649, 0.13, 5, "#ae3946"]]},
 {name:'莓果糖霜',layout:5,pack:4,theme:5,tone:0,scale:78,density:46,tree:[5,0,4,654,99,6],
 text:['Sugar Plum','12.25','','BAKE SHOP'],fonts:[10,4,10,8],inks:['#af203b','#a52339','#a52339','#366149'],lines:[178,160,85,284,180,235,90,265,-.08,884,177,55,207,.04],
 edges:[5,0,5,0,0,5,0,5],lamp:[5,1060,540,51,.79,93],
 decor:[[82,293,391,.41,-12],[87,806,495,.4,11],[17,397,664,.44,-9],[83,182,842,.46,-12],[85,995,746,.39,9],['b9',857,350,.14,10,'#b82a47'],['b7',92,522,.22,0,'#dc9133']]},
 {name:'黑猫夜曲',layout:3,pack:0,theme:19,tone:0,scale:79,density:26,tree:[1,0,2,643,105,6],
 text:['Jazz Club','22:00','','LIVE SET'],fonts:[10,4,5,8],inks:['#222137','#ac2936',null,'#302933'],lines:[149,150,103,274,185,236,98,292,-.08,901,182,65,234,0],
 edges:[4,0,1,0,4,0,1,4],lamp:null,
 decor:[[0,836,448,.58,8],[18,307,375,.42,-12],[56,240,772,.38,-16],[51,667,921,.42,11],['b7',92,570,.21,0,'#b32834'],['b7',952,693,.22,0,'#b32834'],['b9',731,320,.14,9,'#b32834']]}
]
let kitId=-1,priorKit=null
function kitText(id){
 kitId=id
 const t=kits[id]?.lines||kits[0].lines
 titles[0]=id===1?'右上标题':'左上标题';titles[1]=id===1?'左上日期':'右上日期'
 rects[0]=[t[0]-t[3]/2-12,t[1]-50,t[0]+t[3]/2+12,t[5]+50]
 rects[1]=[t[9]-t[12]/2-12,t[10]-32,t[9]+t[12]/2+12,t[10]+35]
 titles[3]='日期下方小字';rects[3]=[t[9]-119,t[10]+39,t[9]+119,t[10]+115]
 for(let i=0;i<4;i++)$('position'+i).querySelector('small').textContent=titles[i]
 Array.from($('kitList').children).forEach((b,i)=>b.setAttribute('aria-pressed',id===i))
}
function kitSnapshot(){
 return {kitId,current,packID,theme,plain,trim:$('trim').checked,tone:toneIndex.slice(),inner:new Map(innerChoices),scale:ratio*100,density:$('density').value,tree:[treeStyle,fabric,treeColor,treeY,$('treeSize').value,$('lineWeight').value],treeX,turn:$('treeTurn').value,styles,rimSettings,stickers,fonts:chosen.slice(),inks:textInks.slice(),text:fields.map(id=>$(id).value),poses:new Map(edits()),order:order.slice()}
}
function applyKit(id,undo=false,initial=false){
 if(!photos.length||loadingFiles||busy||playing)return
 const kit=undo?priorKit:kits[id]
 if(!kit)return
 if(!initial&&!undo)priorKit=kitSnapshot();kitSwitch=true
 if(freeMode)setFree(false)
 changeLayout(undo?kit.current:kit.layout)
 lastLook=null;rememberStickers()
 packID=undo?kit.packID:kit.pack
 theme=kit.theme;plain=!!kit.plain;$('trim').checked=kit.trim??true
 if(undo){toneIndex.splice(0,toneIndex.length,...kit.tone);innerChoices.clear();kit.inner.forEach((v,k)=>innerChoices.set(k,v))}
 else{toneIndex[theme]=kit.tone;if(id===0){const paper=innerTile(0,1080,1440);paper.index=0;innerChoices.set(14,paper)}}
 mode=-1;ratio=kit.scale/100;$('ratio').value=kit.scale;$('percent').textContent=Math.round(kit.scale)+'%'
 $('density').value=kit.density;applyDensity()
 layoutEdits.set(current,undo?kit.poses:new Map())
 order=undo?kit.order:slots.map((_,i)=>i)
 ;[treeStyle,fabric,treeColor,treeY]=kit.tree;treeX=undo?kit.treeX:540
 $('treeSize').value=kit.tree[4];$('lineWeight').value=kit.tree[5];$('treeTurn').value=undo?kit.turn:0
 styles=undo?kit.styles:kit.edges.slice()
 rimSettings=undo?kit.rimSettings:styles.map((_,j)=>[id===0?(j===0||j===7?80:110):j===0?86:91,100])
 if(undo)stickers=kit.stickers
 else{
 stickers=kit.decor.map(([k,x,y,s,r,ink])=>({k,x,y,s,r,ink}))
 for(const [kind,x,y,w,r,text] of (scraps[id]||[])){
 const f=3.6/ratio
 stickers.push({k:'paper-'+kind+'-'+id,x:540+(x-150)*f,y:655+(y-200)*f,s:w*f/362,r,text})
 }
 if(kit.lamp){
 const [light,span,x,y,s,bright]=kit.lamp
 stickers[id===0?'push':'unshift']({k:'lights'+light,light,span,x,y,s,r:0,bright})
 }
 }
 rememberStickers();sel=pick=-1;drag=null;cache.clear()
 fields.forEach((f,i)=>{$(f).value=kit.text[i]||'';chosen[i]=kit.fonts[i];textInks[i]=kit.inks[i]||null})
 kitText(undo?kit.kitId:id)
 if(undo)priorKit=null
 $('kitUndo').hidden=!priorKit
 browseID=-1;stickerGroup=lastKind=0;refreshPackButtons();treeButtons();materialButtons();kitSwitch=false;panel(5)
}
$('kitUndo').onclick=()=>applyKit(-1,true)
kits.forEach((kit,i)=>{
 const b=document.createElement('button'),img=new Image(),title=document.createElement('b'),meta=document.createElement('small')
 img.alt='';img.loading='lazy';img.decoding='async';onVisible(img,()=>{img.src=demo&&!hidePhotos?kitThumbs[i]:emptyThumbs[i]});title.textContent=kit.name;meta.textContent=kit.edges.length+' 张照片'
 b.append(img,title,meta);b.onclick=()=>applyKit(i);$('kitList').append(b)
})

kitSwitch=true
init().catch(e=>{console.error(e);window.bootFail(e)})
