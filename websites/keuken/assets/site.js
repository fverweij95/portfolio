'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const id='nerfwerk.ontwerpen.v1';
const styles=[
 ['walnoot','Zacht noten','Noten, kalk & messing','Notenhouten wand met een licht kookeiland en vier krukken',0,0],
 ['kalk','Ochtendlicht','Zand, kalk & messing','Lichte keuken met een marmerpatroon en een eiland met drie zitplaatsen',1,0],
 ['steen','Donkere lijn','Eiken, terrazzo & grafiet','Donker hout rondom een grijs gespikkeld eiland met witte stoelen',2,1]
];
const names=['Recht','Hoek','Eiland'],fronts=['Noten','Zandlak','Gerookt eiken','Saliegroen'],tops=['Kalkcomposiet','Terrazzo','Basaltkeramiek'];
const frontColors=['#815338','#c9b8a0','#523e31','#7a856f'],topColors=['#e6ddca','#b3aca3','#5d5e59'];
const list=['Meet alle wanden op vloer-, blad- en ooghoogte.','Noteer vensterbanken en de draairichting van deuren.','Markeer water, afvoer, ventilatie en stroompunten.','Controleer de loopruimte met geopende laden.','Leg de maten van de apparatuur naast je tekening.'];
const euros=n=>'€ '+n.toLocaleString('nl-NL'), fresh=()=>({l:2,w:360,f:0,t:0,a:false});
const blank=()=>({draft:fresh(),items:[],stars:[],ticks:[],picks:[],editing:0,next:1});
const range=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
const valid=x=>x&&range(x.l,2)&&range(x.w,540,240)&&x.w%30===0&&range(x.f,3)&&range(x.t,2)&&typeof x.a==='boolean';
const validList=(a,m)=>Array.isArray(a)&&a.length<=m&&new Set(a).size===a.length&&a.every(i=>range(i,m-1));
const pick=x=>({l:x.l,w:x.w,f:x.f,t:x.t,a:x.a});
let state=blank(),image=0,timer;
const note=t=>{clearTimeout(timer);$('#status').textContent=t;timer=setTimeout(()=>$('#status').textContent='',4200)};
function store(){try{localStorage.setItem(id,JSON.stringify(state));return true}catch{$('#storage').textContent='Opslag is hier niet beschikbaar. Download je overzicht voor je afsluit.';return false}}
try{
 const z=JSON.parse(localStorage.getItem(id));
 if(z){
 if(!valid(z.draft)||!validList(z.stars,3)||!validList(z.ticks,5)||!range(z.next,999999,1)||!Array.isArray(z.items)||z.items.length>8||!z.items.every(a=>valid(a)&&range(a.n,z.next-1,1))||new Set(z.items.map(v=>v.n)).size!==z.items.length||!Array.isArray(z.picks)||z.picks.length>3||new Set(z.picks).size!==z.picks.length||!z.picks.every(p=>z.items.some(r=>r.n===p))||!(z.editing===0||z.items.some(a=>a.n===z.editing)))throw Error();
 state=z;
 }
}catch{$('#storage').textContent='De lokale gegevens konden niet worden gelezen. Je kunt opnieuw beginnen of een overzicht downloaden.'}
function quote(x){
 const length=x.w+[0,180,210][x.l],base=4800+[0,1450,2950][x.l],
 modules=length/30*[790,610,870,650][x.f],surface=length/30*[220,290,340][x.t]+(x.l===2?820:0), appliances=x.a?3600:0;
 return {length,base,modules,surface,appliances,total:base+modules+surface+appliances};
}
function node(tag,text){let e=document.createElement(tag);e.textContent=text;return e}
function action(txt,fn){let b=node('button',txt);b.onclick=fn;return b}
function toggle(a,n){if(a.includes(n))a.splice(a.indexOf(n),1);else a.push(n)}
function photo(i){
 image=(i+styles.length)%styles.length;
 let v=styles[image];$('#foto').src='assets/'+v[0]+'.jpg';$('#foto').alt=v[3];
 $('#titel').textContent=v[1];$('#nummer').textContent='0'+(image+1)+' / 03';$('#materiaal').textContent=v[2];$('.palette').className='palette p'+image;
 const saved=state.stars.includes(image);$('#favoriet').setAttribute('aria-pressed',String(saved));
 $('#favoriet').setAttribute('aria-label',saved?'Sfeerbeeld uit map halen':'Sfeerbeeld bewaren');
}
function applyStyle(i){state.draft.f=styles[i][4];state.draft.t=styles[i][5];refresh();store();location.hash='ontwerp';note(styles[i][1]+' toegepast op je tekening.')}
$('#vooruit').onclick=()=>photo(image+1);$('#terug').onclick=()=>photo(image-1);
$('#favoriet').onclick=()=>{toggle(state.stars,image);photo(image);renderList();if(store())note(state.stars.includes(image)?'Sfeerbeeld bewaard in Mijn map.':'Sfeerbeeld verwijderd.')};
$('#gebruik').onclick=()=>applyStyle(image);
function draw(x){
 const svg=$('#drawing');svg.replaceChildren();
 const scale=Math.min(524/x.w,310/[140,240,255][x.l]),left=(650-x.w*scale)/2,top=[170,83,74][x.l];
 const colour=topColors[x.t],wood=frontColors[x.f];
 function mark(tag,attrs,s=''){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));e.textContent=s;svg.append(e)}
 function rect(x,y,w,h,fill,border='#374538'){mark('rect',{x:left+x*scale,y:top+y*scale,width:w*scale,height:h*scale,fill,stroke:border,'stroke-width':1.5,rx:1})}
 function text(x,y,s){mark('text',{x:left+x*scale,y:top+y*scale,fill:'#2b392c','font-size':19,'text-anchor':'middle'},s)}
 function point(x,y,w){mark('circle',{cx:left+x*scale,cy:top+y*scale,r:w*scale,fill:'none',stroke:'#18251b','stroke-width':1.5})}
 function block(x,y,w,h,side=false){
 rect(x,y,w,h,colour);let count=Math.ceil((side?h:w)/60);
 for(let j=0;j<count;j++){let delta=j*60,size=Math.min(60,(side?h:w)-delta);side?rect(x,y+delta,6,size,wood):rect(x+delta,y+h-6,size,6,wood)}
 }
 mark('title',{},'Bovenaanzicht, '+names[x.l]+', wand '+x.w+' cm');
 block(0,0,x.w,60);rect(21,10,52,34,'#f9f8f2');point(59,25,3);
 rect(8,0,8,2,wood);
 let stove=x.w-(x.l===1?138:81);
 rect(stove,9,59,39,'#b5b7ac');
 for(const a of [stove+15,stove+43])for(const b of [20,37])point(a,b,6);
 const end=left+x.w*scale;
 mark('path',{d:'M'+left+' '+(top-21)+'h'+(end-left)+'m0 -5v10M'+left+' '+(top-26)+'v10',stroke:'#344833'});
 text(x.w/2,-33/scale,x.w+' cm');
 if(x.l===1){block(x.w-60,60,60,180,true);text(x.w-118,154,'+ 180 cm')}
 if(x.l===2){block((x.w-210)/2,165,210,90);text(x.w/2,115,'105 cm vrij');text(x.w/2,255+28/scale,'210 × 90 cm')}
 if(x.l===0)text(x.w/2,60+38/scale,'60 cm diep');
 svg.setAttribute('aria-label',names[x.l]+' met wand van '+x.w+' cm, '+fronts[x.f]+' en '+tops[x.t])
}
function refresh(){
 let x=state.draft,q=quote(x);
 $('#edit').textContent=state.editing?'Ontwerp '+state.editing+' bewerken':'Nieuw ontwerp';
 $('#copy').hidden=!state.editing;$('#save').textContent=state.editing?'Wijziging bewaren':'Ontwerp bewaren';
 $$('[data-form]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===x.l)));
 $('#cm').value=x.w;$('#breed').textContent=x.w+' cm';$('#front').selectedIndex=x.f;$('#topsel').selectedIndex=x.t;$('#equipment').checked=x.a;
 $('#footprint').textContent=names[x.l]+' · '+q.length+' cm totaal';$('#surface').textContent=fronts[x.f]+' / '+tops[x.t];
 $('#advice').textContent=['Alle functies liggen op één lijn. Houd ruimte tussen spoelbak en kookplaat.','De hoek voegt 180 cm toe. De zijwand is inclusief de hoek 240 cm lang.','Vast eiland van 210 × 90 cm. Reken voor de getekende rechthoek op 255 cm diepte plus loopruimte eromheen.'][x.l];
 $('#euro').textContent=euros(q.total);
 $('#costs').textContent='Basis en montage '+euros(q.base)+' · Kasten '+euros(q.modules)+' · Blad '+euros(q.surface)+' · Apparatuur '+euros(q.appliances)+'.';
 draw(x);
}
$$('[data-form]').forEach((b,i)=>b.onclick=()=>{state.draft.l=i;refresh();store()});
for(const k of ['cm','front','topsel','equipment'])$('#'+k).oninput=()=>{
 let d={l:state.draft.l,w:Number($('#cm').value),f:$('#front').selectedIndex,t:$('#topsel').selectedIndex,a:$('#equipment').checked};if(valid(d)){state.draft=d;refresh();store()}
};
function add(asCopy){
 if(asCopy||!state.editing){
 if(state.items.length>=8||state.next>=999999){note('Je map is vol. Verwijder eerst een versie.');return}
 state.editing=state.next++;state.items.push({n:state.editing,...pick(state.draft)});
 if(state.picks.length<3)state.picks.push(state.editing)
 }else Object.assign(state.items.find(y=>y.n===state.editing),pick(state.draft));
 renderList();refresh();if(store())note('Ontwerp '+state.editing+' bewaard in Mijn map.')
}
$('#save').onclick=()=>add(false);$('#copy').onclick=()=>add(true);
$('#new').onclick=()=>{state.editing=0;state.draft=fresh();refresh();store()};
function compare(){
 const el=$('#compare');el.replaceChildren();let xs=state.items.filter(x=>state.picks.includes(x.n));if(xs.length<2)return;
 let low=Math.min(...xs.map(x=>quote(x).total));let table=node('table','');table.setAttribute('aria-label','Gekozen ontwerpen vergelijken');
 for(const [name,get] of [['Vergelijking',x=>'Plan '+x.n],['Vorm',x=>names[x.l]],['Wand',x=>x.w+' cm'],['Front',x=>fronts[x.f]],['Blad',x=>tops[x.t]],['Apparatuur',x=>x.a?'Ja':'Nee'],['Richtprijs',x=>euros(quote(x).total)],['Verschil',x=>quote(x).total===low?'Laagste prijs':'+ '+euros(quote(x).total-low)]]){
 const row=node('tr','');row.append(node('th',name));xs.forEach(x=>row.append(node(name==='Vergelijking'?'th':'td',get(x))));table.append(row)
 }el.append(table)
}
function renderList(){
 $('#aantal').textContent=state.items.length+state.stars.length;
 const fav=$('#favorites'),saved=$('#saved');fav.replaceChildren();saved.replaceChildren();
 for(const i of state.stars){let a=node('article','');a.className='fav';let im=node('img','');im.src='assets/'+styles[i][0]+'.jpg';im.alt=styles[i][3];let bar=node('div','');bar.className='actions';
 bar.append(action('Toepassen',()=>applyStyle(i)),action('Verwijder',()=>{toggle(state.stars,i);store();photo(image);renderList()}));a.append(im,node('h3',styles[i][1]),bar);fav.append(a)}
 if(!state.items.length)saved.append(node('p','Bewaar je eerste ontwerp in de keukenplanner.'))
 for(let x of state.items){
 let a=node('article','');a.className='unit';let bar=node('div','');bar.className='actions';
 a.append(node('h3','Plan '+x.n+' · '+euros(quote(x).total)),node('p',names[x.l]+' · '+x.w+' cm · '+fronts[x.f]+' · '+tops[x.t]+(x.a?' · met set':' · zonder set')));
 bar.append(action('Bewerk',()=>{state.draft=pick(x);state.editing=x.n;store();refresh();location.hash='ontwerp'}),
 action('Verwijder',()=>{state.items=state.items.filter(y=>y!==x);state.picks=state.picks.filter(n=>n!==x.n);if(state.editing===x.n){state.editing=0;state.draft=fresh()}store();refresh();renderList();note('Plan '+x.n+' verwijderd.')}));
 const label=node('label',''),c=node('input','');c.type='checkbox';c.checked=state.picks.includes(x.n);c.onchange=()=>{if(c.checked&&state.picks.length===3){c.checked=false;note('Kies maximaal drie ontwerpen.');return}toggle(state.picks,x.n);store();compare()};
 label.append(c,'Vergelijk plan '+x.n);a.append(bar,label);saved.append(a)
 }compare();
}
function progress(){$('#progress').value=state.ticks.length;$('#done').textContent=state.ticks.length+' van 5 gecontroleerd'}
list.forEach((v,i)=>{const label=node('label',''),box=node('input','');box.type='checkbox';box.checked=state.ticks.includes(i);box.onchange=()=>{toggle(state.ticks,i);store();progress()};label.append(box,v);$('#checks').append(label)});
function download(name,mime,contents){const e=node('a','');e.download=name;e.href=URL.createObjectURL(new Blob([contents],{type:mime}));document.body.append(e);e.click();e.remove();setTimeout(()=>URL.revokeObjectURL(e.href),15000)}
$('#vector').onclick=()=>download('nerfwerk-plan.svg','image/svg+xml',new XMLSerializer().serializeToString($('#drawing')));
$('#brief').onclick=()=>{
 const one=x=>[names[x.l],x.w+' cm wand',fronts[x.f],tops[x.t],x.a?'Met apparatuur':'Zonder apparatuur',euros(quote(x).total)].join(' / ');
 download('nerfwerk-overzicht.txt','text/plain;charset=utf-8',['NERFWERK  |  PRIVÉSTUDIE','Actueel concept · '+one(state.draft),'',...state.items.map(x=>'Plan '+x.n+' · '+one(x)),'','Sfeerbeelden',...state.stars.map(i=>styles[i][1]),'','Meetwijzer',...list.map((v,i)=>(state.ticks.includes(i)?'[x] ':'[ ] ')+v),'','Fictieve richtprijzen inclusief btw en montage. Exclusief transport en bouwkundig werk. Geen offerte.'].join('\r\n'))
};
$('#clear').onclick=()=>$('#ask').showModal();$('#cancel').onclick=()=>$('#ask').close();
$('#wipe').onclick=()=>{let ok=true;try{localStorage.removeItem(id)}catch{ok=false}state=blank();photo(0);refresh();renderList();$$('#checks input').forEach(e=>e.checked=false);progress();$('#ask').close();note(ok?'Lokale map en meetlijst gewist.':'Scherm gewist. Controleer je browseropslag.')};
photo(0);refresh();renderList();progress();