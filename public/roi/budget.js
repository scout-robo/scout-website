let selected=0;
let mobileDetailsOpen=false;
const mobileDepartments=window.matchMedia('(max-width: 700px)');
function layoutDepartmentDetails(){
 const explorer=app.querySelector('.explorer'),orbit=explorer?.querySelector('.orbit'),panel=explorer?.querySelector('.quick');
 if(!explorer||!orbit||!panel)return;
 explorer.append(panel);
 const buttons=[...orbit.querySelectorAll('[data-node]')];
 buttons.forEach((button,i)=>{
  const active=i===selected&&(!mobileDepartments.matches||mobileDetailsOpen);
  button.classList.toggle('chosen',active);
  button.setAttribute('aria-pressed',String(active));
  if(mobileDepartments.matches){button.setAttribute('aria-expanded',String(active));button.setAttribute('aria-controls','department-details')}
  else{button.removeAttribute('aria-expanded');button.removeAttribute('aria-controls')}
 });
 panel.id='department-details';
 panel.hidden=mobileDepartments.matches&&!mobileDetailsOpen;
 if(mobileDepartments.matches){const rowEnd=buttons[Math.min(selected+(selected%2===0?1:0),buttons.length-1)];rowEnd.after(panel)}
}
mobileDepartments.addEventListener('change',layoutDepartmentDetails);
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const percent=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})+'%';
const train='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="27" y="16" width="46" height="54" rx="12"/><rect x="34" y="28" width="32" height="18" rx="4"/><path d="M39 70 24 90m37-20 15 20M32 80h36M28 86h44M43 22h14"/><circle cx="38" cy="58" r="3"/><circle cx="62" cy="58" r="3"/></g></svg>';
// Working cases in Scout Freight ROI and Scout Transit ROI, mapped to eligible activities.

// Pool, freight allocation, transit allocation, freight working rate, transit working rate.
const assignments=[
[['o',.08,.08,20,15]],[['o',.08,.08,15,18]],[['o',.04,.04,12,20]],[['o',.40,.47,8,6]],
[['o',.15,.10,10,6]],[['o',.10,.08,6,4]],[['o',.10,.10,12,10]],[['o',.05,.05,10,7]],
[['c',.70,.70,6,4]],[['c',.05,.05,12,15]],[['c',.25,.25,6,4]]];
const categories=[
['Inspection','Inspection','Hours preparing and reviewing condition evidence','Use mapped scans to locate, compare and review findings.'],
['Engineering','Engineering','Engineering hours per approved work package','Scope locations, quantities and access needs from a common condition record.'],
['Asset management','Asset management','Hours assigning work and reconciling records','Link observations to asset IDs and work orders.'],
['Maintenance','Maintenance','Crew and equipment hours per completed repair','Prepare the gang with the location, tools and quantities before dispatch.'],
['Contractors','Maintenance','Paid contractor call-offs and variations','Use verified quantities and grouped work sites to scope purchased services.'],
['Materials','Maintenance','Material issued per verified maintenance quantity','Target materials to measured need and check actual usage against work orders.'],
['Field logistics','Safety','Field trips, access shifts and equipment moves','Combine compatible visits using dated site evidence.'],
['Operations','Operations','Track disruptions and emergency response','Use condition changes to identify opportunities to schedule repairs before an urgent callout.'],
['Renewal scope','Capital planning','Asset replacement and renewal quantities','Use condition histories to target engineer-approved renewal scope.'],
['Design rework','Engineering','Paid design changes and rework','Verify existing conditions before design decisions and contract changes.'],
['Capital delivery','Capital planning','Paid construction verification and closeout effort','Use before-and-after evidence to support acceptance and closeout.']];
const chips=[
 ['Inspection hours per mile','Evidence turnaround time','Usable survey miles'],
 ['Hours per approved scope','Scoping visits per package'],
 ['Reconciled asset records','Work assignment time'],
 ['First-visit completion','Crew-hours per repair','Work per access window'],
 ['Paid mobilizations','Contract variations'],
 ['Materials issued per job','Installed vs. planned quantity'],
 ['Field trips per package','Protection shifts','Equipment moves'],
 ['Track-caused delay minutes','Restricted track-mile days','Emergency overtime'],
 ['Renewal quantity variance','Projects with current condition evidence'],
 ['Paid rework','Condition-related change orders'],
 ['Verification visits','Closeout hours','Acceptance cycle time']
];
const extraMetrics=[["Rescan miles", "Field exposure hours"], ["Quantity revisions", "Protection hours for scoping"], ["Unmatched asset IDs", "Field identification trips"], ["Repeat mobilizations", "Unplanned access shifts"], ["Contractor standby hours", "Return visits", "Protection shifts per call-off"], ["Emergency orders", "Surplus materials returned", "Extra deliveries to active sites"], ["Time waiting for access", "Person-hours on track"], ["Unplanned closures", "Urgent finding acknowledgment time"], ["Renewal survey visits", "Revised renewal quantities", "Exposure hours for verification"], ["Redesign hours", "Repeat survey visits", "Unplanned site entries"], ["Repeat acceptance visits", "Protected access hours"]];
extraMetrics.forEach((items,i)=>chips[i].push(...items));
const workflow=["Inspectors collect geometry, review component imagery and relocate exceptions for verification. Searching for a previous observation or revisiting an unclear location uses crew time and protected access. Scout links repeat observations to the same location so engineers can prioritize field checks and brief crews before entry.", "Engineers confirm location, dimensions, materials and access before approving a scope. Missing dimensions can trigger another survey and protection shift. Scout supplies dated measurements for desk review so engineers can identify exactly what still needs field verification.", "Asset teams match field observations to GIS and maintenance records. Duplicate IDs and uncertain mileposts can send crews back into the corridor. Engineers can review mapped evidence, resolve matches and flag ambiguous assets before dispatch.", "Maintenance gangs locate the defect, stage materials and complete work inside an access window. An incorrect location or missing component can consume a shift and require a return. Scout helps supervisors group jobs and brief crews on visible site conditions before protected access.", "Contract managers authorize site visits, quantities and variations. An unclear work boundary can trigger extra call-offs and standby charges. Engineers can share geolocated limits and review completion imagery to prepare contractors for access and reduce repeat entries.", "Planners order, stage and verify materials such as ties, ballast and fasteners. Quantity errors create urgent orders, unused stock and extra deliveries beside active track. Scout measurements help engineers check quantities and plan staging before crews mobilize.", "Access planners coordinate escorts, protection, vehicles and equipment moves. Separate information-gathering trips can consume several windows. Engineers can compare nearby work sites in Scout and ask protection staff to assess whether compatible visits can be combined.", "Dispatch and maintenance coordinate slow orders, urgent inspections and emergency callouts. Locating the cause during a disruption takes time and can require unscheduled track entry. Repeat evidence helps engineers investigate changes, brief responders and prioritize repairs. The financial category covers emergency premiums; delay minutes track service impact.", "Capital planners compare asset condition, decide treatment limits and estimate quantities. Stale inventories can lead to repeat surveys or poorly targeted renewals. Engineers can compare condition histories, prioritize field verification and plan safe access to the locations that need it.", "Design teams reconcile drawings with installed conditions. Late discoveries can trigger redesign, contractor changes and short-notice field visits. Engineers can review dated corridor evidence before design freeze and arrange protected checks for unresolved interfaces.", "Delivery teams verify installed quantities, resolve punch-list items and assemble closeout evidence. Multiple acceptance visits use specialist time and additional access windows. Before-and-after scans help engineers target remaining checks while authorized personnel complete required acceptance inspections."];
const measures=categories.map(c=>c[2]);
const expenses=['Staff time locating, classifying and reviewing inspection evidence.','Engineering labor spent preparing locations, quantities and prerequisites.','Administrative time reconciling asset IDs, assigning work and closing records.','Crew and equipment time executing planned maintenance.','Adjustable contractor call-offs, quantities and payable variations.','Materials consumed in eligible maintenance jobs.','Travel, track access, flagging and plant mobilization.','Extra cost of urgent crews, overtime and callouts above the planned repair cost.','Renewal quantities that engineers can adjust using condition evidence.','Approved design changes and rework attributable to incomplete condition information.','Paid verification, coordination and closeout effort during delivery.'];
// Each budget gets its own diminishing-returns curve.
const scaleThreshold = 250_000_000;
function effectiveBudget(value) {
  if (value <= scaleThreshold) return value;
  return scaleThreshold * (1 + Math.log(value / scaleThreshold));
}
function poolAmount(s,view,pool){const value=Number(pool==='o'?s.op:s.cap)||0;const f=view==='Freight';return effectiveBudget(value)*(pool==='o'?(f?377.655/14537:477.06/6500.55):0.25*(f?357.90/3452:464.27/4118.04))}
function estimate(s,view){
const f=view==='Freight',rows=assignments.map(([p],i)=>({i,pool:p[0],weight:p[f?1:2],custom:s.over?.[i]!=null}));
for(const pool of ['o','c']){
 const group=rows.filter(r=>r.pool===pool),available=poolAmount(s,view,pool);
 const fixed=group.reduce((n,r)=>n+(r.custom?s.over[r.i]:0),0),free=group.reduce((n,r)=>n+(r.custom?0:r.weight),0);
 for(const r of group){r.spend=r.custom?s.over[r.i]:Math.max(0,available-fixed)*r.weight/free}
}
const sumPool=pool=>rows.filter(r=>r.pool===pool).reduce((n,r)=>n+r.spend,0);const op=sumPool("o"),cap=sumPool("c");const total=op+cap,net=total-(s.fee||0);return {rows,op,cap,total,net}}
const magnitude=new Intl.NumberFormat('en-US',{notation:'compact',compactDisplay:'long',maximumFractionDigits:3});
function amountText(raw){return raw.trim().replace(/^\$\s*/,'')}
function amountValue(raw){const text=amountText(raw);return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(text)?Number(text.replaceAll(',','')):NaN}
function setupAmount(id){const el=document.getElementById(id),hint=document.getElementById(id+'Hint');
function refresh(){const value=amountValue(el.value),ok=Number.isFinite(value);el.setCustomValidity(el.value.trim()&&!ok?'Enter a positive dollar amount or zero, with up to two decimal places.':'');hint.textContent=ok?'$'+magnitude.format(value):''}
el.oninput=()=>{
 const raw=amountText(el.value),digits=raw.replaceAll(',','');
 if(/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(digits)){
   const logical=amountText(el.value.slice(0,el.selectionStart)).replaceAll(',','').length;
   const [whole,fraction]=digits.split('.');
   const grouped=(whole||'0').replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fraction===undefined?'':'.'+fraction);
   if(grouped!==el.value){el.value=grouped;let caret=0,seen=0;while(caret<grouped.length&&seen<logical){if(grouped[caret]!==',')seen++;caret++}el.setSelectionRange(caret,caret)}
 }
 refresh()
};el.onblur=()=>{const value=amountValue(el.value);if(Number.isFinite(value))el.value=value.toLocaleString('en-US',{maximumFractionDigits:2});refresh()};el.onblur()}
function budgets(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.id==='budget'));const view=localStorage.getItem('scout-budget-sector')||'Freight',plans=db.railAnnualBudgets??={},previous=db.addressableOperatingBudgets?.[view],s=plans[view]??={cap:previous?.cap,fee:previous?.fee,over:{},done:false};if(!s.capitalQuarter){for(const key of Object.keys(s.over)){if(assignments[key]?.[0][0]==='c')s.over[key]*=.25}s.capitalQuarter=true;save()}const input=(id,label,value,required=false)=>'<label>'+label+'<input type="text" inputmode="decimal" aria-describedby="'+id+'Hint" id="'+id+'" '+(required?'required ':'')+'placeholder="0" value="'+esc(value)+'"><small class="moneyhint" id="'+id+'Hint" aria-live="polite"></small></label>';
app.innerHTML='<div class="top"><h2>Department budgets</h2><select id="sector" aria-label="Railroad type"><option>Freight</option><option>Public transit</option></select></div><p class="pagelead">Enter your annual operating and capital budgets to see estimated savings by department.</p><form id="networkform" class="funding"><div class="inputs">'+input('op','Annual rail operating budget ($)',s.op,true)+input('cap','Annual rail capital budget ($)',s.cap,true)+'</div><details><summary>Scout cost (optional)</summary>'+input('fee','Annual Scout cost ($)',s.fee)+'</details><button class="primary">Show Scout savings</button></form><section id="projection"></section>';
['op','cap','fee'].forEach(setupAmount);$('#sector').value=view;$('#sector').onchange=e=>{localStorage.setItem('scout-budget-sector',e.target.value);budgets()};const form=$('#networkform');
function applyBudgets(){
 if(!form.checkValidity())return false;
 const op=amountValue($('#op').value),cap=amountValue($('#cap').value);
 for(const pool of ['o','c']){
   const fixed=Object.entries(s.over).filter(([k])=>assignments[k][0][0]===pool).reduce((n,[,v])=>n+v,0);
   if(fixed>poolAmount({op,cap},view,pool)+.01){
     $('#projection').innerHTML='<p>Saved activity overrides exceed the new budget.</p><button id="restore">Clear overrides and recalculate</button>';
     $('#restore').onclick=()=>{s.over={};save();form.requestSubmit()};return false
   }
 }
 s.op=op;s.cap=cap;s.fee=$('#fee').value.trim()===''?null:amountValue($('#fee').value);s.done=true;save();renderProjection();return true
}
form.onsubmit=e=>{e.preventDefault();applyBudgets()};
form.oninput=()=>{if(!s.done)return;if(!form.checkValidity()){$('#projection').textContent='Complete both budget amounts to update the estimate.';return}applyBudgets()};
if(s.done)applyBudgets();
function renderProjection(){const t=estimate(s,view),row=t.rows[selected];
const pts=categories.map((_,i)=>{const a=(360*i/categories.length-90)*Math.PI/180;return [50+36*Math.cos(a),50+41*Math.sin(a)]});
$('#projection').innerHTML='<div class="resultstrip"><div><small>'+ (s.fee==null?'Scout savings':'Scout savings after cost')+'</small><strong>'+usd(t.net)+'</strong></div><div><small>Operating opportunity</small><b>'+usd(t.op)+'</b></div><div><small>Capital opportunity</small><b>'+usd(t.cap)+'</b></div><button id="pdf">Download PDF</button></div><div class="explorer"><div class="orbit"><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="rails" aria-hidden="true"><ellipse cx="50" cy="50" rx="36" ry="41"/>'+pts.map(([x,y],i)=>'<path class="'+(i===selected?'lit':'')+'" d="M50 50 Q50 '+y+' '+x+' '+y+'"/>').join('')+'</svg><div class="hub">'+train+'</div>'+pts.map(([x,y],i)=>'<button class="stop '+(i===selected?'chosen':'')+'" data-node="'+i+'" aria-pressed="'+(i===selected)+'" style="--x:'+x+'%;--y:'+y+'%">'+esc(categories[i][0])+'<small>'+usd(t.rows[i].spend)+'</small></button>').join('')+'</div><article class="quick"><small class="meta">'+esc(categories[selected][0])+'</small><h2>'+esc(measures[selected])+'</h2><div class="answer"><small>Scout savings</small><strong>'+usd(row.spend)+'</strong></div><p>'+esc(expenses[selected])+' '+esc(categories[selected][3])+'</p><details><summary>Override activity budget</summary><form id="adjust">'+input('override','Annual spend on this activity ($)',row.custom?row.spend:Math.round(row.spend),true)+'<button>Apply override</button> <button type="button" id="reset">Use modeled budget</button></form></details><div class="metricchips" aria-label="Affected metrics">'+chips[selected].map(m=>'<span>'+esc(m)+'</span>').join('')+'</div><button id="related" class="link">View department metrics</button></article></div><details class="modelnote"><summary>How the estimate is calculated</summary><p>'+esc(workflow[selected])+'</p><p>The amount shown is this activity’s share of the relevant budget pool. An override uses your activity budget and redistributes the remaining pool.</p></details>';
setupAmount('override');app.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{const next=+b.dataset.node;if(mobileDepartments.matches)mobileDetailsOpen=next!==selected||!mobileDetailsOpen;selected=next;budgets();app.querySelector('[data-node="'+next+'"]').focus({preventScroll:true})});$('#related').onclick=()=>{dep=categories[selected][1];q=impact='';tracked=false;$('#budget').classList.remove('active');atlas()};$('#adjust').onsubmit=e=>{e.preventDefault();const v=amountValue($('#override').value);const pool=assignments[selected][0][0],other=t.rows.filter(x=>x.custom&&x.i!==selected&&assignments[x.i][0][0]===pool).reduce((n,x)=>n+x.spend,0);if(v+other>poolAmount(s,view,pool)+.01){alert('Combined activity spending exceeds the annual budget. Enter a smaller distinct activity budget.');return}s.over[selected]=v;save();budgets()};$('#reset').onclick=()=>{delete s.over[selected];save();budgets()};$('#pdf').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await report(s,view)}catch{alert('Could not generate the PDF. Please try again.')}finally{b.disabled=false}};layoutDepartmentDetails()}}
function budgetExamples(){
 const cases=[
   ['Caltrain','FY2025 adopted','Public transit',238.1,74.6,'https://www.caltrain.com/news/caltrain-board-directors-approves-budgets-fy2024-and-fy2025'],
   ['Metra','2025 budget','Public transit',1135,366.4,'https://assets.metra.com/s3fs-public/2025-03/Brochure_8.5x11_FinalBudgetBook_2025_FINAL_Web6_1.pdf'],
   ['Norfolk Southern','2024 actual','Freight',8052,2381,'https://www.sec.gov/Archives/edgar/data/702165/000119312525014968/d945030dex992.htm'],
   ['Union Pacific','2024 actual','Freight',14537,3452,'https://www.sec.gov/Archives/edgar/data/100885/000010088525000042/unp-20241231.htm']
 ];
 const millions=n=>'$'+(n/1e6).toLocaleString('en-US',{maximumFractionDigits:1})+'M';
 const rows=cases.map(([name,period,sector,op,cap,url])=>{
   const budget={op:op*1e6,cap:cap*1e6};
   const result=estimate(budget,sector);
   return '<tr><th scope="row"><a href="'+url+'">'+name+'</a><br>'+period+'</th>'+[budget.op,budget.cap,result.op,result.cap,result.total].map(n=>'<td>'+millions(n)+'</td>').join('')+'</tr>';
 }).join('');
 return '<article><h3>Public rail budget comparisons</h3><p>Annual USD millions. Each operator publishes the spending figures. Scout models the opportunity before its annual fee. Realized savings require evidence from a deployment.</p><div class="benchmarks"><table><thead><tr><th>Operator</th><th>Operating spend</th><th>Capital spend</th><th>Operating opportunity</th><th>Capital opportunity</th><th>Combined opportunity</th></tr></thead><tbody>'+rows+'</tbody></table></div></article>';
}
async function report(s,view){
const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create(),regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold),logo=await doc.embedPng(await (await fetch('scout-logo.png')).arrayBuffer());
const blue=rgb(.231,.51,.965),deep=rgb(.043,.067,.125),ink=rgb(.13,.19,.29),muted=rgb(.45,.5,.58),rule=rgb(.87,.9,.93),tint=rgb(.93,.96,1),white=rgb(1,1,1);
const palette=[[rgb(.9,.94,1),rgb(.09,.3,.8)],[rgb(.88,.97,.93),rgb(.02,.45,.32)],[rgb(1,.96,.86),rgb(.68,.38,.04)],[rgb(.95,.93,1),rgb(.4,.17,.8)]];
const M=42,R=570;let page,y;
const clean=t=>Array.from(String(t).replace(/[’‘]/g,"'").replace(/[–—]/g,'-')).map(c=>{try{regular.encodeText(c);return c}catch{return '?'}}).join('');
const tw=(t,f,n)=>f.widthOfTextAtSize(clean(t),n);
const txt=(t,x,yy,n,f,c)=>page.drawText(clean(t),{x,y:yy,size:n,font:f,color:c});
function wrapText(t,f,n,maxW){const out=[];let cur='';for(const word of clean(t).split(/\s+/)){const next=cur?cur+' '+word:word;if(tw(next,f,n)>maxW&&cur){out.push(cur);cur=word}else cur=next}if(cur)out.push(cur);return out}
function sheet(){page=doc.addPage([612,792]);page.drawImage(logo,{x:M,y:737,width:92,height:23});const tag=view.toUpperCase(),bw=tw(tag,bold,8.5)+18;page.drawRectangle({x:R-bw,y:737,width:bw,height:19,color:blue});txt(tag,R-bw+9,743,8.5,bold,white);txt('ROI REPORT',R-bw-10-tw('ROI REPORT',bold,8.5),743,8.5,bold,muted);page.drawLine({start:{x:M,y:726},end:{x:R,y:726},color:rule,thickness:1});y=692}
function para(t,f,n,c,gap=5,x=M,maxW=R-M){for(const l of wrapText(t,f,n,maxW)){if(y<58)sheet();txt(l,x,y,n,f,c);y-=n*1.45}y-=gap}
sheet();const t=estimate(s,view);
const dateStr=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
txt(dateStr,R-tw(dateStr,regular,9.5),y-12,9.5,regular,muted);
txt('AI-powered inspection.',M,y-20,24,bold,deep);
txt('Network-wide visibility.',M,y-48,24,bold,blue);
y-=74;
para('How automated inspection and a connected dashboard enable savings across every department. Scout turns regular, high-frequency inspections into connected data your whole railroad can use - direct savings in inspection, engineering and maintenance, plus indirect benefits across compliance, reporting, safety and capital planning.',regular,11,muted,14);
const half=(R-M-14)/2;
const budgetBox=(x,label,amount,pal)=>{page.drawRectangle({x,y:y-58,width:half,height:58,color:pal[0],borderColor:rule,borderWidth:1});page.drawRectangle({x,y:y-58,width:3,height:58,color:pal[1]});txt(label,x+16,y-22,8.5,bold,pal[1]);txt(amount,x+16,y-45,16,bold,deep)};
budgetBox(M,'ANNUAL OPERATING BUDGET',usd(s.op),palette[0]);
budgetBox(M+half+14,'ANNUAL CAPITAL BUDGET',usd(s.cap),palette[1]);
y-=72;
page.drawRectangle({x:M,y:y-66,width:R-M,height:66,color:tint});
page.drawRectangle({x:M,y:y-66,width:3,height:66,color:blue});
txt('SCOUT SAVINGS',M+18,y-21,8.5,bold,blue);
txt(usd(t.net),M+18,y-50,24,bold,deep);
const mini=(x,label,amount)=>{txt(label,x,y-21,8.5,bold,blue);txt(amount,x,y-45,13,bold,ink)};
mini(M+255,'OPERATING OPPORTUNITY',usd(t.op));
mini(M+395,'CAPITAL OPPORTUNITY',usd(t.cap));
y-=80;
if(s.fee!=null)para('Annual Scout cost: '+usd(s.fee)+' (reflected in Scout savings above).',regular,9.5,muted,3);
para('Customer planning estimate. Actual savings depend on deployment coverage and measured changes in work.',regular,9.5,muted,12);
txt('Department savings map',M,y,14,bold,deep);y-=24;
const cols=3,gapX=10,cw=(R-M-gapX*(cols-1))/cols,ch=52;
t.rows.forEach((r,n)=>{const x=M+(n%cols)*(cw+gapX),top=y-Math.floor(n/cols)*(ch+10),pal=palette[n%palette.length];
 page.drawRectangle({x,y:top-ch,width:cw,height:ch,color:white,borderColor:rule,borderWidth:1});
 page.drawRectangle({x,y:top-ch,width:3,height:ch,color:pal[1]});
 txt(categories[r.i][0],x+12,top-19,10,bold,ink);
 txt(usd(r.spend),x+12,top-40,12,bold,pal[1])});
sheet();
txt('Department detail',M,y,14,bold,deep);y-=30;
t.rows.forEach((r,n)=>{const i=r.i,pal=palette[n%palette.length];
 if(y<160)sheet();
 page.drawRectangle({x:M,y:y-1,width:9,height:9,color:pal[1]});
 txt(categories[i][0],M+16,y,13,bold,deep);
 const amt=usd(r.spend);txt(amt,R-tw(amt,bold,13),y,13,bold,pal[1]);
 y-=22;
 para(expenses[i]+(r.custom?' (customer override)':''),regular,10.5,ink,8,M+16,R-M-16);
 txt('IMPACTED METRICS',M+16,y,8,bold,muted);y-=18;
 let cx=M+16;
 for(const chip of chips[i]){const cwid=tw(chip,regular,9)+16;
  if(cx+cwid>R){cx=M+16;y-=23;if(y<58){sheet();cx=M+16}}
  page.drawRectangle({x:cx,y:y-5,width:cwid,height:17,color:pal[0]});
  txt(chip,cx+8,y,9,regular,pal[1]);cx+=cwid+6}
 y-=32;
 if(y>70){page.drawLine({start:{x:M,y:y+8},end:{x:R,y:y+8},color:rule,thickness:.5});y-=18}});
if(y<150)sheet();
page.drawRectangle({x:M,y:y-82,width:R-M,height:82,color:tint});
page.drawRectangle({x:M,y:y-82,width:3,height:82,color:blue});
txt('NEXT STEPS',M+18,y-22,8.5,bold,blue);
txt('Want to learn more, see a demo, or run a complete evaluation of the savings you can unlock?',M+18,y-42,10.5,regular,ink);
txt('Contact us: contact@scoutrobo.com',M+18,y-64,13,bold,deep);
y-=94;
doc.getPages().forEach((p,i)=>{p.drawText('Scout Robotics  /  Customer planning estimate',{x:M,y:27,font:regular,size:8.5,color:muted});const pn=(i+1)+' of '+doc.getPageCount();p.drawText(pn,{x:R-regular.widthOfTextAtSize(pn,8.5),y:27,font:regular,size:8.5,color:muted})});
const url=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.download='Scout-Department-Budget-Impact.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}
$('#budget').onclick=budgets;for(const id of ['catalog','docs']){const b=$('#'+id),old=b.onclick;b.onclick=()=>{$('#budget').classList.remove('active');old()}}budgets()
