'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const money=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:2});
 const examples=[
  {id:1,name:'Catalog format converter',area:'Data automation',revenue:16000,cost:3000,minutes:20,payment:true,ai:true},
  {id:2,name:'Workshop transcript index',area:'Document workflow',revenue:8500,cost:2100,minutes:25,payment:true,ai:null},
  {id:3,name:'Appointment email templates',area:'Business operations',revenue:12000,cost:10800,minutes:30,payment:true,ai:true},
  {id:4,name:'Stock report clean-up',area:'Data automation',revenue:9000,cost:null,minutes:15,payment:true,ai:true},
  {id:5,name:'Daily dispatch concierge',area:'Business operations',revenue:24000,cost:15000,minutes:90,payment:true,ai:true}
 ];
 const batch=[
  {id:6,name:'Event attendance export',area:'Data automation',revenue:14000,cost:3600,minutes:15,payment:true,ai:true},
  {id:7,name:'Newsletter handoff pack',area:'Document workflow',revenue:11000,cost:2600,minutes:20,payment:null,ai:true}
 ];
 const filters=[...$('radar-filters').querySelectorAll('button')];
 const list=$('radar-results'),sort=$('radar-sort'),run=$('run-demo'),status=$('scan-status');
 let phase='idle',filter='All';
 const known=r=>r.revenue!==null&&r.cost!==null;
 const profit=r=>known(r)?r.revenue-r.cost:null;
 const margin=r=>known(r)?profit(r)/r.revenue*100:null;
 const euro=c=>c===null?'Unknown':money.format(c/100);
 const verdict=r=>{
  if(r.minutes!==null&&r.minutes>30)return ['Parked','Exceeds the 30-minute owner-time limit.'];
  if(r.payment===false||r.ai===false)return ['Parked','Payment or AI delivery is explicitly unavailable.'];
  if(known(r)&&profit(r)*10<r.revenue)return ['Parked','Below the 10% cash margin threshold.'];
  if(!known(r))return ['Research','Delivery cost is not confirmed.'];
  if(r.minutes===null)return ['Research','Owner time is not confirmed.'];
  if(r.payment!==true)return ['Research','Payment route still needs evidence.'];
  if(r.ai!==true)return ['Research','AI delivery still needs evidence.'];
  return ['Ready','Passes all demo checks; human review still comes first.'];
 };
 function element(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 }
 function row(r){
  const [label,reason]=verdict(r), card=element('article',undefined,'radar-card');
  card.dataset.stage=label.toLowerCase();
  const head=element('div',undefined,'radar-card-top');
  const info=element('div');
  info.append(element('p',r.area,'radar-area'),element('h3',r.name));
  head.append(info,element('span',label,'radar-stage'));
  const values=element('dl',undefined,'radar-values');
  const m=margin(r);
  for(const [key,value] of [['Fee',euro(r.revenue)],['Cash left',euro(profit(r))],['Margin',m===null?'Unknown':m.toFixed(1)+'%'],['Owner time',r.minutes===null?'Unknown':r.minutes+' min']]){
   const cell=element('div');cell.append(element('dt',key),element('dd',value));values.append(cell);
  }
  const detail=element('details');detail.append(element('summary','Why this status?'),element('p',reason));
  card.append(head,values,detail);
  return card;
 }
 function render(){
  const counts={Ready:0,Research:0,Parked:0};
  for(const r of examples)counts[verdict(r)[0]]++;
  for(const key of Object.keys(counts))$(key.toLowerCase()+'-count').textContent=String(counts[key]);
  const key=sort.value;
  const rows=examples.filter(r=>filter==='All'||verdict(r)[0]===filter).sort((a,b)=>{
   if(key==='profit'||key==='margin'){
    const get=key==='profit'?profit:margin;
    return (get(b)??-Infinity)-(get(a)??-Infinity)||b.id-a.id;
   }
   return b.id-a.id;
  });
  list.replaceChildren(...rows.map(row));
  if(!rows.length)list.append(element('p','No sample opportunities in this view.'));
 }
 for(const button of filters)button.addEventListener('click',()=>{
  filter=button.dataset.filter;
  for(const next of filters)next.setAttribute('aria-pressed',String(button===next));
  render();
 });
 sort.addEventListener('change',render);
 run.addEventListener('click',()=>{
  if(phase!=='idle')return;
  phase='running';run.setAttribute('aria-disabled','true');status.textContent='Sample scan queued…';
  window.setTimeout(()=>{phase='reviewing';status.textContent='Checking fictional evidence and costs…';},400);
  window.setTimeout(()=>{examples.push(...batch);phase='complete';run.textContent='Sample scan complete';status.textContent='Sample scan complete. Two fictional items added. No external scan was run.';render();},1000);
 });
 render();
})();
