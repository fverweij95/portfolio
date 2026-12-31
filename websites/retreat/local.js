'use strict';
const key='neriva.planner.v1';

const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const by=id=>document.getElementById(id);
const valid=(v,set,d)=>set.includes(v)?v:d;
const bounded=(v,min,max,d)=>Number.isInteger(v)&&v>=min&&v<=max?v:d;
const unique=(v,allowed)=>Array.isArray(v)?[...new Set(v.filter(x=>allowed.includes(x)))]:[];
const missing=()=>{by('volatile').hidden=false};
function load(){try{const v=JSON.parse(localStorage.getItem(key));if(v&&typeof v==='object'&&!Array.isArray(v))return v}catch{missing()}return {}}
let hydrating=true;queueMicrotask(()=>hydrating=false);
function save(value){if(hydrating)return;try{localStorage.setItem(key,JSON.stringify(value))}catch{missing()}}
function clearData(){try{localStorage.removeItem(key)}catch{missing()}location.reload()}
let noteTimeout;
function notice(message){by('notice').textContent=message;clearTimeout(noteTimeout);noteTimeout=setTimeout(()=>by('notice').textContent='',2400)}
function el(tag,txt='',cls=''){let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function action(txt,fn,cls=''){const e=el('button',txt,cls);e.type='button';e.addEventListener('click',fn);return e}
function download(name,lines){const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'}));let a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)}
const clock=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
by('erase').addEventListener('click',()=>{if(confirm(by('erase').dataset.ask))clearData()});

const entries=[
 ['Mineral pool',35,'Water','Follow the sunny edge of the arcade or float in the shaded end.'],
 ['Terrace stretch',25,'Movement','A gentle standing sequence in the open air, with room to move at your own speed.'],
 ['Reading alcove',45,'Rest','Settle on a linen daybed with a short essay from the house library.'],
 ['Cedar room',15,'Warmth','A quiet cedar-lined space with benches at two levels and a view of the courtyard.'],
 ['Garden tea',30,'Table','Choose a pot of mountain herbs or a cool citrus infusion under the trees.'],
 ['Stone walk',20,'Movement','Trace a short loop beneath the arches, past the water and back to the garden.']
];
const ids=entries.map((_,i)=>i),src=load(),prefs={liked:unique(src.liked,ids),order:unique(src.order,ids),start:bounded(src.start,0,7,1),end:bounded(src.end,0,6,6),space:bounded(src.space,0,2,0),minutes:bounded(src.minutes,0,999999,0)};
let filtered=false,scene=0;
const vistas=[['tide','The mineral pool',by('vista').alt],['stone','At the waterline','Polished stone pool surround and handrail in filtered light'],['rest','The quiet terrace','A linen lounger at the far edge of the arcade']];
function picture(n){scene=(scene+3+n)%3;const [file,title,alt]=vistas[scene],v=by('vista');v.removeAttribute('srcset');v.src=file+'.webp';v.alt=alt;if(!scene)v.srcset='tide-s.webp 840w,tide.webp 1920w';by('view').textContent='0'+(scene+1)+'　 '+title}
by('prev').onclick=()=>picture(-1);by('next').onclick=()=>picture(1);
function toggle(k,i){prefs[k]=prefs[k].includes(i)?prefs[k].filter(n=>n!==i):prefs[k].concat(i)}
function button(sign,label,fn,cls){const b=action(sign,fn,cls);b.setAttribute('aria-label',label);b.title=label;return b}
function menu(){
 const box=by('menu');box.replaceChildren();by('only').textContent=(filtered?'Show all rituals':'Show saved rituals')+' ('+prefs.liked.length+')';by('only').setAttribute('aria-pressed',String(filtered));
 if(filtered&&!prefs.liked.length)box.append(el('p','Tap a heart to keep a ritual here.'));
 entries.forEach(([name,duration,kind,desc],i)=>{
 if(filtered&&!prefs.liked.includes(i))return;
 const item=el('article','','entry'),left=el('div'),tools=el('div');left.append(el('small',kind+'　 /　 '+duration+' min'),el('h3',name),el('p',desc));
 for(const k of ['liked','order']){
 const active=prefs[k].includes(i),id=k+i;
 const btn=button(k==='liked'?(active?'♥':'♡'):(active?'−':'+'),(k==='liked'?'Favourite ':'Include in my programme · ')+name,()=>{toggle(k,i);render();(by(id)||by('only')).focus({preventScroll:true});notice((active?'Removed ':'Added ')+name.toLowerCase()+(k==='liked'?' · saved collection':' · programme'))},'round'+(active?' chosen':''));
 btn.setAttribute('aria-pressed',String(active));btn.id=id;tools.append(btn)
 }
 item.append(left,tools);box.append(item)
 })
}
function timeline(){
 let time=(9+prefs.start)*60;const finish=(12+prefs.end)*60;
 let rows=prefs.order.map((n,i)=>{const [title,min]=entries[n];if(i)time+=10*(1+prefs.space);const begin=time;time+=min;return [clock(begin)+' – '+clock(time),title]});
 const left=finish-time,valid=rows.length>0&&left>=0;
 return {rows,valid,message:!rows.length?'Add a ritual to start your programme.':left<0?'Over by '+(-left)+' min. Extend the visit, shorten a gap or remove a ritual.':clock(time)+' finish · '+left+' min left before departure.'}
}
function render(){
 menu();by('count').textContent=prefs.order.length;
 const {rows,valid,message}=timeline(),box=by('schedule');box.replaceChildren();
 rows.forEach(([time,name],i)=>{
 const line=el('div','','clock'),txt=el('div'),links=el('div','','row');txt.append(el('small',time),el('h3',name));
 [-1,1,0].forEach(d=>{
 const btn=button(d===-1?'↑':d?'↓':'×',(d===-1?'Move earlier · ':d?'Move later · ':'Remove ')+name,()=>{
 const [n]=prefs.order.splice(i,1);if(d)prefs.order.splice(i+d,0,n);render();const e=by('move'+(i+d)+'x'+d);(e&&!e.disabled?e:by('move'+(i+d)+'x0')||by('start')).focus({preventScroll:true})
 });btn.disabled=i+d<0||i+d>=rows.length;btn.id='move'+i+'x'+d;links.append(btn)
 });line.append(txt,links);box.append(line)
 });
 by('result').textContent=message;by('export').disabled=!valid;save(prefs)
}
by('only').onclick=()=>{filtered=!filtered;menu()};
for(const [id,pair] of [['drift',[0,2]],['ground',[1,4]]])by(id).onclick=()=>{prefs.order=unique([...prefs.order,...pair],ids);render();notice(prefs.order.length+' rituals in your programme')};
for(const id of ['start','end','space']){const f=by(id);f.selectedIndex=prefs[id];f.onchange=()=>{prefs[id]=f.selectedIndex;render()}};
by('export').onclick=()=>download('neriva-day.txt',['NERIVA / MY PROGRAMME',clock((9+prefs.start)*60)+' arrival · leave by '+clock((12+prefs.end)*60),'Allow '+(prefs.space+1)*10+' min between rituals.','',...timeline().rows.map(r=>r.join('   ')),timeline().message,'','Saved rituals',...prefs.liked.map(n=>entries[n][0]),'',by('completed').textContent,$('footer p').textContent]);
let left=60000,token=0,deadline=0;
function paint(){
 const sec=Math.ceil(left/1000);by('remaining').textContent=clock(sec);by('arc').setAttribute('stroke-dashoffset',String(609.47*(1-left/60000)));
 by('begin').textContent=token?'Pause':left===60000?'Start':left===0?'Again':'Resume'
}
function completed(){by('completed').textContent='Quiet minutes completed on this device · '+prefs.minutes}
function tick(){left=Math.max(0,deadline-performance.now());if(!left){clearInterval(token);token=0;prefs.minutes=Math.min(999999,prefs.minutes+1);save(prefs);completed()}paint()}
by('begin').onclick=()=>{if(token){tick();clearInterval(token);token=0}else{if(!left)left=60000;deadline=performance.now()+left;token=setInterval(tick,120)}paint()};
by('rewind').onclick=()=>{clearInterval(token);token=0;left=60000;paint()};completed();render()
