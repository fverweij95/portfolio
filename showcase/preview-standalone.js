'use strict';
const d=document;
const host=d.querySelector('#demo');
const euro=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
const money=n=>euro.format(n);
const q=id=>d.getElementById(id);
function el(tag,attrs={},children=[]){const x=d.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')x.className=v;else if(k==='text')x.textContent=v;else x.setAttribute(k,v)}x.append(...children);return x}
const lab=(s,c)=>el('label',{},[s,c]),opt=(s,v=s)=>el('option',{value:v,text:s}),slide=(id,list)=>el('select',{id},list.map(v=>Array.isArray(v)?opt(...v):opt(v)));
const inp=(id,type,props={})=>el('input',{id,type,...props});
const form=(children)=>el('form',{class:'row'},children);
const btn=(s,extra={})=>el('button',{type:'button',text:s,...extra});
const out=()=>el('output',{class:'status','aria-live':'polite'});
const sec=(children)=>el('section',{},children);
function prevent(f){f.addEventListener('submit',e=>e.preventDefault());return f}
const demo=d.body.dataset.demo;
if(demo==='velgwerk'){
const problem=slide('issue',['Stoeprandschade','Lakschade','Trilling tijdens het rijden','Anders / weet ik niet']);
const slot=slide('slot',['Dinsdag 09:30','Woensdag 14:15','Vrijdag 11:00']);
const note=el('textarea',{id:'notes',rows:3,maxlength:180,placeholder:'Beschrijf alleen het fictieve voorbeeld'});
const nw=lab('Korte omschrijving (optioneel)',note);nw.className='field';
const submit=btn('Reserveer voorbeeldslot',{type:'submit'}),result=out(),f=prevent(form([lab('Wat is het probleem?',problem),lab('Beschikbaar tijdstip',slot),nw,submit]));
function update(){nw.hidden=problem.selectedIndex!==3;result.textContent='';submit.disabled=false}
problem.addEventListener('change',update);slot.addEventListener('change',update);update();
f.addEventListener('submit',()=>{result.textContent='Voorbeeld gereserveerd bij Atelier Noord: '+slot.value+' voor '+problem.value+'.'+(note.value.trim()&&!nw.hidden?' Opmerking: '+note.value.trim():'')+' Er is niets verstuurd.';submit.disabled=true});
host.append(sec([el('h2',{text:'Atelier Noord · fictieve specialist'}),f,result]));
}
if(demo==='vondst'){
const products=[['Opvouwbare bureaulamp','Wonen',29,'OL','#657c45'],['Compacte koffieset','Keuken',36,'KK','#815539'],['Gevlochten opbergmand','Wonen',22,'OM','#52664a'],['Roestvrijstalen lunchbox','Keuken',31,'RL','#737858'],['Kabel-organizer','Bureau',9,'KO','#456b77'],['Modulaire boekensteun','Bureau',19,'MB','#6c6582'],['Keramische maatbeker','Keuken',16,'KM','#716251'],['Houten plantenrek','Wonen',48,'HP','#486f51']];
const search=inp('search','search',{placeholder:'Bijvoorbeeld bureau'}),category=slide('category',['Alles','Wonen','Keuken','Bureau']),sort=slide('sort',[['Naam','name'],['Prijs laag naar hoog','asc'],['Prijs hoog naar laag','desc']]), list=el('div',{class:'grid'}), count=out();
const f=prevent(form([lab('Zoek product',search),lab('Categorie',category),lab('Sorteer',sort)]));
function render(){
const query=search.value.trim().toLowerCase();
const filtered=products.filter(([n,c])=>(category.value==='Alles'||c===category.value)&&(n+' '+c).toLowerCase().includes(query));
filtered.sort((a,b)=>sort.value==='asc'?a[2]-b[2]:sort.value==='desc'?b[2]-a[2]:a[0].localeCompare(b[0],'nl'));
count.textContent=filtered.length+' van '+products.length+' producten';
list.replaceChildren(...filtered.map(([n,c,p,code,color])=>{const art=el('div',{class:'art',text:code,'aria-hidden':'true'});art.classList.add('art-'+code.toLowerCase());return el('article',{class:'card'},[art,el('h3',{text:n}),el('p',{text:c}),el('strong',{text:money(p)})])}));
}
f.addEventListener('input',render);f.addEventListener('change',render);render();host.append(f,count,list);
}
if(demo==='cinema'){
const movies=[['Boven het Getij','Avontuur','Een onverwachte reis door een verdwenen havenstad.','BG'],['Nachtstation','Mysterie','Een machinist vindt een brief uit de toekomst.','NS'],['Vijf Zomers','Drama','Oude vrienden komen samen aan de overkant.','VZ'],['Buiten de Ring','Avontuur','Twee koeriers volgen een kaart die niet klopt.','BR'],['Ochtendglas','Mysterie','Een spiegel toont een terugkerend, vreemd tafereel.','OG'],['Kleine Sterren','Drama','Een zussenpaar brengt het oude theater weer tot leven.','KS']];
const key='public-portfolio-hu-cinema-bookmarks-v1';let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const genre=slide('genre',['Alle genres','Avontuur','Mysterie','Drama']),only=slide('only',[['Alle titels','all'],['Mijn kijklijst','bookmarked']]), count=out(),list=el('div',{class:'grid'});
const f=prevent(form([lab('Genre',genre),lab('Weergave',only)]));
function draw(focus){
const filtered=movies.filter(([n,g])=>(genre.selectedIndex===0||g===genre.value)&&(only.value==='all'||saved.has(n)));
count.textContent=filtered.length+' titels · '+saved.size+' op je kijklijst';
list.replaceChildren(...filtered.map(([n,g,note,code])=>{const active=saved.has(n),button=btn(active?'Verwijder uit kijklijst':'Zet op kijklijst',{class:'alt','aria-pressed':String(active),'data-movie':code});button.onclick=()=>{if(active)saved.delete(n);else saved.add(n);try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}draw(code)};return el('article',{class:'card'},[el('div',{class:'art art-'+code.toLowerCase(),text:code,'aria-hidden':'true'}),el('h3',{text:n}),el('span',{class:'tag',text:g}),el('p',{text:note}),button])}));
if(focus){const next=list.querySelector('[data-movie="'+focus+'"]');if(next)next.focus();else only.focus()}
}
f.addEventListener('change',()=>draw());draw();host.append(f,count,list);
}
if(demo==='invoice-flow'){
const entries=[['FV-101','Studio Linde',1800,'Te laat',14],['FV-102','Werkplaats Zilver',425,'Open',0],['FV-103','Bureau Morgen',740,'Betaald',0],['FV-104','Atelier Ember',119,'Te laat',3]];
const select=slide('status',['Alles','Te laat','Open','Betaald']),block=el('div',{class:'grid'}),preview=el('div',{class:'report',role:'status',hidden:''});
const f=prevent(form([lab('Filter op status',select)]));
function show(){
preview.hidden=true;
block.replaceChildren(...entries.filter(x=>select.value==='Alles'||x[3]===select.value).map(([id,name,m,state,days])=>{const b=btn('Bekijk herinnering',{class:'alt'});b.onclick=()=>{preview.hidden=false;preview.textContent='Concept · niet verstuurd\n\nBeste '+name+',\n'+(state==='Te laat'?'Factuur '+id+' van '+money(m)+' staat '+days+' dagen open sinds de vervaldatum. Kun je aangeven wanneer we de betaling kunnen verwachten?':'Factuur '+id+' van '+money(m)+' is nog niet over de vervaldatum. Er is nu geen betalingsherinnering nodig.')+'\n\nMet vriendelijke groet,\nVoorbeeldteam'};return el('article',{class:'card'},[el('h3',{text:name}),el('span',{class:'tag',text:state}),el('p',{text:id+' · '+money(m)+(days?' · '+days+' dagen te laat':'')}),...(state==='Betaald'?[]:[b])])}));
}
f.addEventListener('change',show);show();host.append(f,block,preview);
}
if(demo==='margin-lab'){
const price=inp('price','number',{value:80,min:0,max:100000,step:'0.01'}),unit=inp('unit','number',{value:25,min:0,max:100000,step:'0.01'}),pack=inp('pack','number',{value:5,min:0,max:100000,step:'0.01'}),fee=inp('fee','number',{value:8,min:0,max:100,step:'0.1'}),discount=inp('discount','range',{value:15,min:0,max:80}),labelEl=el('span',{id:'disc-value'}),total=out(),whatif=out();
const f=prevent(form([lab('Verkoopprijs excl. btw',price),lab('Directe kosten',unit),lab('Verpakkingskosten',pack),lab('Platformkosten in %',fee),el('label',{},[labelEl,discount])]));
function calculate(){
const data=[price,unit,pack,fee].map(x=>x.valueAsNumber),valid=[price,unit,pack,fee].every(x=>x.checkValidity()&&x.value!=='');
labelEl.textContent='Vergelijk met '+discount.value+'% korting';
if(!valid||data.some(x=>!Number.isFinite(x))){total.textContent='Vul geldige bedragen en percentages in.';whatif.textContent='';return}
const [p,u,k,f]=data;const value=p*(1-Number(discount.value)/100);
const calc=v=>{const net=v*(1-f/100)-u-k;return money(net)+' · '+(v?new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1}).format(net/v*100)+'%':'n.v.t.')};
total.textContent='Zonder korting: '+calc(p);whatif.textContent='Met korting: '+calc(value);
}
f.addEventListener('input',calculate);calculate();host.append(sec([f,total,whatif,el('p',{class:'notice',text:'Voorbeeld per verkoop. Belastingen en overige vaste kosten zijn niet meegerekend.'})]));
}
if(demo==='star-post'){
const title=inp('title','text',{value:'Een nieuwe baan om de zon',maxlength:65}),date=inp('date','date',{value:'2027-01-21'}),tone=slide('tone',[['Aurora','aurora'],['Kobalt','cobalt'],['Koper','copper']]),shape=slide('mark',[['Ster','star'],['Maan','moon'],['Kompas','compass']]);
const name=el('h2'),when=el('p'),symbol=el('p',{class:'eyebrow','aria-hidden':'true'}),poster=el('div',{class:'poster','aria-label':'Voorbeeldposter'},[el('div',{},[symbol,name,when])]),f=prevent(form([lab('Titel',title),lab('Datum',date),lab('Sfeer',tone),lab('Symbool',shape)]));
const symbols={star:'✦',moon:'☾',compass:'✧'};
function draw(){name.textContent=title.value.trim()||'Jouw titel';let dt=date.valueAsDate;when.textContent=dt?new Intl.DateTimeFormat('nl-NL',{dateStyle:'long',timeZone:'UTC'}).format(dt):'';poster.className='poster '+tone.value;symbol.textContent=symbols[shape.value]}
f.addEventListener('input',draw);f.addEventListener('change',draw);draw();host.append(el('div',{class:'twocol'},[sec([f]),poster]));
}

