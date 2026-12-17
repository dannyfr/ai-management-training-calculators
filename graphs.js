'use strict';
// Interactive charts; all samples are calculated from the current scenario.
function graphModel(id,v,mode,C){
 const series=(name,f)=>({name,f});
 const mark=(key,x,y,seriesIndex=0,axis="x",invert=null)=>({key,x,y,seriesIndex,axis,invert});
 switch(id){
 case "compliance":{
  const lo=Math.max(1,Math.min(v.small,v.large)/10),hi=Math.max(lo*10,v.small*10,v.large*10);
  const f=x=>v.fixed/x;
  return {title:"Fixed compliance cost per customer",xLabel:"Customers (log scale)",yLabel:"USD / customer / year"+(v.fixed>0?" (log scale)":""),lo,hi,logX:true,logY:v.fixed>0,series:[series("Allocated cost",f)],marks:[mark("small",v.small,f(v.small)),mark("large",v.large,f(v.large))],note:"Drag either customer-base marker. A logarithmic scale shows differences in provider size."};
 }
 case "workflow":{
  const key=mode==="accept"?"accept":"reviewMinutes",lo=key==="accept"?1:0,hi=key==="accept"?100:Math.max(10,v.reviewMinutes*2);
  const f=x=>C.workflow({...v,[key]:x});
  const unit=x=>f(x).unit,base=x=>{const r=f(x);return r.accepted>0?r.inference/r.accepted:null;};
  const current=v[key],y=unit(current);
  return {title:"Unit cost sensitivity",xLabel:key==="accept"?"Accepted outputs (%)":"Review minutes per task",yLabel:"USD / accepted output",lo,hi,series:[series("Total cost / accepted output",unit),series("Inference only / accepted output",base)],marks:y===null||current<lo?[]:[mark(key,current,y)],note:"Drag the selected point to change "+(key==="accept"?"acceptance rate. Zero acceptance leaves unit cost undefined.":"review time.")};
 }
 case "tco":{
  const f=x=>v.cloud*x,g=x=>v.initial+v.local*x;
  const b=C.tco(v).breakEven,hi=v.months;
  return {title:"Cumulative cost and break-even",xLabel:"Months",yLabel:"Cumulative USD",lo:0,hi,series:[series("Cloud",f),series("Local",g)],marks:[mark("cloud",hi,f(hi),0,"y",y=>y/hi),mark("local",hi,g(hi),1,"y",y=>(y-v.initial)/hi),mark("initial",0,g(0),1,"y",y=>y)],cross:b!==null&&b<=hi?{x:b,y:f(b),label:"Break-even "+b.toFixed(2)+" mo"}:null,note:"Drag line endpoints vertically to adjust monthly costs, or the local starting point to change setup cost. The horizon slider sets the time axis."};
 }
 case "memory":{
  const hi=Math.max(100,v.parameters*1.5);
  const values=[v.bits,...[4,8,16].filter(b=>b!==v.bits)];
  return {title:"Weight storage by model size",xLabel:"Parameters (billions)",yLabel:"Decimal GB",lo:0,hi,series:values.map((bits,i)=>series((i===0?"Selected: ":"")+bits+" bits",x=>C.memory({parameters:x,bits}).gb)),marks:[mark("parameters",v.parameters,C.memory(v).gb)],note:"Drag the selected model-size point. These curves show raw weights only, not total VRAM."};
 }
 case "zero":{
  const hi=Math.max(1000,v.n*2);
  const f=x=>C.zero({n:Math.max(1,Math.round(x)),confidence:v.confidence}).exact;
  return {title:"Upper failure probability after zero observed failures",xLabel:"Independent tests (log scale)",yLabel:"Upper bound (%) · log scale",lo:1,hi,logX:true,logY:true,series:[series(v.confidence+"% confidence",f)],marks:[mark("n",v.n,C.zero(v).exact)],note:"Drag the test-count marker. Logarithmic axes expose the diminishing bound across orders of magnitude."};
 }
 case "capacity":{
  const f=x=>C.capacity({...v,reduction:x});
  return {title:"From time reduction to usable capacity",xLabel:"Task time reduction (%)",yLabel:"Hours per week",lo:0,hi:100,series:[series("Gross time freed",x=>f(x).gross),series("Usable recovered capacity",x=>f(x).usable)],marks:[mark("reduction",v.reduction,f(v.reduction).usable,1)],note:"Drag the usable-capacity point along the curve to change task time reduction. Other assumptions remain adjustable below."};
 }
 case "roi":{
  if(mode==="recovery"){
   const f=x=>C.roi({...v,recovery:x}).economicROI,r=C.roi(v);
   return {title:"Economic ROI sensitivity to productive recovery",xLabel:"Productive recovery (%)",yLabel:"Economic ROI (%)",lo:0,hi:100,series:[series("Economic ROI",f),series("Break-even",()=>0)],marks:r.economicROI===null?[]:[mark("recovery",v.recovery,r.economicROI)],cross:r.threshold!==null&&r.threshold>=0&&r.threshold<=100?{x:r.threshold,y:0,label:"Break-even "+r.threshold.toFixed(1)+"%"}:null,note:"Drag the point along the ROI curve. Negative gross time savings are counted in full; zero total cost leaves ROI undefined."};
  }
  const r=C.roi(v),f=x=>r.monthly*x,g=x=>v.initial+v.recurring*x;
  return {title:"Cumulative economic value and cost",xLabel:"Months",yLabel:"IDR millions",lo:0,hi:v.months,series:[series("Capacity value proxy",x=>f(x)/1e6),series("Incremental cost",x=>g(x)/1e6)],marks:[mark("months",v.months,f(v.months)/1e6),mark("recurring",v.months,g(v.months)/1e6,1,"y",y=>(y*1e6-v.initial)/v.months),mark("initial",0,g(0)/1e6,1,"y",y=>y*1e6)],cross:r.breakEven!==null&&r.breakEven<=v.months?{x:r.breakEven,y:f(r.breakEven)/1e6,label:"Break-even "+r.breakEven.toFixed(2)+" mo"}:null,note:"Drag the cost endpoints to edit setup or monthly cost. To vary recovery, select the sensitivity view. Capacity value is an economic proxy, not cash."};
 }
 default:return null;
 }
}
function mountGraph(d,host,entries,onChange,read,C){
 const ns="http://www.w3.org/2000/svg";
 const colors=["#D9AC68","#91B8AA","#E8E6D9","#E69A90"];
 const W=740,H=340,L=83,R=24,T=20,B=58,PW=W-L-R,PH=H-T-B;
 const make=(tag,attrs={},text)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;};
 const html=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const box=html("figure","live-graph"),heading=html("figcaption","graph-heading"),label=html("div","graph-title"),controls=html("div","graph-controls"),legend=html("div","graph-legend"),svg=make("svg",{viewBox:`0 0 ${W} ${H}`,role:"group","aria-label":"Interactive sensitivity graph"}),readout=html("div","graph-readout"),note=html("p","graph-note");
 heading.append(label,controls);box.append(heading,legend,svg,readout,note);host.insertBefore(box,host.querySelector(".layout"));
 let mode=d.id==="roi"?"recovery":"review",model=null,axes=null,drag=null,hover=null,last=null;
 const nf=(x)=>!Number.isFinite(x)?"Undefined":new Intl.NumberFormat("en-US",{maximumSignificantDigits:4,notation:Math.abs(x)>=1e6?"compact":"standard"}).format(x);
 const valid=(x)=>typeof x==="number"&&Number.isFinite(x);
 if(d.id==="roi"||d.id==="workflow"){
  const select=html("select","graph-mode");select.setAttribute("aria-label","Graph sensitivity variable");
  const opts=d.id==="roi"?[["recovery","Recovery sensitivity"],["time","Cumulative value / cost"]]:[["review","Review time sensitivity"],["accept","Acceptance sensitivity"]];
  for(const [v,l] of opts){const o=html("option","",l);o.value=v;select.append(o);}
  select.value=mode;select.onchange=()=>{mode=select.value;hover=null;draw(read());};controls.append(select);
 }
 const scale=(a,b,log)=>{const t=x=>log?Math.log(x):x,inv=x=>log?Math.exp(x):x;let aa=t(a),bb=t(b);if(aa===bb){aa-=.5;bb+=.5;}return {to:x=>(t(x)-aa)/(bb-aa),from:x=>inv(aa+x*(bb-aa))};};
 const sample=(m,n=140)=>Array.from({length:n+1},(_,i)=>m.logX?Math.exp(Math.log(m.lo)+(Math.log(m.hi)-Math.log(m.lo))*i/n):m.lo+(m.hi-m.lo)*i/n);
 function getAxes(m){
  const xs=sample(m),ys=m.series.flatMap(s=>xs.map(s.f)).filter(v=>valid(v)&&(!m.logY||v>0));
  let lo=ys.length?Math.min(...ys):0,hi=ys.length?Math.max(...ys):1;
  if(m.logY){lo=Math.max(Number.MIN_VALUE,lo*.85);hi=Math.max(lo*1.2,hi*1.15);}
  else{lo=Math.min(0,lo);hi=Math.max(0,hi);const span=hi-lo||1;lo=lo<0?lo-.08*span:lo;hi=hi+.12*span;if(hi===lo)hi=lo+1;}
  return {x:scale(m.lo,m.hi,m.logX),y:scale(lo,hi,m.logY),lo,hi,xlo:m.lo,xhi:m.hi};
 }
 const px=x=>L+PW*axes.x.to(x),py=y=>T+PH*(1-axes.y.to(y));
 const addText=(x,y,t,attrs={})=>svg.append(make("text",{x,y,class:"graph-axis",...attrs},t));
 function showAt(x){
  if(!model||!valid(x))return;
  const xLabel=model.xLabel.replace(" (log scale)","");
  readout.replaceChildren(html("span","graph-readout-x",xLabel+": "+nf(x)));
  model.series.forEach((s,i)=>{const t=html("span","",s.name+": "+nf(s.f(x)));t.style.color=colors[i%colors.length];readout.append(t);});
  if(model.cross)readout.append(html("span","graph-break",model.cross.label));
 }
 function paint(){
  svg.replaceChildren();legend.replaceChildren();
  if(!model){label.textContent="Enter valid assumptions to display the graph";readout.textContent="";note.textContent="";return;}
  label.textContent=model.title;note.textContent=model.note;
  const clipId="plot-"+d.id,defs=make("defs"),clip=make("clipPath",{id:clipId});clip.append(make("rect",{x:L,y:T,width:PW,height:PH}));defs.append(clip);svg.append(defs);
  for(let i=0;i<=5;i++){const f=i/5,y=T+PH*(1-f),x=L+PW*f;svg.append(make("line",{x1:L,x2:W-R,y1:y,y2:y,class:"graph-grid"}));addText(L-10,y+4,nf(axes.y.from(f)),{"text-anchor":"end"});addText(x,H-B+20,nf(axes.x.from(f)),{"text-anchor":"middle"});}
  svg.append(make("path",{d:`M ${L} ${T} V ${H-B} H ${W-R}`,class:"graph-frame"}));
  addText((L+W-R)/2,H-9,model.xLabel,{"text-anchor":"middle"});addText(16,T+PH/2,model.yLabel,{"text-anchor":"middle",transform:`rotate(-90 16 ${T+PH/2})`});
  const plot=make("g",{"clip-path":`url(#${clipId})`});svg.append(plot);
  const xs=sample(model);
  model.series.forEach((s,i)=>{
   const sw=html("span","graph-key");const chip=html("i","graph-swatch");chip.style.backgroundColor=colors[i%colors.length];if(i)chip.classList.add("dashed");sw.append(chip,document.createTextNode(s.name));legend.append(sw);
   let path="",open=false;for(const x of xs){const y=s.f(x);if(!valid(y)||(model.logY&&y<=0)){open=false;continue;}path+=(open?" L ":" M ")+px(x).toFixed(2)+" "+py(y).toFixed(2);open=true;}
   plot.append(make("path",{d:path,fill:"none",stroke:colors[i%colors.length],"stroke-width":2.7,"stroke-dasharray":i?"8 5":"none","vector-effect":"non-scaling-stroke"}));
  });
  if(model.cross&&valid(model.cross.y)){const {x,y,label:t}=model.cross;plot.append(make("line",{x1:px(x),x2:px(x),y1:T,y2:H-B,stroke:"#B8BEB7","stroke-dasharray":"3 4"}),make("circle",{cx:px(x),cy:py(y),r:5,fill:"#E8E6D9"}));readout.dataset.cross=t;}else delete readout.dataset.cross;
  if(hover!==null){plot.append(make("line",{x1:px(hover),x2:px(hover),y1:T,y2:H-B,class:"graph-cursor"}));}
  model.marks.forEach((m,i)=>{
   if(!valid(m.y)||(model.logY&&m.y<=0))return;
   const x=px(m.x),y=py(m.y);
   if(!Number.isFinite(x)||!Number.isFinite(y))return;
   const g=make("g",{"data-marker":i,tabindex:0,role:"slider","aria-label":"Adjust "+entries.find(e=>e.f.key===m.key)?.f.label,"aria-valuenow":last[m.key],"aria-valuemin":entries.find(e=>e.f.key===m.key)?.f.min,"aria-valuemax":entries.find(e=>e.f.key===m.key)?.f.max,class:"graph-handle "+(m.axis==="y"?"vertical":"horizontal")});
   g.append(make("circle",{cx:x,cy:y,r:13,fill:"transparent"}),make("circle",{cx:x,cy:y,r:6.5,fill:colors[m.seriesIndex%colors.length],stroke:"#171918","stroke-width":2}),make("title",{},m.key+": "+nf(last[m.key])+"; drag "+(m.axis==="y"?"vertically":"horizontally")));svg.append(g);
   g.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key))return;e.preventDefault();const ent=entries.find(a=>a.f.key===m.key),f=ent.f;const step=f.step*(e.shiftKey?10:1);const target=e.key==="Home"?f.min:e.key==="End"?f.max:last[m.key]+(["ArrowLeft","ArrowDown"].includes(e.key)?-step:step);set(m.key,target);svg.querySelector('[data-marker="'+i+'"]')?.focus();});
  });
  const selected=hover??model.marks[0]?.x??model.lo;showAt(selected);
 }
 function draw(v){last=v;model=v?graphModel(d.id,v,mode,C):null;if(model&&!drag)axes=getAxes(model);if(model&&hover!==null)hover=Math.max(model.lo,Math.min(model.hi,hover));paint();}
 function set(key,value){const e=entries.find(a=>a.f.key===key);if(!e||!valid(value))return;const f=e.f;let x=f.min+Math.round((value-f.min)/f.step)*f.step;x=Math.max(f.min,Math.min(f.max,x));e.input.value=Number(x.toFixed(8));onChange();}
 function coord(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
 svg.addEventListener("pointerdown",e=>{if(!model||e.button!==0)return;const g=e.target.closest("[data-marker]");if(!g)return;const m=model.marks[Number(g.getAttribute("data-marker"))];if(!m)return;drag={m,id:e.pointerId};svg.setPointerCapture(e.pointerId);e.preventDefault();});
 svg.addEventListener("pointermove",e=>{if(!model||!axes)return;const p=coord(e);const xx=Math.max(0,Math.min(1,(p.x-L)/PW)),yy=Math.max(0,Math.min(1,1-(p.y-T)/PH));if(drag){const m=drag.m;hover=null;set(m.key,m.axis==="y"?m.invert(axes.y.from(yy)):axes.x.from(xx));}else{if(p.x<L||p.x>W-R||p.y<T||p.y>H-B)return;hover=axes.x.from(xx);showAt(hover);const old=svg.querySelector(".graph-cursor");if(old){old.setAttribute("x1",px(hover));old.setAttribute("x2",px(hover));}else svg.insertBefore(make("line",{x1:px(hover),x2:px(hover),y1:T,y2:H-B,class:"graph-cursor"}),svg.querySelector(".graph-handle"));}});
 const finish=()=>{if(drag){drag=null;hover=null;draw(read());}};
 svg.addEventListener("pointerup",finish);svg.addEventListener("pointercancel",finish);svg.addEventListener("lostpointercapture",finish);svg.addEventListener("pointerleave",()=>{if(!drag){hover=null;paint();}});
 return {draw};
}
function mountScore(d,host,weights,ratings,onChange){
 const box=document.createElement("figure");box.className="live-graph score-plot";const h=document.createElement("figcaption");h.className="graph-title";h.textContent="Criterion ratings and weighted contributions";box.append(h);
 const note=document.createElement("p");note.className="graph-note";note.textContent="Select a discrete point on a rating row to update the scorecard. Unknown remains unresolved; mandatory gates stay separate.";const rows=[];
 d.score.criteria.forEach((criterion,i)=>{const row=document.createElement("div");row.className="rating-row";const name=document.createElement("span");name.textContent=criterion;const track=document.createElement("div");track.className="rating-track";const buttons=[];for(let j=1;j<=5;j++){const b=document.createElement("button");b.type="button";b.textContent=j;b.setAttribute("aria-label",criterion+" rating "+j);b.onclick=()=>{ratings[i].value=String(j);onChange();};track.append(b);buttons.push(b);}const value=document.createElement("span");value.className="rating-value";row.append(name,track,value);box.append(row);rows.push({buttons,value});});box.append(note);host.insertBefore(box,host.querySelector(".layout"));
 return {draw(){const ws=weights.map(w=>w.value===""?NaN:Number(w.value)),sum=ws.reduce((a,b)=>a+b,0);rows.forEach(({buttons,value},i)=>{const rating=ratings[i].value===""?null:Number(ratings[i].value);buttons.forEach((b,j)=>{b.classList.toggle("selected",rating===j+1);b.setAttribute("aria-pressed",String(rating===j+1));});value.textContent=rating===null?"Unknown":sum>0&&Number.isFinite(ws[i])?(100*ws[i]*rating/5/sum).toFixed(1)+" pts":"Undefined";});}};
}
if(typeof module==='object'&&module.exports)module.exports={graphModel};else globalThis.TrainingGraphs={mountGraph,mountScore};
