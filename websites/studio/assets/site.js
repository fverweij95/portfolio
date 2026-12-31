'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const byid=k=>document.getElementById(k);
let timer;
function note(msg){clearTimeout(timer);$('#status').textContent=msg;timer=setTimeout(()=>$('#status').textContent='',4700)}
// Twee zelf gesynthetiseerde impulsresponsen. Geen muziek, audio-invoer of netwerk.
const rate=22050,N=5*rate;
function impulse(room){
 let r=1089,noise=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/2147483648-1);
 const arr=new Float32Array(N);
 for(const offset of [.16,1.66,3.52]){
  let last=0;
  for(let n=0;n<Math.floor(1.46*rate);n++){
   let t=n/rate,v=noise(),sample=.46*(v-.52*last)*Math.exp(-t*48);
   for(const [delta,power] of [[.016,.22],[.052,.16],[.09,.1]])if(t>delta)sample+=v*power*(room?.19:1)*Math.exp(-(t-delta)*68);
   if(t>.02)sample+=.16*noise()*Math.exp(-t*(room?26:4.7));
   arr[n+Math.round(offset*rate)]=sample;last=v
  }
 }
 return arr
}
const sound=[impulse(0),impulse(1)],bars=$('#bars'),pen=bars.getContext('2d');
const samples=sound.map(row=>Array.from({length:155},(_,n)=>{
 let v=0;for(let j=Math.floor(n*N/155);j<Math.floor((n+1)*N/155);j++)v=Math.max(v,Math.abs(row[j]));
 return Math.min(115,Math.max(4,Math.pow(v,.43)*140))}));
let room=0,ctx,source,clock=0,raf,pending=0;
function wave(t=0){
 pen.clearRect(0,0,bars.width,bars.height);
 samples[room].forEach((v,n)=>{pen.fillStyle=n/155<(t?t/5:.012)?'#ff653c':'#d7d4ca';pen.fillRect(n*8,59-v/2,4,v)});
 $('#clock').textContent='00:0'+Math.floor(t);
}
function stop(){
 ++pending;cancelAnimationFrame(raf);
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 $('#play').setAttribute('aria-pressed','false');$('#play').setAttribute('aria-label','Start luisterproef');$('#icon').setAttribute('d','M6 3L22 12 6 21Z');wave();
}
async function start(){
 const id=++pending;
 try{
 ctx=ctx||new AudioContext();await ctx.resume();if(id!==pending)return;
 const b=ctx.createBuffer(1,N,rate);b.copyToChannel(sound[room],0);source=ctx.createBufferSource();source.buffer=b;source.connect(ctx.destination);
 source.onended=()=>{if(id===pending)stop()};clock=ctx.currentTime;source.start();
 $('#play').setAttribute('aria-pressed','true');$('#play').setAttribute('aria-label','Stop luisterproef');$('#icon').setAttribute('d','M5 4H11V20H5ZM14 4H20V20H14Z');
 function step(){wave(Math.min(5,ctx.currentTime-clock));if(source)raf=requestAnimationFrame(step)}step()
 }catch{stop();note('Audio niet beschikbaar. Controleer of deze browser geluid toestaat.')}
}
function listen(i){const restart=!!source;stop();room=i;$('#track').textContent=i?'Vocal booth':'Live room';$('#live').setAttribute('aria-pressed',String(!i));$('#dry').setAttribute('aria-pressed',String(!!i));wave();if(restart)start()}
$('#play').onclick=()=>source?stop():start();
window.addEventListener('pagehide',stop);wave();
const key='spoor07.sessies.v1',rooms=['A · Live room','B · Vocal booth'],limits=[12,4],prices=[95,60];
const pts=['Zang of spraak','Instrumentmicrofoons','Directe ingangen','Extra microfoons'];
const checklist=['Projecttempo en toonsoort bij de hand','Stems vanaf hetzelfde nulpunt geëxporteerd','Microfoons en benodigde DI’s geteld','Referenties en volgorde van takes gekozen','Back-up en vervoer geregeld'];
const pad=x=>String(x).padStart(2,'0'),euro=n=>'€ '+n;
const inputCount=x=>x.ch.reduce((a,b)=>a+b,0),money=x=>(prices[x.r]+(x.tech?35:0))*x.h+(x.mix?85:0);
function today(){
 let a=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});return a.format(new Date())
}
function shift(day,num){return new Date(Date.parse(day+'T12:00Z')+num*864e5).toISOString().slice(0,10)}
function fmtDate(day){return new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(day+'T12:00Z'))}
const preset=r=>r?[1,0,0,0]:[1,3,2,0];
const defaultDraft=()=>({r:0,date:shift(today(),1),start:10,h:3,tech:true,mix:false,ch:preset(0)});
const empty=()=>({seq:1,items:[],draft:defaultDraft(),edit:0,sel:0,ear:0});
function goodDate(v){return typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&shift(v,0)===v}
const int=(n,b,a=0)=>Number.isInteger(n)&&n>=a&&n<=b;
const valid=x=>x&&int(x.r,1)&&goodDate(x.date)&&int(x.start,20,9)&&int(x.h,8,2)&&[x.tech,x.mix].every(y=>typeof y==='boolean')&&Array.isArray(x.ch)&&x.ch.length===4&&x.ch.every(n=>int(n,12));
const copy=x=>({r:x.r,date:x.date,start:x.start,h:x.h,tech:x.tech,mix:x.mix,ch:x.ch.slice()});
const conflicts=(x,y)=>x.date===y.date&&x.start<y.start+y.h&&x.start+x.h>y.start;
const safe=x=>valid(x)&&inputCount(x)>=1&&inputCount(x)<=limits[x.r]&&x.ch[0]<=[6,2][x.r]&&x.start+x.h<=22;
const isSet=(v,z)=>v===0||z.items.some(i=>i.n===v);
function safeList(z){
 if(!z||!int(z.seq,999999,1)||!Array.isArray(z.items)||z.items.length>24||!valid(z.draft)||!int(z.ear,1))return false;
 if(!z.items.every(x=>safe(x)&&int(x.n,z.seq-1,1)&&Array.isArray(x.done)&&x.done.length===5&&x.done.every(n=>typeof n==='boolean')))return false;
 return !z.items.some((x,i)=>z.items.slice(0,i).some(y=>y.n===x.n||conflicts(x,y)))&&isSet(z.edit,z)&&isSet(z.sel,z);
}
let state=empty();try{const data=JSON.parse(localStorage.getItem(key));if(data){if(!safeList(data))throw Error();state=data}}catch{$('#storage').textContent='Bestaande plannen konden niet worden gelezen. Gebruik de downloads voor een eigen kopie.'}
function write(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{$('#storage').textContent='Bewaren is geblokkeerd. Download je draaiboek vóór je dit scherm sluit.';return false}}
function el(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function button(txt,fn){let e=el('button',txt);e.onclick=fn;return e}
function option(parent,n,t){let e=el('option',t);e.value=n;parent.append(e)}
for(let j=9;j<=20;j++)option($('#hour'),j,pad(j)+':00');
for(let j=2;j<=8;j++)option($('#duration'),j,j+' uur');
function warn(d){
 if(!valid(d)||d.date<today()||d.date>shift(today(),365))return 'Kies een datum vanaf vandaag tot maximaal een jaar vooruit.';
 if(d.date===today()&&d.start<=Number(new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hourCycle:'h23',hour:'2-digit'}).format(new Date())))return 'Kies een startuur dat nog moet komen.';
 if(d.start+d.h>22)return 'Je sessie loopt voorbij 22.00 uur. Kies een eerdere start of kortere duur.';
 const n=inputCount(d);
 if(n<1||n>limits[d.r])return 'Kies 1 tot '+limits[d.r]+' ingangen. Je hebt er nu '+n+'.';
 if(d.ch[0]>[6,2][d.r])return d.r?'In de vocal booth passen maximaal twee stemmen. Kies de live room of verminder het aantal stemmen.':'Kies maximaal zes stemmen voor de live room.';
 let clash=state.items.find(y=>y.n!==state.edit&&conflicts(d,y));
 if(clash)return 'Overlap met je eigen sessie '+clash.n+'. Kies een vrij tijdvak in je eigen planning.';
 if(!state.edit&&(state.items.length>=24||state.seq>=999999))return 'Je bewaart al het maximum. Verwijder eerst een sessie.';
 return ''
}
const strTime=t=>pad(Math.floor(t/60))+':'+pad(t%60);
function steps(x){
 const start=x.start*60,end=start+x.h*60,setup=x.r?15:30;
 return [['Opbouw en klanktest',start,start+setup],['Takes',start+setup,end-20],['Terugluisteren en back-up',end-20,end]]
}
function channels(x){
 let out=[];x.ch.forEach((n,j)=>{for(let k=1;k<=n;k++)out.push(pad(out.length+1)+' · '+pts[j]+' '+k)});return out
}
function line(where,k,v){let a=el('div','');a.className='row';a.append(el('span',k),el('span',v));byid(where).append(a)}
function refresh(){
 let d=state.draft;
 $('#edit').textContent=state.edit?'Sessie '+state.edit+' bewerken':'Nieuwe sessie';
 $('#date').min=today();$('#date').max=shift(today(),365);$('#date').value=d.date;$('#hour').value=d.start;$('#duration').value=d.h;
 $('#tech').checked=d.tech;$('#mix').checked=d.mix;
 $$('[data-pick]').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===d.r)));
 $$('.channel').forEach((e,k)=>{e.querySelector('output').textContent=d.ch[k];let btn=e.querySelectorAll('button');btn[0].disabled=!d.ch[k];btn[1].disabled=d.ch[k]>=12});
 $('#sheettitle').textContent=rooms[d.r];$('#time').textContent=fmtDate(d.date)+' · '+d.h+' uur';
 $('#runs').replaceChildren();for(const [k,f,t] of steps(d))line('runs',k,strTime(f)+' – '+strTime(t));
 $('#meter').textContent=inputCount(d)+' / '+limits[d.r]+' ingangen';$('#inputs').textContent=d.ch.map((n,k)=>n?n+' × '+pts[k].toLowerCase():'').filter(Boolean).join(' · ');
 $('#prices').replaceChildren();line('prices',d.h+' uur ruimte',euro(d.h*prices[d.r]));if(d.tech)line('prices','Technicus',euro(35*d.h));if(d.mix)line('prices','Ruwe mix',euro(85));
 $('#total').textContent=euro(money(d));let o=warn(d);$('#warning').textContent=o;$('#save').disabled=!!o;$('#save').firstChild.textContent=state.edit?'Wijziging opslaan ':'Bewaar sessie ';
}
function sync(){refresh();write()}
function reset(){state.edit=0;state.draft=defaultDraft();sync()}
function choose(i){state.draft.r=i;sync()}
for(let f of ['date','hour','duration','tech','mix'])byid(f).addEventListener('change',()=>{
 let date=$('#date').value;if(!goodDate(date)){refresh();note('Vul een geldige datum in. De vorige datum blijft staan.');return}
 let x={...state.draft,date,start:Number($('#hour').value),h:Number($('#duration').value),tech:$('#tech').checked,mix:$('#mix').checked};if(valid(x))state.draft=x;sync()
});
$$('[data-pick]').forEach((e,i)=>e.onclick=()=>choose(i));
$$('[data-room]').forEach((e,i)=>e.onclick=()=>{state.draft=defaultDraft();state.draft.ch=preset(i);state.edit=0;choose(i);location.hash='plan';note('Nieuw plan met basisbezetting voor '+rooms[i]+'.')});
$('#live').onclick=()=>{listen(0);state.ear=0;write()};$('#dry').onclick=()=>{listen(1);state.ear=1;write()};
pts.forEach((v,k)=>{
 let r=el('div','');r.className='channel';let b=el('div',''),minus=button('−',()=>{if(state.draft.ch[k]>0)state.draft.ch[k]--;sync()}),plus=button('+',()=>{if(state.draft.ch[k]<12)state.draft.ch[k]++;sync()});
 minus.setAttribute('aria-label',v+' minder');plus.setAttribute('aria-label',v+' meer');b.append(minus,el('output','0'),plus);r.append(el('span',v),b);$('#sources').append(r);
});
$('#new').onclick=reset;$('#preset').onclick=()=>{state.draft.ch=preset(state.draft.r);sync()};
function download(name,mime,contents){
 const e=el('a','');e.download=name;e.href=URL.createObjectURL(new Blob([contents],{type:mime}));document.body.append(e);e.click();e.remove();setTimeout(()=>URL.revokeObjectURL(e.href),15000)
}
function brief(x){
 let lines=['SPOOR 07 / CONCEPT '+x.n,'Eigen planning, geen boeking.',rooms[x.r],fmtDate(x.date)+' · Amsterdam','',...steps(x).map(([v,f,t])=>strTime(f)+' - '+strTime(t)+'  '+v),'','KANALEN',...channels(x),'','CHECKLIST',...checklist.map((t,j)=>(x.done[j]?'[x] ':'[ ] ')+t),'','Technicus '+(x.tech?'ja':'nee')+' / ruwe mix '+(x.mix?'ja':'nee'),'Fictieve richtprijs incl. btw '+euro(money(x))];
 download('Spoor07-sessie-'+x.n+'.txt','text/plain;charset=utf-8',lines.join('\r\n'))
}
function ics(x){
 const iso=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 function utc(hour){
 // De planner laat uitsluitend 09–22 uur in Nederland toe. Die uren zijn ook op de wisseldagen eenduidig.
 const day=x.date+'T'+pad(hour)+':00:00Z',ref=new Date(day);
 const loc=Number(new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',hourCycle:'h23'}).format(ref));
 const offset=(loc-hour+24)%24;return iso(new Date(+ref-offset*3600000));
 }
 download('Spoor07-concept-'+x.n+'.ics','text/calendar;charset=utf-8',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Spoor07//Sessieplanner NL//NL','BEGIN:VEVENT','UID:plan-'+x.n+'-'+x.date+'-'+x.start+'-SP07','DTSTAMP:'+iso(new Date()),'DTSTART:'+utc(x.start),'DTEND:'+utc(x.start+x.h),'SUMMARY:Eigen plan Spoor 07 - '+(x.r?'Vocal booth':'Live room'),'DESCRIPTION:Persoonlijk concept. Geen reservering of bevestiging.','STATUS:TENTATIVE','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''].join('\r\n'))
}
function tasks(){
 const x=state.items.find(p=>p.n===state.sel);$('#checks').replaceChildren();$('#checklabel').hidden=!x;
 $('#checkcount').textContent=x?x.done.filter(Boolean).length+' van 5 voorbereid':'Bewaar eerst een sessie om je checklist te openen.';
 if(!x)return;
 checklist.forEach((name,j)=>{let l=el('label',''),c=el('input','');c.type='checkbox';c.checked=x.done[j];c.onchange=()=>{x.done[j]=c.checked;write();$('#checkcount').textContent=x.done.filter(Boolean).length+' van 5 voorbereid'};l.append(c,name);$('#checks').append(l)})
}
function plans(){
 $('#plans').replaceChildren();$('#num').textContent=state.items.length;
 $('#which').replaceChildren();if(!state.items.length)$('#plans').append(el('p','Nog geen sessies. Bewaar je eerste plan hierboven.'));
 const sorted=state.items.slice().sort((x,y)=>x.date.localeCompare(y.date)||x.start-y.start);
 if(!state.sel)state.sel=sorted[0]?.n||0;
 for(const x of sorted){
 const a=el('article',''),bar=el('div','');bar.className='buttons';
 const when=fmtDate(x.date)+' · '+pad(x.start)+':00 – '+pad(x.start+x.h)+':00';
 a.append(el('h3',x.n+' / '+rooms[x.r]),el('p',when+' · '+inputCount(x)+' ingangen · '+euro(money(x))));
 option($('#which'),x.n,'Sessie '+x.n+' · '+when);
 bar.append(button('Bewerk',()=>{state.edit=x.n;state.draft=copy(x);state.sel=x.n;$('#which').value=x.n;tasks();sync();location.hash='plan'}),
 button('Draaiboek ↓',()=>brief(x)),button('Agenda ↓',()=>ics(x)),button('Checklist',()=>{state.sel=x.n;$('#which').value=x.n;tasks();write();location.hash='voorbereiden'}),
 button('Verwijder',()=>{state.items=state.items.filter(y=>y!==x);if(state.sel===x.n)state.sel=0;if(state.edit===x.n){state.edit=0;state.draft=defaultDraft()}plans();sync();note('Sessie uit dit overzicht verwijderd.')}));
 a.append(bar);$('#plans').append(a)
 }
 $('#which').value=state.sel;tasks();
}
$('#which').onchange=()=>{state.sel=Number($('#which').value);tasks();write()};
$('#save').onclick=()=>{
 if(warn(state.draft)){refresh();return}
 let x=state.items.find(y=>y.n===state.edit);
 if(!x){x={n:state.seq++,done:[false,false,false,false,false]};state.items.push(x)}
 Object.assign(x,copy(state.draft));state.edit=state.sel=x.n;plans();refresh();if(write())note('Sessie '+x.n+' lokaal bewaard. Geen reservering.');
};
$('#clear').onclick=()=>$('#ask').showModal();$('#cancel').onclick=()=>$('#ask').close();
$('#wipe').onclick=()=>{let ok=true;try{localStorage.removeItem(key)}catch{ok=false}state=empty();$('#ask').close();stop();listen(0);plans();refresh();note(ok?'Alle lokale sessies zijn gewist.':'Scherm gewist. Controleer je browseropslag.')};
listen(state.ear);plans();refresh();
