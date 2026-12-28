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
const phase=el('p',{class:'tag',id:'phase',text:'Stap 1 van 3'}), problem=slide('issue',['Stoeprandschade','Lakschade','Trilling tijdens het rijden','Anders / weet ik niet']);
const wheels=slide('wheels',[['1 velg','1'],['2 velgen','2'],['3 velgen','3'],['4 velgen','4']]);
const note=el('textarea',{id:'notes',rows:3,maxlength:180,placeholder:'Beschrijf alleen het fictieve voorbeeld'});
const nw=lab('Omschrijving (optioneel)',note);nw.className='field';
const photo=inp('photo','file',{accept:'image/jpeg,image/png,image/webp'}),img=el('img',{id:'wheel-preview',alt:'Voorbeeld van gekozen foto',hidden:''}), info=out();
const first=prevent(form([lab('Wat is het probleem?',problem),lab('Aantal velgen',wheels),nw,lab('Voorbeeldfoto (optioneel, max. 8 MB)',photo),btn('Bekijk de aanvragen',{type:'submit'})]));
first.id='intake';
const quotes=el('div',{id:'quotes',class:'grid',hidden:''}), receipt=el('div',{id:'receipt',class:'report',role:'status',hidden:''}), reset=btn('Nieuwe voorbeeldboeking',{id:'reset',class:'alt',hidden:''});
let obj=null;
const clearPhoto=()=>{if(obj)URL.revokeObjectURL(obj);obj=null;img.hidden=true;img.removeAttribute('src');info.textContent=''};
const update=()=>{nw.hidden=problem.selectedIndex!==3};
const garages=[['Atelier Noord','Den Haag','Cosmetisch herstel',76,'Dinsdag 09:30','Woensdag 14:15'],['VelgStudio Kade','Scheveningen','Precisiewerk',89,'Woensdag 11:00','Vrijdag 14:30'],['Rond Werkplaats','Voorburg','Inspectie en herstel',64,'Donderdag 10:30','Vrijdag 16:00']];
function renderQuotes(){
first.hidden=true;img.hidden=true;info.textContent='';quotes.hidden=false;phase.textContent='Stap 2 van 3';
quotes.replaceChildren(...garages.map(([garage,city,specialty,p,t1,t2],i)=>{
const slot=slide('slot-'+i,[t1,t2]), reserve=btn('Boek bij '+garage), amount=p*Number(wheels.value);
reserve.onclick=()=>{quotes.hidden=true;phase.textContent='Stap 3 van 3';receipt.hidden=false;reset.hidden=false;receipt.textContent='Demobevestiging · VW-EX-'+String(101+i)+'\n'+garage+' · '+city+'\n'+slot.value+' · '+money(amount)+' indicatief\n'+problem.value+' · '+wheels.options[wheels.selectedIndex].text+(note.value.trim()&&!nw.hidden?'\nOpmerking: '+note.value.trim():'')+'\nGeen echte reservering. Foto en gegevens zijn nergens heen gestuurd.';reset.focus()};
return el('article',{class:'card'},[el('span',{class:'tag',text:'Fictieve reactie ontvangen'}),el('h3',{text:garage}),el('p',{text:city+' · '+specialty}),el('p',{text:'Voorbeeldindicatie vanaf '+money(amount)}),lab('Tijdstip bij '+garage,slot),reserve]);
}));quotes.querySelector('select').focus();
}
photo.addEventListener('change',()=>{clearPhoto();const file=photo.files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024){photo.value='';info.textContent='Kies een JPG, PNG of WebP van maximaal 8 MB.';return}obj=URL.createObjectURL(file);img.src=obj;img.hidden=false;info.textContent='Foto blijft in deze tab en wordt niet verstuurd.'});
problem.addEventListener('change',update);first.addEventListener('submit',renderQuotes);
reset.onclick=()=>{first.reset();clearPhoto();update();first.hidden=false;receipt.hidden=true;reset.hidden=true;phase.textContent='Stap 1 van 3';problem.focus()};
update();host.append(sec([phase,first,img,info,quotes,receipt,reset]));
}
if(demo==='vondst'){
const names={Wonen:['Opvouwbare bureaulamp','Gevlochten opbergmand','Houten plantenrek','Wollen tafelkleed','Linnen opbergtas','Open wandrek'],Keuken:['Compacte koffieset','Roestvrijstalen lunchbox','Keramische maatbeker','Stapelbare mok','Houten serveerplank','Opvouwbaar vergiet'],Bureau:['Kabel-organizer','Modulaire boekensteun','Bureaumat','Vilt organizer','Tekenlamp','Documenthouder'],Reizen:['Opvouwbare weekendtas','Netzak met rits','Herbruikbare fles','Zachte bagagetag','Inpakblok','Reisorganizer']};
const products=Object.entries(names).flatMap(([c,list],j)=>list.map((n,i)=>({id:j*6+i+1,n,c,price:8+((j*23+(i+1)*11)%49),date:new Date(Date.UTC(2026,1,(j*6+i+1)*3)),sku:'VD-'+String(j*6+i+1).padStart(3,'0')})));
const search=inp('search','search',{placeholder:'Bijvoorbeeld bureau'}),category=slide('category',['Alles',...Object.keys(names)]),sort=slide('sort',[['Naam','name'],['Nieuwste eerst','new'],['Oudste eerst','old'],['Prijs laag naar hoog','asc'],['Prijs hoog naar laag','desc']]),filter=slide('shortlist',[['Alle producten','all'],['Mijn favorieten','shortlist']]),list=el('div',{class:'grid'}), count=out();
const f=prevent(form([lab('Zoek product',search),lab('Categorie',category),lab('Sorteer',sort),lab('Tonen',filter)]));
const detail=el('dialog',{id:'product-detail'}),close=btn('Sluiten',{class:'alt'}),detailText=el('p'),detailName=el('h2'),detailDate=el('p'),short=btn('Zet op favorietenlijst');
detail.append(el('p',{class:'eyebrow',text:'Fictief product'}),detailName,detailText,detailDate,short,close);
const picked=new Set(),datefmt=new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium',timeZone:'UTC'});let item=null,trigger=null;
function labels(){let selected=picked.has(item.id);short.textContent=selected?'Haal van favorietenlijst':'Zet op favorietenlijst';short.setAttribute('aria-pressed',String(selected))}
function open(p,b){item=p;trigger=b;detailName.textContent=p.n;detailText.textContent=p.c+' · '+money(p.price)+' · '+p.sku+' · geen aanbod of aankoop';detailDate.textContent='Toegevoegd '+datefmt.format(p.date);labels();detail.showModal()}
close.onclick=()=>detail.close();detail.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus();else search.focus()});
short.onclick=()=>{if(picked.has(item.id))picked.delete(item.id);else picked.add(item.id);labels();render()};
function render(){
const query=search.value.trim().toLowerCase();
const filtered=products.filter(p=>(category.value==='Alles'||p.c===category.value)&&(p.n+' '+p.c).toLowerCase().includes(query)&&(filter.value!=='shortlist'||picked.has(p.id)));
filtered.sort((a,b)=>sort.value==='new'?b.date-a.date:sort.value==='old'?a.date-b.date:sort.value==='asc'?a.price-b.price:sort.value==='desc'?b.price-a.price:a.n.localeCompare(b.n,'nl'));
count.textContent=filtered.length+' van 24 producten · '+picked.size+' favorieten';
list.replaceChildren(...filtered.map(p=>{const code=p.n.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(), b=btn('Bekijk '+p.n,{class:'alt'});b.onclick=()=>open(p,b);return el('article',{class:'card'},[el('div',{class:'art art-'+p.c.toLowerCase(),text:code,'aria-hidden':'true'}),el('h3',{text:p.n}),el('p',{text:p.c+' · '+datefmt.format(p.date)}),el('p',{class:'price',text:money(p.price)}),b])}));
}
f.addEventListener('input',render);render();host.append(f,count,list,detail);
}
if(demo==='cinema'){
const movies=[['Boven het Getij','Avontuur','Een onverwachte reis door een verdwenen havenstad.','BG'],['Nachtstation','Mysterie','Een machinist vindt een brief uit de toekomst.','NS'],['Vijf Zomers','Drama','Oude vrienden komen samen aan de overkant.','VZ'],['Buiten de Ring','Avontuur','Twee koeriers volgen een kaart die niet klopt.','BR'],['Ochtendglas','Mysterie','Een spiegel toont een terugkerend, vreemd tafereel.','OG'],['Kleine Sterren','Drama','Een zussenpaar brengt het oude theater weer tot leven.','KS'],['Verder dan de Zon','Sci-fi','Een technicus hoort een onbekend ritme op een maanbasis.','VS'],['Daglicht over de Klif','Avontuur','Twee reizigers besluiten op de rand van een klif terug te keren.','DK'],['Na de Laatste Regen','Drama','Een buurt organiseert feest na een lange storm.','NR']];
const key='public-portfolio-hu-cinema-bookmarks-v2';let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const genre=slide('genre',['Alle genres','Avontuur','Mysterie','Drama','Sci-fi']),only=slide('only',[['Alle titels','all'],['Mijn kijklijst','bookmarked']]), count=out(),list=el('div',{class:'grid'});
const layout=slide('layout',[['Collectiewand','wall'],['Filmlijst','list'],['Spotlight','spotlight'],['Projectiegids','guide'],['Filmkaders','frames'],['Minimale bibliotheek','minimal']]);
const f=prevent(form([lab('Genre',genre),lab('Weergave',only),lab('Ontwerp',layout)]));
const modal=el('dialog',{id:'film-detail'}),modalTitle=el('h2'),modalNote=el('p'),motion=el('div',{class:'film-frame',hidden:'','aria-label':'Stille illustratieve scène'}),scene=el('div',{class:'film-light'}),motionTitle=el('span'),play=btn('Speel stille scène'),stop=btn('Sluiten',{class:'alt'});let playing=false,activeDetail=null;
motion.append(scene,motionTitle);modal.append(el('p',{class:'eyebrow',text:'Fictieve film'}),modalTitle,modalNote,motion,play,stop);
function syncMotion(on){playing=on;motion.hidden=!on;motion.classList.toggle('on',on);play.textContent=on?'Stop scène':'Speel stille scène'}
play.onclick=()=>syncMotion(!playing);stop.onclick=()=>modal.close();modal.addEventListener('close',()=>{syncMotion(false);if(activeDetail?.isConnected)activeDetail.focus()});
function open([n,g,note,code],trigger){activeDetail=trigger;modalTitle.textContent=n;modalNote.textContent=g+' · '+note;motionTitle.textContent=code+' · Stil beeldconcept';syncMotion(false);modal.showModal()}
function draw(focus){
const filtered=movies.filter(([n,g])=>(genre.selectedIndex===0||g===genre.value)&&(only.value==='all'||saved.has(n)));
count.textContent=filtered.length+' titels · '+saved.size+' op je kijklijst';
list.className='grid cinema-'+layout.value;
list.replaceChildren(...filtered.map(movie=>{const [n,g,note,code]=movie,active=saved.has(n),button=btn(active?'Verwijder uit kijklijst':'Zet op kijklijst',{class:'alt','aria-pressed':String(active),'data-movie':code}),info=btn('Bekijk '+n);info.onclick=()=>open(movie,info);button.onclick=()=>{if(active)saved.delete(n);else saved.add(n);try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}draw(code)};return el('article',{class:'card'},[el('div',{class:'art art-'+code.toLowerCase(),text:code,'aria-hidden':'true'}),el('div',{class:'film-copy'},[el('h3',{text:n}),el('span',{class:'tag',text:g}),el('p',{text:note}),el('div',{class:'actions'},[info,button])])])}));
if(focus){const next=list.querySelector('[data-movie="'+focus+'"]');if(next)next.focus();else only.focus()}
}
f.addEventListener('change',()=>draw());draw();host.append(f,count,list,modal);
}
if(demo==='invoice-flow'){
const entries=[['FV-101','Studio Linde',1800,'Te laat',14],['FV-102','Werkplaats Zilver',425,'Open',0],['FV-103','Bureau Morgen',740,'Betaald',0],['FV-104','Atelier Ember',119,'Te laat',3]];
const select=slide('status',['Alles','Te laat','Open','Betaald']),block=el('div',{class:'grid'}),preview=el('div',{class:'report',role:'status',hidden:''});
const query=inp('invoice-query','search',{placeholder:'Factuur of klant'}),sort=slide('invoice-sort',[['Volgorde','id'],['Bedrag hoog naar laag','amount'],['Oudste achterstand','late']]),summary=out(),tone=slide('invoice-tone',[['Neutraal','neutral'],['Kort','short']]); const f=prevent(form([lab('Filter op status',select),lab('Zoek',query),lab('Sorteer',sort),lab('Toon herinnering',tone)]));
function show(){
preview.hidden=true;
const filtered=entries.filter(x=>(select.value==='Alles'||x[3]===select.value)&&(x[0]+' '+x[1]).toLowerCase().includes(query.value.toLowerCase().trim())); filtered.sort((a,b)=>sort.value==='amount'?b[2]-a[2]:sort.value==='late'?b[4]-a[4]:a[0].localeCompare(b[0])); summary.textContent=filtered.length+' facturen · '+money(filtered.filter(x=>x[3]!=='Betaald').reduce((n,x)=>n+x[2],0))+' open'; block.replaceChildren(...filtered.map(([id,name,m,state,days])=>{const b=btn('Bekijk herinnering',{class:'alt'});b.onclick=()=>{preview.hidden=false;preview.textContent='Concept · niet verstuurd\n\nBeste '+name+',\n'+(state==='Te laat'?'Factuur '+id+' van '+money(m)+' is '+days+' dagen te laat. '+(tone.value==='short'?'Graag betalen of even contact opnemen.':'Kun je aangeven wanneer we de betaling kunnen verwachten?'):'Factuur '+id+' van '+money(m)+' is nog niet over de vervaldatum. Er is nu geen betalingsherinnering nodig.')+'\n\nMet vriendelijke groet,\nVoorbeeldteam'};return el('article',{class:'card'},[el('h3',{text:name}),el('span',{class:'tag',text:state}),el('p',{text:id+' · '+money(m)+(days?' · '+days+' dagen te laat':'')}),...(state==='Betaald'?[]:[b])])}));
}
f.addEventListener('input',show);show();host.append(f,summary,block,preview);
}
if(demo==='margin-lab'){
const price=inp('price','number',{value:80,min:0,max:100000,step:'0.01'}),unit=inp('unit','number',{value:25,min:0,max:100000,step:'0.01'}),pack=inp('pack','number',{value:5,min:0,max:100000,step:'0.01'}),fee=inp('fee','number',{value:8,min:0,max:100,step:'0.1'}),discount=inp('discount','range',{value:15,min:0,max:80}),labelEl=el('span',{id:'disc-value'}),total=out(),whatif=out(),quantity=inp('quantity','number',{value:1,min:1,max:10000,step:'1'}),batch=el('p',{id:'batch',class:'report','aria-live':'polite'});
const f=prevent(form([lab('Verkoopprijs excl. btw',price),lab('Directe kosten',unit),lab('Verpakkingskosten',pack),lab('Platformkosten in %',fee),lab('Aantal verkopen',quantity),el('label',{},[labelEl,discount])]));
function calculate(){
const data=[price,unit,pack,fee].map(x=>x.valueAsNumber),valid=[price,unit,pack,fee,quantity].every(x=>x.checkValidity()&&x.value!=='');
labelEl.textContent='Vergelijk met '+discount.value+'% korting';
if(!valid||data.some(x=>!Number.isFinite(x))){total.textContent='Vul geldige bedragen en percentages in.';whatif.textContent='';batch.textContent='';return}
const [p,u,k,f]=data;const value=p*(1-Number(discount.value)/100);
const calc=v=>{const net=v*(1-f/100)-u-k;return money(net)+' · '+(v?new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1}).format(net/v*100)+'%':'n.v.t.')};
total.textContent='Zonder korting: '+calc(p);whatif.textContent='Met korting: '+calc(value);batch.textContent='Bij '+quantity.value+' verkopen met korting: '+money((value*(1-f/100)-u-k)*quantity.valueAsNumber)+' · kostendekkende verkoopprijs '+(f<100?money((u+k)/(1-f/100)):'niet haalbaar bij 100% platformkosten');
}
f.addEventListener('input',calculate);calculate();host.append(sec([f,total,whatif,batch,el('p',{class:'notice',text:'Voorbeeld per verkoop. Belastingen en overige vaste kosten zijn niet meegerekend.'})]));
}
if(demo==='star-post'){
const title=inp('title','text',{value:'Een nieuwe baan om de zon',maxlength:65}),date=inp('date','date',{value:'2027-01-21'}),tone=slide('tone',[['Aurora','aurora'],['Kobalt','cobalt'],['Koper','copper']]),shape=slide('mark',[['Ster','star'],['Maan','moon'],['Kompas','compass']]), subtitle=inp('subtitle','text',{maxlength:45,placeholder:'Een korte ondertitel'}), layout=slide('poster-layout',[['Onderhoek','corner'],['Gecentreerd','center'],['Bovenhoek','top']]);
const name=el('h2'),when=el('p'),caption=el('p',{class:'poster-caption'}),symbol=el('p',{class:'eyebrow','aria-hidden':'true'}),poster=el('div',{class:'poster','aria-label':'Voorbeeldposter'},[el('div',{},[symbol,name,caption,when])]),f=prevent(form([lab('Titel',title),lab('Datum',date),lab('Sfeer',tone),lab('Symbool',shape),lab('Ondertitel',subtitle),lab('Typografie',layout)]));
const symbols={star:'✦',moon:'☾',compass:'✧'};
function draw(){name.textContent=title.value.trim()||'Jouw titel';let dt=date.valueAsDate;when.textContent=dt?new Intl.DateTimeFormat('nl-NL',{dateStyle:'long',timeZone:'UTC'}).format(dt):'';poster.className='poster '+tone.value+' poster-'+layout.value;caption.textContent=subtitle.value.trim();symbol.textContent=symbols[shape.value]}
f.addEventListener('input',draw);f.addEventListener('change',draw);draw();host.append(el('div',{class:'twocol'},[sec([f]),poster]));
}





