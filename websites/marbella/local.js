'use strict';
const $=id=>document.getElementById(id),root=document.body,k=Number(root.dataset.kind),nl=k===3,key='signature.'+root.dataset.key+'.1',rows=JSON.parse($('data').textContent),inputs=[...document.querySelectorAll('input')],buttons=[...document.querySelectorAll('article button')],pick=$('pick'),def=inputs.map(i=>+i.defaultValue),fresh=()=>rows.map(()=>[...def]),eur=n=>new Intl.NumberFormat(nl?'nl-NL':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:2}).format(n);
let ids=[],data=fresh(),memory=false,lines=[],valid=true;
const ok=v=>Array.isArray(v)&&v.length===4&&v.every((n,i)=>Number.isInteger(n)&&n>=+inputs[i].min&&n<=+inputs[i].max);
try{const d=JSON.parse(localStorage.getItem(key));if(d&&Array.isArray(d.ids)&&d.ids.length<=3&&new Set(d.ids).size===d.ids.length&&d.ids.every(n=>[0,1,2].includes(n))&&Array.isArray(d.data)&&d.data.length===3&&d.data.every(ok)){ids=d.ids;data=d.data}}catch{memory=true}
function save(){try{localStorage.setItem(key,JSON.stringify({ids,data}))}catch{memory=true}}
function load(){inputs.forEach((f,i)=>f.value=data[pick.value][i])}
function render(){
 buttons.forEach((b,i)=>{const on=ids.includes(i);b.setAttribute('aria-pressed',String(on));b.textContent=on?(nl?'Verwijder uit vergelijking':'Remove from '+root.dataset.group):(nl?'＋ Vergelijk dit dak':'＋ Add to '+root.dataset.group);b.setAttribute('aria-label',b.textContent+' · '+rows[i][0])})
 document.querySelectorAll('.count').forEach(n=>n.textContent=ids.length)
 const table=$('table');table.replaceChildren();lines=[]
 const a=inputs.map(i=>i.valueAsNumber);valid=ok(a)&&inputs.every(f=>f.validity.valid)
 const [u,v,w,z]=a
 let total=0,time=0,nights=0;
 const set=ids.map(i=>rows[i])
 for(const [j,r] of set.entries()){
 const tr=table.insertRow();for(const t of [r[0],...r.slice(2,5),k===1?eur(r[5]):eur(r[5])])tr.insertCell().textContent=t
 if(!valid)continue
 let line=r[0]+'   ·   '
 if(k===0){const mins=v*60+j*(w+z),clock=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');line+=clock(mins)+' – '+clock(mins+w)+'   /   '+eur(Math.round(r[5]/r[3]))+' per m²'}
 if(k===1){const subtotal=r[3]*(r[5]+w);time+=r[2]/v;total+=subtotal;nights+=r[3];line+=r[1]+'   /   '+(r[2]/v).toFixed(1)+' h   /   '+eur(subtotal)+' yacht + skipper'}
 if(k===2){const fuel=u*r[4]*v/10000,year=fuel+w+12*z;total+=year;line+=eur(year)+' / year   ·   '+eur(fuel)+' fuel'}
 if(k===3){const [share,buy,sell,admin]=data[ids[j]],volume=r[2]*r[4],net=volume*(share*buy+(100-share)*sell)/10000-admin;line+=volume.toLocaleString('nl-NL')+' kWh   ·   '+share+'% eigen gebruik   ·   '+eur(net)+' netto per jaar   ·   '+(net>0?(r[5]/net).toFixed(1).replace('.',',')+' jaar terugverdientijd':'geen terugverdientijd')}
 lines.push(line)
 }
 let err=''
 if(!ids.length)err=nl?'Kies eerst een dak onder Daksystemen.':'Add a choice from the collection to begin.'
 if(!valid)err=nl?'Vul hele getallen binnen de aangegeven grenzen in.':'Enter whole numbers within the indicated limits.'
 if(!err&&k===1&&set.some(r=>r[4]<u))err='Too many guests for the selected yacht. Reduce guests or change your route.'
 if(!err&&k===0&&v*60+set.length*w+(set.length-1)*z>1140)err='Plan ends after 19:00. Start earlier or shorten your visits.'
 if(!err&&k===0)lines.unshift('November '+u+', 2027   /   Marbella local time')
 if(!err&&k===1){total+=(nights+1)*u*z;lines.push(nights+' nights · '+time.toFixed(1)+' h sailing · '+eur(total)+' incl. food · '+eur(total/u)+' per guest')}
 if(!err&&k===2)lines.push('Garage total   /   '+eur(total)+' per year · '+eur(total/12)+' per month')
 const chart=$('chart');chart.replaceChildren()
 if(!err)set.forEach((r,j)=>{
 const row=document.createElement('div'),pct=data[ids[j]][0]
 row.textContent=[(j?'→ ':'')+lines[j+1]?.split('   /')[0],r[1]+' · '+r[2]+' nm · '+r[3]+' nights',r[0]+' · '+r[3]+' hp / 300 hp',r[0]+' · '+pct+'% / '+(100-pct)+'%'][k]
 if(k>1){const bar=document.createElement(nl?'progress':'meter');bar.max=nl?100:300;bar.value=nl?pct:r[3];bar.setAttribute('aria-label',r[0]+(nl?' eigen verbruik':' horsepower'));row.append(bar)}
 chart.append(row)})
 $('result').textContent=err||lines.join('\n');$('export').disabled=!!err
 $('status').textContent=memory?(nl?'Alleen in dit venster.':'Saved for this tab only.'):(nl?'Wijzigingen blijven in deze browser.':'Saved in this browser on this device.')
}
buttons.forEach((b,i)=>b.onclick=()=>{ids=ids.includes(i)?ids.filter(x=>x!==i):[...ids,i];if(nl&&ids.includes(i)){pick.value=i;load()}save();render()})
pick.onchange=()=>{load();render()}
inputs.forEach(f=>f.oninput=()=>{const v=inputs.map(i=>i.valueAsNumber);if(ok(v)){data[pick.value]=v;save()}render()})
$('reset').onclick=()=>{ids=[];data=fresh();pick.value=0;try{localStorage.removeItem(key)}catch{memory=true;load();render();return}load();render();$('status').textContent=nl?'Lokale gegevens gewist.':'Local data cleared.'}
$('export').onclick=()=>{
 if(!valid||!ids.length||$('export').disabled)return
 const content=[document.title,$('scope').textContent,...lines,...ids.map(i=>rows[i].slice(0,6).join(' | ')+' | '+inputs.map((f,j)=>f.labels[0].textContent+' = '+data[nl?i:0][j]).join(' | ')),$('legal').textContent].join('\r\n')
 const link=document.createElement('a');link.download=root.dataset.key+'.txt';link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
if(nl&&ids.length)pick.value=ids[0];load();render()