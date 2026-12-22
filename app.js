"use strict";
const navText={zh:{switch:"EN",theme:"深色",light:"浅色"},en:{switch:"中文",theme:"Dark",light:"Light"}};
const c=window.COURSE, all=window.ENTRIES;
const $=id=>document.getElementById(id);
const loc=new URL(location.href);
let en=loc.searchParams.get("lang")==="en", dark=loc.searchParams.has("theme")?loc.searchParams.get("theme")==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
const t=(zh,eng)=>en?eng:zh, pair=a=>a[Number(en)];
const msg=(id,text)=>$(id).textContent=text;
const add=(parent,tag,text,cls)=>{
 const el=document.createElement(tag);
 el.textContent=text;
 if(cls)el.className=cls;
 parent.appendChild(el);
 return el;
};
const toggle=(button,yes)=>button.setAttribute("aria-pressed",String(yes));
const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[\s·–—-]/gu,"");
let selected=all.find(x=>x.id===loc.searchParams.get("id"))||all.find(x=>x.id===c.first)||all[0],mode="question";
function sync(){
 loc.searchParams.set("lang",en?"en":"zh");
 loc.searchParams.set("theme",dark?"dark":"light");
 if(selected)loc.searchParams.set("id",selected.id);
 else loc.searchParams.delete("id");
 loc.hash=location.hash;
 if(location.protocol!=="file:")history.replaceState(null,"",loc);
}
function link(el,url,label){
 el.href=url;el.textContent=label;
}
function prompt(item,cmd){
 const intent=c.drill?(mode==="question"?
 t("只返回题面、题图路径、题号和题源。保留原条件，等我作答后再给提示或解答。","Return only the problem, figure paths, ID and source. Preserve the given conditions. Wait for my attempt before giving hints or solutions."):
 t("只解释选定的"+pair(c.views[mode])+"，标明题源及 answer.origin。","Explain only the requested view ("+pair(c.views[mode])+"). Cite the source and answer.origin.")):
 pair(item.request);
 return t("使用 "+c.repo+" 的本地副本。先读 AGENTS.md，保留已有改动。在仓库根目录运行 "+cmd+"。"+intent+"附上实测命令和出处。"+c.guard[0]+" 执行失败就报告原因。",
 "Use a local checkout of "+c.repo+". Read AGENTS.md and preserve existing changes. From the root run "+cmd+". "+intent+" Cite the command and sources. "+c.guard[1]+" Report any failure.");
}
function pick(){
 msg("confirmation","");
 const panel=$("selection"), methods=$("methods");
 panel.replaceChildren();methods.replaceChildren();
 const none=!selected;
 for(const id of ["copy","prompt-copy"])$(id).disabled=none;
 $("visit").hidden=none;
 if(none){
  add(panel,"b",t("没有找到匹配内容","No matching results"));
  msg("note",t("试试更短的关键词，或清除搜索框。","Shorten or clear the search term."));
  msg("example","—");msg("prompt","—");return;
 }
 const x=selected;
 add(panel,"span",x.id,"tag");
 add(panel,"b",t(x.title,x.en));
 add(panel,"p",c.drill?x.source.section+" · "+x.source.page:pair(x.evidence));
 if(c.drill){
  for(const view of ["question",...x.methods]){
   const b=add(methods,"button",pair(c.views[view]));
   toggle(b,view===mode);
   b.onclick=()=>{mode=view;pick();methods.querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
  }
 }
 const cmd=c.drill?"node cli.mjs show "+x.id+(mode==="question"?"":" "+mode):x.command;
 const note=c.drill?(mode==="question"?t("先独立作答。此命令只取题面和出处。","Try it first. This command retrieves the prompt and source only."):t("这条命令包含所选解答。","This command includes the selected answer.")):pair(x.expected);
 msg("note",note);
 link($("visit"),c.drill?"../?q="+encodeURIComponent(x.id):x.url,c.drill?t("打开练习题 ↗","Open exercise ↗"):t("查看源文件 ↗","Inspect source ↗"));
 msg("example",cmd);msg("prompt",prompt(x,cmd));
}
function find(reset){
 const terms=$("lookup").value.trim().split(/\s+/u).map(norm).filter(Boolean);
 const matches=all.filter(x=>{
  const text=norm([x.id,x.title,x.en,...(x.tags||[]),x.chapter,x.source?.section,x.path].join("|"));
  return terms.every(k=>text.includes(k));
 });
 const exact=matches.find(x=>x.id.toLowerCase()===$("lookup").value.trim().toLowerCase());
 if(exact)selected=exact;
 else if(reset||!matches.includes(selected))selected=matches[0];
 if(reset)mode="question";
 msg("hits",matches.length+" / "+all.length);
 const block=$("items");
 block.replaceChildren();
 for(const x of matches){
  const b=add(block,"button","");
  add(b,"span",x.id,"tag");add(b,"span",t(x.title,x.en));
  toggle(b,x===selected);
  b.onclick=()=>{
   selected=x;mode="question";
   for(const other of block.children)toggle(other,other===b);
   pick();sync();
  };
 }
 const chosen=block.querySelector('[aria-pressed="true"]');
 if(chosen)block.scrollTop=Math.max(0,chosen.offsetTop-block.firstElementChild.offsetTop-50);
 pick();
}
const wireRecord=window.PRODUCT_DATA,wires=wireRecord.currents;
let wireVector=true,customTable=false;
const requested=Number(loc.searchParams.get("strand"));
if(Number.isInteger(requested)&&requested>=1&&requested<=640)$("strand").value=String(requested);
const wireTotal=col=>wires.reduce((v,row)=>v+row[col],0);
const byMagnitude=wires.slice().sort((a,b)=>a[3]-b[3]);
const portRe=wireTotal(1),portIm=wireTotal(2),magnitudes=wireTotal(3);
function wireGraph(){
 const svg=$("strands");svg.replaceChildren();
 const x0=55,y0=30;
 const xy=wireVector?(r=>[x0+1.87*(20+r[1]*1000),y0+1.87*(120-r[2]*1000)]):(r=>[x0+336.6*(r[0]-1)/639,y0+299.2*(1-r[3]*1000/180)]);
 const origin=wireVector?[x0+37.4,y0+224.4]:[x0,y0+299.2];
 function make(name,attrs,content){
  const el=document.createElementNS("http://www.w3.org/2000/svg",name);
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
  if(content!==undefined)el.textContent=content;
  svg.append(el);return el;
 }
 const label=(x,y,s,align="middle")=>make("text",{x,y,fill:"currentColor","text-anchor":align},s);
 const guide=(d,axis=false)=>make("path",{d,stroke:axis?"var(--quiet)":"var(--line)","stroke-width":axis?1.35:1,"stroke-dasharray":axis?"none":"3 4"});
 label(x0,18,wireVector?t("虚部 / mA","Im / mA"):t("幅值 / mA","Magnitude / mA"),"start");
 for(const val of (wireVector?[-40,0,40,80,120]:[0,45,90,135,180])){
  const y=wireVector?y0+1.87*(120-val):y0+299.2*(1-val/180);
  guide("M55 "+y+"H391.6",val===0);
  label(45,y+5,val,"end");
 }
 for(const val of (wireVector?[0,40,80,120,160]:[1,160,320,480,640])){
  const x=wireVector?x0+1.87*(20+val):x0+336.6*(val-1)/639;
  guide("M"+x+" 30V329.2",val===0||val===1);
  label(x,348,val);
 }
 label(220,371,wireVector?t("实部 / mA","Re / mA"):t("物理股号","Physical strand ID"));
 const pts=wires.map(xy);
 for(const [x,y]of pts)make("circle",{cx:x,cy:y,r:wireVector?2.8:2.1,fill:"var(--blue)",opacity:wireVector ? .46 : .7,class:"wireDot"});
 const line=make("line",{stroke:"var(--accent)","stroke-width":2.7});
 const halo=make("circle",{r:8.3,fill:"var(--paper)",stroke:"var(--accent)","stroke-width":2});
 const dot=make("circle",{r:4.7,fill:"var(--accent)"});
 function move(){
  const row=wires[Number($("strand").value)-1],[id,real,imag,a,phase]=row;
  const [x,y]=pts[id-1];
  line.setAttribute('x1',wireVector?origin[0]:x);line.setAttribute('y1',origin[1]);
  line.setAttribute('x2',x);line.setAttribute('y2',y);
  for(const mark of [dot,halo]){mark.setAttribute("cx",x);mark.setAttribute("cy",y)}
  msg("idLabel","#"+String(id).padStart(3,"0"));
  msg("magnitude",(a*1000).toFixed(3)+" mA");msg("angle",phase.toFixed(3)+"°");
  msg("currentValue","I["+id+"] = ("+(real*1000).toFixed(4)+(imag<0?" − j":" + j")+Math.abs(imag*1000).toFixed(4)+") mA");
  const factor=(a*640/20).toFixed(3);
  msg("comparison",t("假设完全均流，每股为 31.25 mA。第 "+id+" 股的电流幅值是它的 "+factor+" 倍，偏转角为 "+phase.toFixed(3)+"°。","Equal sharing gives 31.25 mA per strand. Strand "+id+" carries "+factor+" times that magnitude at a phase of "+phase.toFixed(3)+"°."));
  msg("currentRow",t("原表第 "+(id+1)+" 行","CSV line "+(id+1))+" · "+real.toPrecision(10)+" A / "+imag.toPrecision(10)+" A (Re / Im)");
  link($("rawWire"),c.repo+"/blob/main/manuscript/data/coax640_currents.csv#L"+(id+1),t("在原表中查看 ↗","See source row ↗"));
  $("strand").setAttribute("aria-valuetext",t("第 "+id+" 股","Strand "+id));
  wireInstructions();
 }
 function jump(n){$("strand").value=String(n);move()}
 svg.onclick=ev=>{
  const p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
  let best=Infinity,k=0;
  pts.forEach(([x,y],i)=>{
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<best){best=d;k=i}
  });
  jump(k+1);
 };
 $("small").onclick=()=>jump(byMagnitude[0][0]);$("large").onclick=()=>jump(byMagnitude.at(-1)[0]);
 $("strand").oninput=move;move();
 $("shareWire").onclick=()=>{
  const url=new URL(location.href);url.search="";url.hash="viewer";
  url.searchParams.set("strand",$("strand").value);
  if(en)url.searchParams.set("lang","en");
  take(url.href);
 };
 msg("strandHint",wireVector?t("每点代表一股，橙线指向所选电流相量。点击点或拖动股号查看。","Each dot is a strand. The orange line shows its current phasor. Tap a dot or move the slider."):t("横轴沿用原始股号，纵轴是电流有效值。股号不表示空间位置。","IDs follow the source table. Height is RMS current. Strand IDs do not encode spatial location."));
 toggle($("vector"),wireVector);toggle($("indexMode"),!wireVector);
 $("vector").onclick=()=>{wireVector=true;wireGraph()};
 $("indexMode").onclick=()=>{wireVector=false;wireGraph()};
}
function wireInstructions(){
 const id=$("strand").value;
 const cmd="python -m litz_research.cli currents "+(customTable?"--csv two-strands.csv --target-a 6":"--strand "+id);
 msg("myCommand",cmd);
 msg("myHelp",customTable?t("先下载两股示例到仓库根目录。自有 UTF-8 表需要三列 strand_id、Re_I_RMS_A、Im_I_RMS_A。替换文件名和目标电流，单位为 A RMS，端口相位为零。","Save the two-strand example in the repository root. Your own UTF-8 table needs strand_id, Re_I_RMS_A and Im_I_RMS_A. Replace the file name and real target in A RMS, referenced to zero phase."):t("从仓库根目录按股号读取原表。切换上图中的股号，此命令随之更新。","Run at the root of the checkout. Selecting a different strand in the figure updates this command."));
 msg("myResult",customTable?t("示例是人工构造的 3 + j4 A 和 3 − j4 A。幅值和为 10 A，端口电流为 6 A。","The example uses synthetic 3 + j4 A and 3 − j4 A currents. Magnitudes sum to 10 A and the port carries 6 A."):t("在 strand 中找到第 "+id+" 股。current_balance_passed 表示复电流的相对残差是否不超过 10⁻⁸。","Find ID "+id+" under strand. current_balance_passed checks that the relative phasor residual stays at or below 10⁻⁸."));
 $("copyCurrent").onclick=()=>take(cmd);
 $("takeDemo").hidden=!customTable;
 toggle($("mine"),customTable);toggle($("archived"),!customTable);
 $("mine").onclick=()=>{customTable=true;wireInstructions()};
 $("archived").onclick=()=>{customTable=false;wireInstructions()};
 $("takeDemo").onclick=()=>{
    const text=["strand_id,Re_I_RMS_A,Im_I_RMS_A","1,3,4","2,3,-4",""].join("\n");
    const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
    a.download='two-strands.csv';a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1800);
 };
}
function powerBalance(){
 const d=wireRecord.metrics,active=$("returnFlow").checked;
 const P=d.input_W_per_m, B=d.bundle_loss_W_per_m,R=d.return_loss_W_per_m;
 const amount=v=>v.toFixed(5)+" W/m";
 msg("incoming",amount(P));msg("bundle",amount(B));
 msg("returnLoss",amount(R));
 msg("unexplained",amount(Math.abs(P-B-(active?R:0))));
 const marks=$("powerBar").children;marks[0].style.width=B/P*100+"%";marks[1].style.width=R/P*100+"%";marks[1].hidden=!active;
 const missing=(100*(1-B/P)).toFixed(2);
 msg("powerCall",active?t("两项之和与输入功率一致，差值小于 10⁻⁹ W/m。","The two losses match the input to within 10⁻⁹ W/m."):t("漏掉了 "+missing+"% 的输入功率。勾选回流损耗再核对一次。",missing+"% of the input is missing. Include return loss to reconcile the power."));
}
function wireArea(){
 const n=$("wireN").valueAsNumber,d=$("wireD").valueAsNumber;
 for(const [id,count,size]of [["six",640,.1],["four",400,.125],["single",1,2]]){
  toggle($(id),n===count&&d===size);
  $(id).onclick=()=>{$("wireN").value=String(count);$("wireD").value=size.toFixed(3);wireArea()};
 }
 if(!Number.isInteger(n)||n<1||n>5000||!Number.isFinite(d)||d<.001||d>5){
   msg("areaResult",t("请检查输入范围","Check your input"));
   msg("areaMore",t("股数为 1 至 5000 的整数，直径为 0.001 至 5 mm。","Use 1–5000 whole strands and a diameter from 0.001 to 5 mm."));return;
 }
 const area=n*Math.PI*(d/2)**2,density=20/area,diam=d*Math.sqrt(n);
 const enough=area>=5;
 const value=Math.abs(area-5)<.000005&&area!==5?area.toPrecision(10):area.toFixed(5);
 msg("areaResult",value+" mm² · "+(enough?t("满足名义截面要求","Meets the area criterion"):t("低于 5 mm²","Below 5 mm²")));
 msg("areaMore",t("直流电流密度 ","DC density ")+density.toFixed(4)+" A/mm² · "+t("等名义面积实心直径 ","Equivalent solid diameter ")+diam.toFixed(5)+" mm");
}
function product(){
 msg("sumMag",magnitudes.toFixed(4)+" A");
 msg("sumVec",Math.hypot(portRe,portIm).toFixed(4)+" A");
 msg("summed",t("按股号顺序累加，全表虚部为 ","Summing in strand order gives an imaginary part of ")+portIm.toExponential(4)+" A"+t("。与 20 A 比较，相对残差约为 ",". Relative to 20 A the residual is about ")+(Math.hypot(portRe-20,portIm)/20).toExponential(3)+t("。","."));
 msg("spread",t("按各股复电流偏离均流值的均方根计算，归一化离散度为 ","The RMS deviation of strand phasors from equal sharing, normalized by 31.25 mA, is ")+wireRecord.spread.toFixed(5)+t("。","."));
 $("paper").href=c.repo+"/blob/main/publications/reading/paper_"+t("zh-CN","en")+".md";
 $("wireN").oninput=$("wireD").oninput=wireArea;
 $("returnFlow").onchange=powerBalance;
 wireGraph();powerBalance();wireArea();
}

function render(){
 document.documentElement.lang=en?"en":"zh-CN";
 document.documentElement.dataset.theme=dark?"dark":"light";
 document.title=c.name+" · "+pair(c.title);
 const nav=navText[en?"en":"zh"];
 msg("language",nav.switch);msg("theme",dark?nav.light:nav.theme);
 toggle($("theme"),dark);
 msg("runtime",c.runtime);
 msg("heading",pair(c.heading)); msg("introSearch",pair(c.search));
 $("lookup").placeholder=pair(c.placeholder);
 msg("source-title",pair(c.sourceTitle));msg("source",pair(c.source));
 msg("limits",pair(c.limits));msg("rights",pair(c.rights));
 link($("docs"),c.docs[Number(en)],t("使用手册 ↗","User guide ↗"));
 link($("maintain"),c.maintain,t("维护说明 ↗","Maintenance ↗"));
 $("assets").replaceChildren();
 for(const [name,url] of c.assets)link(add($("assets"),"a",name),url,name);
 for(const el of document.querySelectorAll("[data-label]")){
   el.setAttribute("aria-label",pair(el.dataset.label.split("|")));
 }
 if(typeof product==="function")product();
 find(false);
 document.body.dataset.ready="true";
}
let notification;
async function take(text){
 try{
   await navigator.clipboard.writeText(text);
   msg("notice",t("已复制","Copied"));
   $("notice").hidden=false;
   clearTimeout(notification);
   notification=setTimeout(()=>$("notice").hidden=true,2400);
 }catch{
   const manual=add(document.body,"dialog","","manual");
   const field=add(manual,"textarea",text);
   field.value=text;
   const done=add(manual,"button",t("完成","Done"));
   done.onclick=()=>manual.close();
   manual.onclose=()=>manual.remove();
   manual.showModal();field.focus();field.select();
 }
}
function chooseTask(id,scroll=true){
 $("lookup").value=id;find(true);sync();
 if(scroll)$("find").scrollIntoView();
}
for(const button of document.querySelectorAll("[data-task]"))button.onclick=()=>chooseTask(button.dataset.task);
for(const button of document.querySelectorAll("[data-prompt]"))button.onclick=()=>{
 const x=all.find(a=>a.id===button.dataset.prompt);
 if(!x)return;
 const command=c.drill?"node cli.mjs show "+x.id:x.command;
 const prev=mode;mode="question";
 const text=prompt(x,command);mode=prev;
 take(text);
};
$("lookup").oninput=()=>{find(true);sync()};
$("copy").onclick=()=>take($("example").textContent);
$("prompt-copy").onclick=()=>take($("prompt").textContent);
$("language").onclick=()=>{en=!en;render();sync()};
$("theme").onclick=()=>{dark=!dark;render();sync()};
render();
