'use strict';
const key='lijnwerf.planner.v1';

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

const names=['De tuingevel','Van buiten naar binnen','Het lamellenritme','Langs de vijver','Geolied eiken','Travertin','Zwart staal','Linnen','Geborsteld brons','Mosgroen glas'],ids=names.map((_,i)=>i);
const files=['court','porch','ribs','bank'],alts=[by('photo').alt,'Pui met doorzicht naar de zithoek','Houten lamellen en horizontale steenband in strijklicht','Zijaanzicht van het huis vanaf het water'];
const rates=[1950,2430,3050],labels=['Puur','Verfijnd','Maatwerk'],money=n=>n.toLocaleString('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0});
function read(x){return {area:bounded(x?.area,50,450,140),level:bounded(x?.level,0,2,1),board:unique(x?.board,ids)}}
const initial=load(), state={...read(initial),shot:bounded(initial.shot,0,3,0),plans:['a','b'].map((_,i)=>initial.plans?.[i]?.area?read(initial.plans[i]):null)};
const cost=x=>x.area*rates[x.level],range=x=>money(Math.round(cost(x)*.87))+' – '+money(Math.round(cost(x)*1.13));
const summary=x=>x.area+' m² · '+labels[x.level]+' · '+range(x);
const selections=x=>x.board.map(n=>names[n]).join(', ')||'Geen selectie';
function turn(step){state.shot=(state.shot+step+4)%4;save(state);show()}
function pin(n){if(state.board.includes(n))state.board=state.board.filter(i=>i!==n);else state.board.push(n);save(state);show();notice(names[n]+(state.board.includes(n)?' toegevoegd':' verwijderd'))}
function tile(n,remove=false){
 const has=state.board.includes(n),btn=action('',()=>{pin(n);const id=remove?'board':'samples';(by(id).querySelectorAll('button')[remove?0:n-4]||$('#bord a')).focus({preventScroll:true})},'tile');
 let sw=el(n<4?'img':'span','','chip c'+n);
 if(n<4){sw.src=files[n]+'.webp';sw.alt=alts[n]}
 btn.append(sw,el('span',(remove?'− ':has?'✓ ':'+ ')+names[n]));
 if(!remove)btn.setAttribute('aria-pressed',String(has));else btn.setAttribute('aria-label','Verwijder '+names[n]);
 return btn
}
function show(){
 const n=state.shot;by('photo').srcset=n?'':'court-s.webp 840w, court.webp 1700w';by('photo').src=files[n]+'.webp';by('photo').alt=alts[n];by('shot').textContent='0'+(n+1)+' / 04　 '+names[n];
 by('pin').setAttribute('aria-pressed',String(state.board.includes(n)));by('amount').textContent=state.board.length;
 by('samples').replaceChildren(...ids.slice(4).map(n=>tile(n)));
 by('board').replaceChildren(...(state.board.length?state.board.map(n=>tile(n,true)):[el('p','Nog geen selectie. Bewaar een gevelbeeld met het lintje of kies een staal uit de bibliotheek.')]));
}
function inputs(){by('area').value=state.area;by('level').value=state.level;update()}
function update(){
 const ok=by('area').validity.valid;for(const id of ['a','b','export'])by(id).disabled=!ok;
 if(!ok){by('sum').textContent='Vul 50 t/m 450 hele m² in.';return}
 state.area=Number(by('area').value);state.level=Number(by('level').value);by('sum').textContent=range(state);save(state)
}
function versions(){
 const box=by('versions');box.replaceChildren();
 state.plans.forEach((v,i)=>{if(!v)return;const item=el('article'),letter='AB'[i],links=el('div','','row');
 links.append(action('Herstel '+letter,()=>{Object.assign(state,read(v));inputs();show();notice('Plan '+letter+' en moodboard hersteld');by('area').focus()},'textlink'),action('Wis '+letter,()=>{state.plans[i]=null;save(state);versions();by('a').focus()},'textlink'));
 item.append(el('strong',letter+'　 '+summary(v)),el('p',selections(v)),links);box.append(item)});
 const [a,b]=state.plans;by('delta').textContent=a&&b?'Verschil middenraming B t.o.v. A　'+money(cost(b)-cost(a)):''
}
by('prev').onclick=()=>turn(-1);by('next').onclick=()=>turn(1);by('pin').onclick=()=>pin(state.shot);
by('area').oninput=by('level').onchange=update;
['a','b'].forEach((id,i)=>by(id).onclick=()=>{state.plans[i]=read(state);save(state);versions();notice('Plan '+id.toUpperCase()+' bewaard')});
by('export').onclick=()=>download('lijnwerf-schetsplan.txt',['LIJNWERF / Hofhuis Luwte','Actueel',summary(state),selections(state),...state.plans.flatMap((v,i)=>v?['','Plan '+'AB'[i],summary(v),selections(v)]:[]),by('delta').textContent,'', 'Raming per m² '+rates.map((r,i)=>labels[i]+' '+money(r)).join(' / ')+', marge ±13%.',$('.fine').textContent]);
show();versions();if(Object.hasOwn(initial,'area'))inputs();else{by('level').value=state.level;by('sum').textContent=range(state)}
