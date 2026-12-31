'use strict';
const key='orlahaus.planner.v1';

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

const titles=all('.rooms h3').map(e=>e.textContent),prices=[184,246,332];
const hikes=[['Larch terrace','45 min · 1.8 km · gentle','A short loop from the breakfast room. Leave the meadow gate behind you and follow the larches to a bench looking west.'],['Blue lake circuit','2 h · 5.4 km · rolling','Follow the contour above the trout pools. Pause by the boathouse before returning through the pine grove.'],['The high traverse','4 h 30 · 10.2 km · steep','A full morning on the exposed ridge. The saddle opens onto two valleys before a long descent to the cable station.']];
const iso=d=>d.toISOString().slice(0,10),today=new Date();const start=iso(new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())));
function later(s,n){return iso(new Date(Date.parse(s+'T00:00:00Z')+n*86400000))}
const pretty=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const good=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&later(s,0)===s;
const source=load();
function read(v){const nights=bounded(v?.nights,1,7,3),guests=bounded(v?.guests,1,4,2);return {arrival:good(v?.arrival)?v.arrival:later(start,30),guests,nights,room:Math.max(guests-2,bounded(v?.room,0,2,0)),days:Array.from({length:nights},(_,i)=>bounded(v?.days?.[i],-1,2,-1))}}
const trip={...read(source),picks:unique(source.picks,[0,1,2]),plans:[0,1].map(i=>good(source.plans?.[i]?.arrival)?read(source.plans[i]):null)};
const total=t=>t.nights*prices[t.room],fromTo=t=>pretty(t.arrival)+' – '+pretty(later(t.arrival,t.nights));
const outline=t=>[titles[t.room],fromTo(t),t.guests+' guest'+(t.guests===1?'':'s'),'€'+total(t)].join(' · ');
const walkName=id=>id<0?'Stay at the hotel':hikes[id][0];
function itinerary(t){return t.days.map((n,i)=>pretty(later(t.arrival,i))+' — '+walkName(n))}
function sync(){for(const id of ['arrival','nights','guests'])by(id).value=trip[id];rebuild()}
by('arrival').min=start;by('arrival').max='2099-12-24';
function rebuild(){
 const ok=by('arrival').validity.valid&&good(by('arrival').value);by('error').textContent=ok?'':'Choose an arrival from today through 24 Dec 2099 to save or export a trip.';
 for(const i of ['first','second','export'])by(i).disabled=!ok;
 if(ok)trip.arrival=by('arrival').value;
 trip.guests=Number(by('guests').value);trip.nights=Number(by('nights').value);
 const copy=read(trip);if(copy.room!==trip.room)notice('Room changed to fit your group');Object.assign(trip,copy);
 all('[data-room]').forEach((btn,i)=>{btn.disabled=i+2<trip.guests;btn.setAttribute('aria-pressed',String(trip.room===i));btn.textContent=btn.disabled?'Fits up to '+(i+2):trip.room===i?'✓ '+titles[i]+' selected':'Choose '+titles[i]});
 const e=by('estimate');e.replaceChildren(el('strong',titles[trip.room]+' · €'+total(trip)),el('p',ok?fromTo(trip):by('error').textContent),el('p',trip.nights+' × €'+prices[trip.room]+' for the room, '+trip.guests+' guest'+(trip.guests===1?'':'s')));
 const d=by('days');d.replaceChildren();trip.days.forEach((v,i)=>{const label=el('label',ok?pretty(later(trip.arrival,i)):'Day '+(i+1)),select=el('select');select.id='day'+i;
 for(const n of [-1,0,1,2])select.add(new Option((trip.picks.includes(n)?'★ ':'')+walkName(n),String(n)));select.value=v;select.onchange=()=>{trip.days[i]=Number(select.value);save(trip)};label.append(select);d.append(label)});
 save(trip)
}
function updatePicks(){all('#trails button').forEach((b,i)=>{const added=trip.picks.includes(i);b.textContent=added?'★ Saved walk':'☆ Save walk';b.setAttribute('aria-label',(added?'Remove ':'Save ')+hikes[i][0]);b.setAttribute('aria-pressed',String(added))})}
hikes.forEach(([name,time,desc],i)=>{const a=el('article'),text=el('div');text.append(el('h3',name),el('strong',time),el('p',desc));a.append(text,action('',()=>{trip.picks=trip.picks.includes(i)?trip.picks.filter(n=>n!==i):trip.picks.concat(i);updatePicks();rebuild()}));by('trails').append(a)});
function compare(){const p=by('plans');p.replaceChildren();trip.plans.forEach((t,i)=>{if(!t)return;
 const item=el('article'),letter='AB'[i],v=el('div');v.append(el('strong',letter+' · '+outline(t)),el('p',t.days.map(walkName).join(' → ')));
 item.append(v,action('Restore '+letter,()=>{Object.assign(trip,read(t));sync();by('arrival').focus()}),action('Delete '+letter,()=>{trip.plans[i]=null;save(trip);compare();by('first').focus()}));p.append(item)});
 const [a,b]=trip.plans;by('difference').textContent=a&&b?'B compared with A　'+(total(b)>=total(a)?'+':'−')+'€'+Math.abs(total(b)-total(a))+' for the full stay.':''}
for(const id of ['arrival','nights','guests'])by(id).oninput=rebuild;
all('[data-room]').forEach((b,i)=>b.onclick=()=>{trip.room=i;rebuild();notice(titles[i]+' · €'+total(trip)+' for your stay')});
['first','second'].forEach((id,i)=>by(id).onclick=()=>{trip.plans[i]=read(trip);save(trip);compare();notice('Trip '+'AB'[i]+' saved')});
by('export').onclick=()=>download('orlahaus-stay.txt',['ORLAHAUS / MY STAY',outline(trip),...itinerary(trip),'','Saved walks',...trip.picks.map(i=>hikes[i].join(' · ')),...trip.plans.flatMap((t,i)=>t?['','Trip '+'AB'[i],outline(t),...itinerary(t)]:[]),by('difference').textContent,'','Fictional routes and rates. Planning only. No booking or navigation.']);
sync();updatePicks();compare()
