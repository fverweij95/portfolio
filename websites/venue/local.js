'use strict';
const key='cortevallina.planner.v1';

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

const src=load(),fields=['season','menu','sound','table','rain','time','drink'];
function clean(x){const obj={count:bounded(x?.count,20,120,72)};fields.forEach((f,i)=>obj[f]=bounded(x?.[f],0,by(f).options.length-1,[1,1,1,0,0,1,1][i]));return obj}
const plan={...clean(src),english:src.english===true,copies:[0,1].map(i=>src.copies?.[i]?.count?clean(src.copies[i]):null)};
const t=(a,b)=>plan.english?b:a,euro=n=>n.toLocaleString(t('it-IT','en-IE'),{style:'currency',currency:'EUR',maximumFractionDigits:0});
const change=all('[data-en]').map(e=>[e,e.textContent]);
const ask=by('erase').dataset.ask,alt=$('.invitation img').alt,title=document.title,description=$('meta[name=description]').content;
function lang(en){
 plan.english=en;document.documentElement.lang=t('it','en');
 document.title=t(title,'Corte Vallina — A Tuscan wedding venue and budget planner');
 $('meta[name=description]').content=t(description,'Explore the villa, choose your menu and tables, and compare two wedding plans in the Tuscan hills.');
 by('erase').dataset.ask=t(ask,'Delete both plans and all preferences?');$('.invitation img').alt=t(alt,'Engraving of the villa framed by cypress trees and a gravel drive');
 change.forEach(([e,v])=>e.textContent=t(v,e.dataset.en));by('en').setAttribute('aria-pressed',String(en));by('it').setAttribute('aria-pressed',String(!en));refresh()
}
function restore(){by('count').value=plan.count;fields.forEach(f=>by(f).selectedIndex=plan[f])}
const menu=x=>[98,132,158][x.menu],rent=x=>[3600,5100,6700][x.season],sound=x=>[0,950,1800][x.sound],sum=x=>rent(x)+menu(x)*x.count+sound(x);
const food=x=>[t('Ravioli di ricotta, verdure al forno, sorbetto al limone.','Ricotta ravioli, roast vegetables, lemon sorbet.'),t('Pici al ragù, arrosto al rosmarino, torta di mandorle.','Hand-rolled pasta with ragù, rosemary roast, almond cake.'),t('Risotto agli agrumi, branzino, semifreddo ai fichi.','Citrus risotto, sea bass, iced fig parfait.')][x.menu];
function rows(node,items){node.replaceChildren(...items.map(([a,b])=>{const row=el('div');row.append(el('span',a),el('span',b));return row}))}
function seats(x){const total=Math.ceil(x.count/(x.table?12:8));return Array.from({length:total},(_,i)=>Math.floor(x.count/total)+(i<x.count%total?1:0))}
const fits=x=>!x.rain||x.count<=96;

function capacity(x){return !fits(x)?t('La limonaia è troppo piccola. Riduci a 96 ospiti o scegli l’esterno.','The orangery is too small. Reduce to 96 guests or plan outdoors.'):t('Posti disponibili dopo la disposizione','Seats left at the venue')+' · '+((x.rain?96:120)-x.count)}
function schedule(x){const a=900+x.time*60,b=a+45,c=b+60+x.drink*30,inside=t('Limonaia','Orangery');
 return [[clock(a),t('Rito','Ceremony')+' · '+(x.rain?inside:t('Giardino','Garden'))],[clock(b),t('Aperitivo','Drinks')+' · '+(x.rain?t('Loggia coperta','Covered loggia'):t('Terrazza','Terrace'))],[clock(c),t('Cena','Dinner')+' · '+(x.rain?inside:t('Corte','Courtyard'))],[clock(c+135),t('Ballo','Dancing')+' · '+inside],['23:30',t('Saluti','Farewell')]]}
const option=(x,f)=>by(f).options[x[f]].textContent;
const short=x=>x.count+t(' ospiti',' guests')+' · '+option(x,'season')+' · '+option(x,'menu')+' · '+euro(sum(x));
function refresh(){
 const ok=by('count').validity.valid;if(ok)plan.count=Number(by('count').value);
 fields.forEach(f=>plan[f]=by(f).selectedIndex);save(plan);
 const error=t('Indica da 20 a 120 ospiti, senza decimali.','Enter 20 to 120 guests in whole numbers.');
 for(const id of ['saveA','saveB','export'])by(id).disabled=!ok||!fits(plan);
 if(ok)rows(by('bill'),[[t('Villa','Venue'),euro(rent(plan))],[plan.count+' × '+euro(menu(plan)),euro(menu(plan)*plan.count)],[t('Musica','Music'),euro(sound(plan))],[t('Totale','Total'),euro(sum(plan))]]);
 else by('bill').textContent=error;
 if(ok&&!fits(plan))by('bill').append(el('p',capacity(plan)));
 by('dish').textContent=food(plan);
 by('capacity').textContent=ok?capacity(plan):error;
 const allowed=ok&&fits(plan);const list=seats(plan);by('tableView').replaceChildren(...(allowed?list.map(n=>el('span',n,plan.table?'long':'')):[]));by('numbers').textContent=allowed?list.length+t(' tavoli. Ospiti per tavolo　',' tables. Guests per table　')+list.join(' · '):'';
 if(allowed)rows(by('timeline'),schedule(plan));else by('timeline').textContent=ok?capacity(plan):error;
 const s=by('saved');s.replaceChildren();plan.copies.forEach((x,i)=>{if(!x)return;const letter='AB'[i],box=el('article');
 box.append(el('p',letter+'　'+short(x)),action(t('Apri ','Open ')+letter,()=>{Object.assign(plan,clean(x));restore();refresh();by('count').focus()}),action(t('Elimina ','Delete ')+letter,()=>{plan.copies[i]=null;refresh();by('saveA').focus()}));s.append(box)});
 const [a,b]=plan.copies;by('diff').textContent=a&&b?t('Differenza B − A　','Difference B − A　')+euro(sum(b)-sum(a)):''
}
function report(x){return [short(x),food(x),t('Villa','Venue')+' '+euro(rent(x)),t('Cena','Dinner')+' '+euro(menu(x)*x.count),t('Musica','Music')+' · '+option(x,'sound')+' '+euro(sound(x)),option(x,'rain'),option(x,'table')+' / '+seats(x).join(', '),capacity(x),...schedule(x).map(a=>a.join('  '))]}
by('it').onclick=()=>lang(false);by('en').onclick=()=>lang(true);by('count').oninput=refresh;fields.forEach(f=>by(f).onchange=refresh);
['saveA','saveB'].forEach((id,i)=>by(id).onclick=()=>{plan.copies[i]=clean(plan);refresh();notice(t('Salvato ','Saved ')+'AB'[i])});
by('export').onclick=()=>download('corte-vallina.txt',['CORTE VALLINA',...report(plan),...plan.copies.flatMap((x,i)=>x?['','AB'[i],...report(x)]:[]),by('diff').textContent,$('#conto p').textContent,$('footer p').textContent]);
restore();lang(plan.english)
