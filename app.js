'use strict';
const $=s=>document.querySelector(s), el=id=>document.getElementById(id), bind=(id,fn)=>el(id).onclick=fn;
const box=el('box'),fruit=el('fruit'),go=$('#go span'),note=$('#note span'),hint=el('hint'),sub=el('sub'),read=el('readout');
const defaultSub=sub.textContent, defaultHint=hint.textContent;
const months='一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ').map(m=>m+'月');
const wishes=['睡到自然醒的清晨多一点','和想念的人围坐吃顿饭','第一朵花开时，记得去看','鼓起勇气，寄出那封信','把喜欢的事做得久一点','努力的日子有好消息','坐上开往大海的列车','留一个下午给自己发呆','带着好奇翻开新的一页','和老朋友一起踩落叶','天冷也有人等你回家','回头看，你已走了很远'];
const houses=['格兰芬多 · 勇气','拉文克劳 · 好奇','赫奇帕奇 · 真诚','斯莱特林 · 决心'];
const replies=['勇气也可以很小，小到只够你敲一次门。','那些看似没用的问题，会带你去很远的地方。','你为别人留的那盏灯，也照亮了自己的路。','尽管把想去的地方，郑重地写进日历里。'];
const key='midnight-uvas-2027';let custom=Array(12).fill(''),house=0;
try{let data=JSON.parse(localStorage.getItem(key));if(data&&data.w?.length===12){custom=data.w;house=data.h}}catch{}
const mainYear=2027;
let mode='home',count=0,live=0,target=0,lastPrep=0,timer,muted=false,ctx,wake,zone='',focusMonth=0;
const grapes=[],pad=n=>String(n).padStart(2,'0'),wish=i=>custom[i]||wishes[i];
let lines='';
for(let i=0;i<120;i++) lines+='<path transform="rotate('+i*3+' 250 250)" d="M250 101v'+(i%10===0?18:i%5===0?11:5)+'" stroke="#fce1a2" opacity="'+(i%5?.47:1)+'" stroke-width="'+(i%10?1:3)+'"/>';
for(let i=0;i<12;i++){
 const g=document.createElement('button'),a=(i+1)*Math.PI/6;
 g.className='grape';g.style.cssText='left:'+(43.4+39*Math.sin(a))+'%;top:'+(43.4-39*Math.cos(a))+'%;--turn:'+(Math.sin(9*i)*17)+'deg';
 g.setAttribute('aria-label',months[i]+'葡萄');g.onclick=()=>{if(mode==='home')write(i);else if(mode==='hand')step(count+1);else if(mode==='last'){finish();letter()}else if(mode==='done')letter();};
 fruit.append(g);grapes.push(g);
 lines+='<g transform="rotate('+(i*30+15)+' 250 250)" fill="#ffda87"><path d="M250 30Q252 51 260 55Q252 56 250 80Q248 56 240 55Q248 51 250 30"/><circle cx="250" cy="25" r="2.4"/><circle cx="250" cy="86" r="2.4"/></g>';
}
el('lines').innerHTML=lines;
const pop=(title,body)=>{el('inside').innerHTML='<h2>'+title+'</h2>'+body;if(!box.open)box.showModal();box.scrollTop=0};
$('.close').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box&& !box.matches(':hover'))box.close()};
const button=(id,label,css='gold')=>'<button class="'+css+'" id="'+id+'">'+label+'</button>';
bind('how',()=>pop('午夜仪式指南','<p>西班牙的跨年夜，十二声钟对应新一年的十二个月。这里把葡萄变成了可以点亮的愿望。</p><p>先点一颗葡萄，写下那个月的小事，再挑选你的霍格沃茨学院。第十二声后，猫头鹰会带回一封学院回信。</p><p>正式场从 23:59:43 起响四次预备铃，零点才点亮第一颗，此后每 3 秒一颗。请保持页面在前台，打开媒体音量。</p><small>电子葡萄就足够了。真葡萄请慢慢吃，不用追赶钟声。<br>原创魔法校园同人体验 · 非官方 · 钟声为模拟音效</small>'));
function write(i){
 focusMonth=i;
 pop('写下心愿','<select id="month" aria-label="选择月份">'+months.map((m,j)=>'<option value="'+j+'">'+m+(custom[j]?' · 已写心愿':'')+'</option>').join('')+'</select><textarea id="wish" rows="2" maxlength="16" aria-label="本月心愿"></textarea><small id="example"></small><select id="house" aria-label="回信学院">'+houses.map((h,j)=>'<option value="'+j+'">'+h+'</option>').join('')+'</select><small>选择回信学院，心愿仅保存在此浏览器。<br>留空即可使用邮局的祝福。</small>'+button('save','封存心愿'));
 const m=el('month'),w=el('wish'),h=el('house'),draft=custom.slice();m.value=i;h.value=house;
 const show=()=>{w.value=draft[m.value];w.placeholder=wishes[m.value];el('example').textContent='本月祝福 · '+wishes[m.value]};
 show();m.onchange=show;w.oninput=()=>draft[m.value]=w.value.replace(/[\r\n]/g,'').trim();
 bind('save',()=>{custom=draft;house=+h.value;focusMonth=+m.value;box.close();hint.textContent=houses[house].split(' ')[0]+' · 已封存 '+custom.filter(Boolean).length+' 个心愿';try{localStorage.setItem(key,JSON.stringify({w:custom,h:house}))}catch{hint.textContent='已暂存于当前页面，刷新后会丢失'}});
}
bind('center',()=>write(focusMonth));
function sound(pre=false){
 if(muted)return;
 try{ctx??=new(window.AudioContext||window.webkitAudioContext)();ctx.resume();let start=ctx.currentTime;
 const tone=(f,v,len,delay)=>{let o=ctx.createOscillator(),g=ctx.createGain(),s=start+delay;o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.014);g.gain.exponentialRampToValueAtTime(.0001,s+len);o.connect(g);g.connect(ctx.destination);o.start(s);o.stop(s+len+.05)};
 if(pre){tone(784,.13,.7,0);tone(1175,.07,.65,.15)}
 else [[196,.18,3.9],[394,.11,3.2],[521,.064,2.2],[799,.05,1.8],[1080,.03,1.3],[1546,.014,.8]].forEach(([f,v,l])=>tone(f,v,l,0));
 }catch{hint.textContent='此浏览器不支持钟声，可跟随画面许愿'}
}
bind('audio',()=>{muted=!muted;$('#audio use').setAttribute('href',muted?'#off':'#vol');el('audio').setAttribute('aria-label',muted?'开启钟声':'关闭钟声');if(muted)ctx?.suspend();else sound(true)});
function choose(){
 pop('选择跨年方式',button('now','即刻体验<small>四次预备铃后，自动敲响十二声钟</small>','option')+button('manual','慢慢许愿<small>每点一次亮一颗，按自己的节奏来</small>','option')+'<select id="tz" aria-label="选择跨年时区"><option value="8">北京时间 · UTC+8</option><option value="1">马德里时间 · UTC+1</option></select>'+button('wait','等到零点 · 2027')+'<small id="warn">按设备时钟同步。保持屏幕常亮、页面在前台。<br>点亮电子葡萄即可，吃葡萄请慢慢嚼。</small>');
 const check=()=>{let offset=+el('tz').value;live=Date.UTC(mainYear,0,1)-offset*36e5;zone=offset===8?'北京':'马德里';let expired=Date.now()>=live;el('wait').disabled=expired;el('wait').textContent=expired?'此时区已跨年，可选即刻体验':'等到零点 · '+zone+' 2027';};
 check();el('tz').onchange=check;
 bind('now',()=>start('demo'));bind('manual',()=>start('hand'));bind('wait',()=>{check();if(live>Date.now())start('live')});
}
function display(a,b,c){read.children[0].textContent=a;read.children[1].textContent=b;read.children[2].textContent=c}
async function keep(){try{const w=await navigator.wakeLock.request('screen');if(['demo','live'].includes(mode))wake=w;else w.release()}catch{}}
function release(){clearInterval(timer);wake?.release();wake=null}
function reset(){
 release();mode='home';read.children[1].style.fontSize='';count=0;grapes.forEach(g=>{g.className='grape';g.disabled=false});
 el('center').hidden=false;read.hidden=true;sub.textContent=defaultSub;hint.textContent=defaultHint;go.textContent='开启跨年仪式';note.textContent='写下心愿';el('go').hidden=false;$('#note svg').hidden=false;
}
function start(kind){
 box.close();reset();mode=kind;lastPrep=0;el('center').hidden=true;read.hidden=false;note.textContent='退出仪式';$('#note svg').hidden=true;
 if(kind==='hand'){sub.textContent='慢慢许愿 · 每一次轻点，点亮一个月';go.textContent='点亮一月';display('准备好了吗','0 / 12','轻点任意葡萄');hint.textContent='按自己的节奏，一颗一颗来';return}
 grapes.forEach(g=>g.disabled=true);el('go').hidden=true;
 target=kind==='live'?live:Date.now()+8000;
 try{if(!muted){ctx??=new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}}catch{}
 keep();tick();timer=setInterval(tick,60);
}
function tick(){
 let diff=target-Date.now(),demo=mode==='demo';
 if(diff>0){
 let left=Math.ceil(diff/1000),days=Math.floor(left/86400),h=Math.floor(left/3600)%24,m=Math.floor(left/60)%60,s=left%60;
 let n=(demo?[8000,6000,4000,2000]:[17000,13000,9000,5000]).filter(x=>diff<=x).length;
 if(n>lastPrep){lastPrep=n;sound(true)}
 sub.textContent=demo?'即刻体验 · 预备铃响完才开始':zone+'时间 · 2027 年 1 月 1 日 00:00';
 display(n?'预备铃 '+n+' / 4':days?'还有 '+days+' 天':'距离零点',left<60?pad(s):[h,m,s].map(pad).join(':'),n?'先别急，等第一声钟':'等待新年钟声');
 read.children[1].style.fontSize=left>=60?'calc(var(--size)*.06)':'';
 hint.textContent='请保持页面在前台，留意正式钟声';return}
 read.children[1].style.fontSize='';let n=Math.floor(-diff/3000)+1;
 if(n>12){finish();return}if(n!==count)step(n);
}
function step(n){
 count=n;sound();grapes.forEach((g,i)=>{g.classList.toggle('lit',i<n);g.classList.toggle('current',i===n-1)});
 sub.textContent='第 '+pad(n)+' 声钟 · '+houses[house];display('✦ '+pad(n)+' / 12 ✦',months[n-1],wish(n-1));burst(n);
 hint.textContent='一声钟，一颗电子葡萄。吃葡萄不用赶时间';
 if(mode==='hand'){if(n===12){mode='last';go.textContent='收取回信';hint.textContent='十二个月已点亮，收下新年的第一封信'}else go.textContent='点亮'+months[n]}
}
function finish(){
 release();if(box.open)box.close();mode='done';count=12;grapes.forEach(g=>{g.className='grape lit';g.disabled=false});
 sub.textContent='¡Feliz Año Nuevo! · 十二颗好运已送达';display('2027','新年快乐','猫头鹰带来了回信');
 go.textContent='拆开回信';el('go').hidden=false;note.textContent='再来一次';hint.textContent='把这一刻，存成明年的纪念';for(let i=0;i<6;i++)setTimeout(()=>{if(mode==='done')burst(i+1,true)},i*330);
}
bind('go',()=>{if(mode==='home')choose();else if(mode==='hand')step(count+1);else if(mode==='last'){finish();letter()}else if(mode==='done')letter()});
bind('note',()=>{if(mode==='home')write(focusMonth);else if(mode==='done')reset();else{pop('退出这次仪式？','<p>已写下的心愿会保留，本次点亮进度将清空。</p>'+button('stay','继续仪式')+button('exit','确认退出','ink'));bind('stay',()=>box.close());bind('exit',()=>{box.close();reset()})}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&['live','demo'].includes(mode)){tick();keep();if(!muted)ctx?.resume()}});
const poster=new Image();poster.src='portrait.webp';
async function letter(){
 pop('来自午夜的回信','<img id="card" alt="十二个月的心愿卡">'+'<a id="download" class="gold" download="2027-午夜魔法回信.png">保存回信图片</a>'+'<small>含你的心愿，分享前请检查。手机也可长按图片保存。</small>');
 let card=el('card');await Promise.all([poster.decode(),el('owl').decode(),document.fonts.ready]);
 let c=document.createElement('canvas');c.width=1080;c.height=1440;let p=c.getContext('2d');
 p.drawImage(poster,0,0,1080,1440);p.fillStyle='#071432ce';p.fillRect(72,72,936,1296);p.strokeStyle='#edcb85';p.lineWidth=3;p.strokeRect(85,85,910,1270);
 function line(txt,y,sz,color='#ffe3a0',x=540,align='center',font='serif',max=850){p.fillStyle=color;p.font=sz+'px '+font;p.textAlign=align;p.fillText(txt,x,y,max)}
 p.drawImage(el('owl'),450,110,180,180);line('2 0 2 7    ·    午夜魔法邮局',342,36);line(houses[house],424,56);line(replies[house],487,33,'#fff3d7');
 months.forEach((m,i)=>{line(m,570+55*i,31,'#edc573',185,'left');line(wish(i),570+55*i,34,'#fff8e4',333,'left','sans-serif',585)});
 line('✦   F E L I Z   A Ñ O   N U E V O   ✦',1285,29);card.src=c.toDataURL('image/png');const link=el('download');if(link){link.href=card.src;c.toBlob(blob=>{if(blob&&link.isConnected){const url=URL.createObjectURL(blob);link.href=url;box.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})}})}
}
const canvas=el('sky'),pen=canvas.getContext('2d');let W,H,particles=[],stars=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()*6,Math.random()*1.6+.4]),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight}resize();addEventListener('resize',resize);
function burst(i,large=false){if(reduced)return;let x=W*(i%2?.18:.82),y=H*(.14+.24*Math.random());for(let j=0;j<65;j++){let a=Math.random()*6.28,v=Math.random()*2.4+.6;particles.push([x,y,Math.cos(a)*v,Math.sin(a)*v,1,large?1.55:1])}}
function frame(t){pen.clearRect(0,0,W,H);pen.fillStyle='#fff1b2';for(const [x,y,f,r] of stars){pen.globalAlpha=.43+.39*Math.sin(t*.001+f);pen.beginPath();pen.arc(x*W,(y*H+t*.005*r)%H,r,0,7);pen.fill()}
 particles=particles.filter(b=>b[4]>0);for(const b of particles){pen.globalAlpha=b[4];pen.fillRect(b[0],b[1],2,2);b[0]+=b[2]*b[5];b[1]+=b[3]*b[5];b[3]+=.031;b[4]-=.012}if(!reduced)requestAnimationFrame(frame)}frame(0);
