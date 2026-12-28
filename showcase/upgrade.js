(function upgrade(){
"use strict";
const d=document.getElementById("demo"),kind=document.body.dataset.demo,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)],btn=(id,t,attrs="")=>`<button type="button" data-plus="${id}" ${attrs}>${t}</button>`,shell=(html)=>{let n=document.createElement("section");n.className="rule";n.innerHTML=html;d.append(n);return n};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v)), motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;
const palette=["#c5fc88","#8ad5d4","#fbc78a","#9baafc","#c5a5ef","#efaa9b"];
function sphere(ctx,x,y,r,light,dark,ring=false){
 let g=ctx.createRadialGradient(x-r*.35,y-r*.33,Math.max(.4,r*.05),x,y,r);g.addColorStop(0,light);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 if(ring){ctx.strokeStyle=light;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,r*1.65,r*.48,-.3,0,Math.PI*2);ctx.stroke()}
}
function orbiter(canvas,{fn,hit,onReset}){
 const ctx=canvas.getContext("2d");let yaw=.2,pitch=-.2,z=1,spin=false,f=0,then=0,start=null,moved=false,inside=null;
 const api={draw,zoom:n=>{z=clamp(n,.6,1.8);draw()},setSpin:s=>{spin=s;if(spin){then=0;f=requestAnimationFrame(loop)}else cancelAnimationFrame(f);},reset:()=>{yaw=.2;pitch=-.2;z=1;onReset?.();draw()},rotate:a=>{yaw+=a;draw()}};
 const stars=Array.from({length:148},(_,i)=>[((i*13131+539)%911)/911,((i*13733+293)%977)/977,.17+(i%11)*.033,i%19===0?1.9:.9]);
 function loop(t){if(!spin)return;if(then)yaw+=(t-then)*.00022;then=t;draw(t);f=requestAnimationFrame(loop)}
 function draw(t=performance.now()){
 const {width:w,height:h}=canvas,cam=560,xRot=Math.cos(yaw),yRot=Math.sin(yaw),pitchC=Math.cos(pitch),pitchS=Math.sin(pitch);
 const P=(p)=>{const a=p[0]*xRot+p[2]*yRot,c=-p[0]*yRot+p[2]*xRot,b=p[1]*pitchC-c*pitchS,depth=p[1]*pitchS+c*pitchC,scale=cam/(cam-depth)*z;return [w/2+a*scale,h/2+b*scale,depth,scale]};
 const bg=ctx.createRadialGradient(w*.52,h*.5,h*.12,w*.48,h*.5,w*.66);bg.addColorStop(0,"#15271d");bg.addColorStop(1,"#070b0c");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 for(const [x,y,a,r] of stars){ctx.fillStyle=`rgba(202,225,199,${a})`;ctx.fillRect(x*w,y*h,r,r);}
 inside=fn({ctx,P,w,h,t,z});
 }
 canvas.addEventListener("pointerdown",e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];moved=false});
 canvas.addEventListener("pointermove",e=>{if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];moved=moved||Math.abs(dx)+Math.abs(dy)>4;yaw+=dx*.009;pitch=clamp(pitch+dy*.009,-1.25,1.25);start=[e.clientX,e.clientY];draw()});
 canvas.addEventListener("pointerup",e=>{if(!moved&&inside){let r=canvas.getBoundingClientRect();hit?.((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height,inside)}start=null});
 canvas.addEventListener("pointercancel",()=>start=null);
 canvas.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","-","+"].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft")yaw-=.12;if(e.key==="ArrowRight")yaw+=.12;if(e.key==="ArrowUp")pitch=clamp(pitch-.12,-1.25,1.25);if(e.key==="ArrowDown")pitch=clamp(pitch+.12,-1.25,1.25);if(e.key==="-")api.zoom(z-.12);if(e.key==="+")api.zoom(z+.12);draw()}});
 return api;
}
if(kind==="nexus"){
const graph=q("svg.graph"), names=["Core","Intake","Indexer","Archive","Console","Inspector","Reports","Policy","Browser"];const points=[[0,0,0],[-162,-54,23],[157,-70,67],[165,87,-35],[-138,91,59],[-68,-104,-121],[54,117,-128],[110,-110,-95],[-109,89,-123]];
let selected=0,flow=true,focus=false,spin=motion,gate="Portfolio",layout="Constellation";const grids=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,2],[2,5],[3,6],[4,8],[5,7],[6,7]];
const ds=[["Control plane","Routes fictional events and links every branch.","All sample modules"],["Input","Collects synthetic summaries from the selected gate.","Core and Indexer"],["Data","Groups mock events by label and timestamp.","Core, Intake and Inspector"],["Storage","Stores sample reports and local snapshots.","Core and Reports"],["Interface","Shows synthetic events in a local timeline.","Core and Browser"],["Review","Highlights example records that need review.","Core, Indexer and Policy"],["Summary","Builds example digests from archived events.","Core, Archive and Policy"],["Governance","Illustrates a fictional release gate and approval state.","Core, Inspector and Reports"],["Public view","Renders sample portfolio data only.","Core and Console"]];
const block=document.createElement("div");block.className="orbit-block";block.innerHTML=`<div class="scopebar"><label>Project gate <select id="gate"><option>Portfolio</option><option>Media studio</option><option>Automation lab</option></select></label><label>Layout <select id="layout-mode"><option>Constellation</option><option>Layers</option><option>Ring</option></select></label>${btn("spin",spin?"Pause orbit":"Start orbit",'aria-pressed="'+spin+'"')}${btn("flow","Flow",'aria-pressed="true"')}${btn("focus","Focus selected",'aria-pressed="false"')}${btn("reset","Reset view")}</div><canvas id="nexus-orbit" class="visual space orbit" width="740" height="465" tabindex="0" aria-label="Interactive three-dimensional graph. Drag or use arrow keys to rotate."></canvas><div class="scopebar bottom"><label>Zoom <input id="orbit-zoom" type="range" min="60" max="180" value="100"></label><output id="orbit-note">Drag to orbit · Select a node for details</output></div>`;
graph.replaceWith(block);
const nav=q(".chips");nav.innerHTML=names.map((n,i)=>`<button type="button" aria-pressed="${i===0}" data-plus="node${i}">${n}</button>`).join("");
const detail=q("#detail"),canvas=q("#nexus-orbit");
const gateNodes=()=>gate==="Media studio"?[0,1,2,3,4,8]:gate==="Automation lab"?[0,1,2,5,6,7]:names.map((_,i)=>i);
const pick=(i)=>{if(!gateNodes().includes(i))return;selected=i;const [label,desc,links]=ds[i];detail.innerHTML=`<span class="tag">${label} · ${gate}</span><h2>${names[i]}</h2><p>${desc}</p><dl class="facts"><div><dt>Connected modules</dt><dd>${links}</dd></div><div><dt>Source</dt><dd>Built-in demonstration data</dd></div><div><dt>Gate</dt><dd>${gate}</dd></div></dl><div class="telemetry"><span>01</span> Sample event received<br><span>02</span> Routed to ${names[i]}<br><span>03</span> Detail panel updated</div>`;qa("[data-plus^=node]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.plus.slice(4)===i)));engine.draw()};
const engine=orbiter(canvas,{fn:({ctx,P,t})=>{
const live=gateNodes(),positioned=points.map((p,i)=>{if(!i||layout==="Constellation")return p;const a=(i-1)/8*Math.PI*2;return layout==="Ring"?[Math.cos(a)*166,Math.sin(a*2)*28,Math.sin(a)*166]:[((i-1)%4-1.5)*82,i<5?-72:77,i<5?35:-72]});const v=positioned.map(P);ctx.lineWidth=1.5;
for(let [n,[i,j]] of grids.entries()){if(!live.includes(i)||!live.includes(j)||focus&&i!==selected&&j!==selected)continue;const [a,b]=[v[i],v[j]];ctx.strokeStyle=i===selected||j===selected?"#9ac07c":"#50664f";ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();if(flow){let k=(t/2400+n*.179)%1;ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,2.4,0,Math.PI*2);ctx.fillStyle="#d6ffad";ctx.fill()}}
for(let i of live.sort((a,b)=>v[a][2]-v[b][2])){const [x,y,,s]=v[i],r=(i===0?22:14)*s;ctx.globalAlpha=!focus||i===selected||grids.some(e=>e.includes(i)&&e.includes(selected))?1:.27;sphere(ctx,x,y,r,palette[i%6],"#243d28");ctx.beginPath();ctx.arc(x,y,r+5,0,Math.PI*2);ctx.strokeStyle=i===selected?"#e1ffb5":"#688160";ctx.stroke();ctx.fillStyle="#f2f6ec";ctx.textAlign="center";ctx.font="600 15px system-ui";ctx.fillText(names[i],x,y+r+20);ctx.globalAlpha=1;}
return v;
},hit:(x,y,v)=>{const hits=gateNodes().filter(i=>Math.hypot(v[i][0]-x,v[i][1]-y)<28*v[i][3]);if(hits.length)pick(hits.sort((a,b)=>v[b][2]-v[a][2])[0])},onReset:()=>q("#orbit-zoom").value=100});
d.addEventListener("click",e=>{const b=e.target.closest("[data-plus]");if(!b)return;const id=b.dataset.plus;if(id.startsWith("node"))pick(+id.slice(4));if(id==="reset"){engine.reset();pick(0)}if(id==="spin"){spin=!spin;b.textContent=spin?"Pause orbit":"Start orbit";b.setAttribute("aria-pressed",spin);engine.setSpin(spin);engine.draw()}if(id==="flow"){flow=!flow;b.setAttribute("aria-pressed",flow);engine.draw()}if(id==="focus"){focus=!focus;b.setAttribute("aria-pressed",focus);engine.draw()}});
q("#orbit-zoom").addEventListener("input",e=>engine.zoom(+e.target.value/100));q("#layout-mode").addEventListener("change",e=>{layout=e.target.value;engine.draw()});q("#gate").addEventListener("change",e=>{gate=e.target.value;const enabled=gateNodes();qa("[data-plus^=node]").forEach(b=>b.hidden=!enabled.includes(+b.dataset.plus.slice(4)));pick(0)});
pick(0);engine.setSpin(spin);
}
if(kind==="universe"){
const base=q("canvas"),other=base.cloneNode(true);other.id="world-orbit";other.width=740;other.height=455;other.tabIndex=0;other.setAttribute("aria-label","Three-dimensional sample planet system. Drag or use arrow keys.");base.replaceWith(other);
q("#zoom").min=60;q("#zoom").max=180;let selected=0,spin=motion,orbits=true;
const N=["Aster","Vela","Nacre"],orbitsR=[74,140,210],S=[11,17,26],C=["#eca976","#a6d9fc","#d0c3f4"];
const controls=document.createElement("div");controls.className="scopebar";controls.innerHTML=btn("spin",spin?"Pause orbit":"Start orbit",'aria-pressed="'+spin+'"')+btn("paths","Orbital paths",'aria-pressed="true"');q(".visual-controls").after(controls);
const engine=orbiter(other,{fn:({ctx,P,t})=>{
const v=[];
const core=P([0,0,0]);sphere(ctx,core[0],core[1],19*core[3],"#fff5b5","#945020");
for(let i=0;i<3;i++){const r=orbitsR[i],tilt=.2+i*.12;
const V=a=>[r*Math.cos(a),r*Math.sin(a)*tilt,r*Math.sin(a)];
if(orbits){ctx.lineWidth=1;ctx.strokeStyle=i===selected?"#8eaa6e":"#4d6549";ctx.beginPath();for(let j=0;j<=96;j++){const p=P(V(j/96*Math.PI*2));j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.stroke()}
const a=.68+i*2.35,vv=P(V(a));v.push(vv);
}
for(const i of [0,1,2].sort((a,b)=>v[a][2]-v[b][2])){const [x,y,,s]=v[i];sphere(ctx,x,y,S[i]*s,C[i],"#232739",i===1);if(i===selected){ctx.strokeStyle="#caff9b";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,S[i]*s+7,S[i]*s+7,0,0,Math.PI*2);ctx.stroke();ctx.font="600 15px system-ui";ctx.fillStyle="#f0fae4";ctx.textAlign="center";ctx.fillText(N[i],x,y+S[i]*s+23)}}
return v;
},hit:(x,y,v)=>{const i=v.findIndex((p,i)=>Math.hypot(p[0]-x,p[1]-y)<(S[i]+12)*p[3]);if(i>=0)q('[data-id="world'+i+'"]').click()},onReset:()=>q("#zoom").value=100});
d.addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;let id=b.dataset.id,p=b.dataset.plus;if(id==="left")engine.rotate(-.27);if(id==="right")engine.rotate(.27);if(id==="reset"){selected=0;engine.reset()}if(id?.startsWith("world")){selected=+id.slice(5);engine.draw()}if(p==="spin"){spin=!spin;b.textContent=spin?"Pause orbit":"Start orbit";b.setAttribute("aria-pressed",spin);engine.setSpin(spin);engine.draw()}if(p==="paths"){orbits=!orbits;b.setAttribute("aria-pressed",orbits);engine.draw()}});
q("#zoom").addEventListener("input",e=>engine.zoom(+e.target.value/100));engine.draw();engine.setSpin(spin);
}
if(kind==="cliproom"){
let selected=0,saved=new Set;
const names=["Grid in motion","Afterimage","Pulse study","Contour stack","Light sweep","Blue interval"];
const box=shell(`<div class="scopebar"><h2>My collection</h2>${btn("save","Save current clip","class=\"primary\"")}</div><div id="collection" aria-live="polite"></div><p class="muted">Saved examples stay in this preview session only.</p>`);box.classList.add("extra");
const refresh=()=>{box.querySelector("#collection").innerHTML=saved.size?[...saved].map(i=>`<div class="row"><strong>${names[i]}</strong><div>${btn("open"+i,"Open clip")} ${btn("remove"+i,"Remove")}</div></div>`).join(""):'<p class="muted">No saved clips. Choose a clip and save it to start a collection.</p>';box.querySelector('[data-plus="save"]').textContent=saved.has(selected)?"Already in collection":"Save current clip";box.querySelector('[data-plus="save"]').disabled=saved.has(selected)};
d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.id,p=b.dataset.plus;if(id?.startsWith("clip"))selected=+id.slice(4);if(p==="save")saved.add(selected);else if(p?.startsWith("remove"))saved.delete(+p.slice(6));else if(p?.startsWith("open")){q("#category").value="All";q("#query").value="";q("#query").dispatchEvent(new Event("input"));q('[data-id="clip'+p.slice(4)+'"]').click();q("canvas").scrollIntoView({block:"start",behavior:motion?"smooth":"auto"})}refresh()});refresh();
}
if(kind==="music"){
let queue=[],cur=0,t=0,play=false,tm=0;
const names=["Glassy District","Between Platforms","Slow Return","Parallel Hours","Amber Circuit","Overpass Sketch"],dur=[195,252,176,212,188,169];
const box=shell(`<div class="tag">Silent player preview</div><h2 id="now">No track selected</h2><div class="bars" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i class="h${i%7}"></i>`).join("")}</div><div class="scopebar">${btn("prev","Previous")}${btn("toggle","Play visual preview","class=\"primary\"")}${btn("next","Next")}<label class="flex-fill">Position <input type="range" id="position" min="0" max="200" value="0"></label><output id="timer">0:00</output></div><p class="muted">This player demonstrates queue and timeline controls without streaming audio.</p>`);box.classList.add("extra");
const track=()=>queue[cur],stop=()=>{play=false;clearInterval(tm);tm=0};
const update=()=>{const i=track(),end=dur[i]??200;t=clamp(t,0,end);q("#now").textContent=names[i]??"No track selected";q("#position").value=t;q("#position").max=end;q("#timer").textContent=Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");q('[data-plus="toggle"]').textContent=play?"Pause visual preview":"Play visual preview";qa("[data-plus]").forEach(b=>b.disabled=i===undefined);q("#position").disabled=i===undefined;box.classList.toggle("running",play&&motion)};
const move=(n)=>{cur=clamp(cur+n,0,Math.max(0,queue.length-1));t=0;update()};
q("#position").addEventListener("input",e=>{t=+e.target.value;update()});
d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const id=b.dataset.id,p=b.dataset.plus;if(id?.startsWith("add"))queue.push(+id.slice(3));if(id?.startsWith("del")){queue.splice(+id.slice(3),1);cur=clamp(cur,0,queue.length-1);t=0}if(id?.startsWith("up")){const i=+id.slice(2);[queue[i-1],queue[i]]=[queue[i],queue[i-1]]}if(id==="clear"){queue=[];cur=0;t=0;stop()}if(p==="prev")move(-1);if(p==="next")move(1);if(p==="toggle"){if(play)stop();else{play=true;tm=setInterval(()=>{if(++t>dur[track()]){if(cur<queue.length-1)move(1);else{t=0;stop()}}update()},1000)}}update()});update();
}
if(kind==="radio"){
const shows=[["Signal One","Urban","Off the Grid","16:00","The Neighborhood","17:00"],["Late Circuit","Electronic","Night Lines","20:00","Circuit Sketches","19:30"],["Dust and Light","Eclectic","The Soft Hours","21:00","Afterglow","18:00"]];
let i=0,active=false;
const box=shell(`<div class="tag">Visual tuner</div><div class="scopebar"><h2 id="tuner-title"></h2>${btn("tune","Tune in visually","class=\"primary\"")}</div><div class="bars" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i class="h${i%7}"></i>`).join("")}</div><div id="program-info" aria-live="polite"></div><p class="muted">Visual demonstration only. No live station, no stream or audio.</p>`);box.classList.add("extra");
const draw=()=>{const [station,genre,today,at,tomorrow,bt]=shows[i];q("#tuner-title").textContent=station+" · "+genre;const day=q("#day").value;q("#program-info").innerHTML=`<p>${day==="Today"?today+" · "+at:day==="Tomorrow"?tomorrow+" · "+bt:today+" · "+at+" / "+tomorrow+" · "+bt}</p>`;q('[data-plus="tune"]').textContent=active?"Pause visual tuner":"Tune in visually";box.classList.toggle("running",active&&motion)};
q("#day").addEventListener("change",draw);d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.id?.startsWith("station"))i=+b.dataset.id.slice(7);if(b.dataset.plus==="tune")active=!active;draw()});draw();
}
if(kind==="cyber"){
const box=shell(`<div class="scopebar"><h2>Sample review checklist</h2>${btn("reset","Reset checklist")}</div><div class="stack"><label class="task"><input type="checkbox"> Confirm ownership records are complete</label><label class="task"><input type="checkbox"> Verify the sample change approval</label><label class="task"><input type="checkbox"> Record the example certificate evidence</label></div><output id="done" aria-live="polite"></output><p class="muted">A local exercise only. Checking a box does not affect a real system.</p>`);box.classList.add("extra");
const update=()=>{q("#done").textContent=box.querySelectorAll(":checked").length+" of 3 review steps marked complete"};
box.addEventListener("change",update);box.addEventListener("click",e=>{if(e.target.dataset.plus==="reset"){box.querySelectorAll("input").forEach(i=>i.checked=false);update()}});update();
}
})();
