const KEY="score-calculator-subjects-v3";
const terms=["1학년/1학기","1학년/2학기","2학년/1학기","2학년/2학기","3학년/1학기","3학년/2학기"];
const catalog={
"1학년/1학기":["공통국어1","공통수학1","공통영어1","한국사1","통합사회1","통합과학1","과학탐구실험1","체육1","음악","정보"],
"1학년/2학기":["공통국어2","공통수학2","공통영어2","한국사2","통합사회2","통합과학2","과학탐구실험2","체육1","음악 감상과 비평","정보"],
"2학년/1학기":["문학","대수","영어 I","스포츠 문화","체육2","물리학","화학","생명과학","일본어","음악 연주와 창작"],
"2학년/2학기":["독서와 작문","미적분 I","영어 독해와 작문","스포츠 과학","기하","역학과 에너지","물질과 에너지","세포와 물질대사","일본어 회화"],
"3학년/1학기":["확률과 통계","영어Ⅱ","문학과 영상","언어생활 탐구","인공지능 수학","수학과 문화","사회문제 탐구","융합과학 탐구","심화 일본어","심화 중국어","음악과 미디어","미술 감상과 비평"],
"3학년/2학기":[]
};
// Notion 원점수 계산기 데이터베이스에 실제 저장된 비율. written은 1·2차 지필 각각에 적용.
const ratioMap={
"공통국어1":{written:30,performance:[20,20,null,null]},
"공통영어1":{written:30,performance:[15,15,10,null]},
"공통수학1":{written:25,performance:[20,20,10,null]},
"통합사회1":{written:30,performance:[20,20,null,null]},
"한국사1":{written:30,performance:[20,20,null,null]},
"통합과학1":{written:25,performance:[20,15,15,null]},
"과학탐구실험1":{written:null,performance:[25,25,25,25]},
"음악":{written:null,performance:[40,30,30,null]},
"스포츠 문화":{written:20,performance:[30,30,20,null]},
"공통국어2":{written:30,performance:[20,20,null,null]},
"공통영어2":{written:30,performance:[20,20,null,null]},
"공통수학2":{written:30,performance:[20,20,null,null]},
"통합사회2":{written:30,performance:[null,null,null,null]},
"한국사2":{written:30,performance:[null,null,null,null]},
"통합과학2":{written:25,performance:[20,20,10,null]},
"과학탐구실험2":{written:null,performance:[null,null,null,null]},
"체육1":{written:25,performance:[null,null,null,null]},
"음악 감상과 비평":{written:null,performance:[null,null,null,null]},
"정보":{written:60,performance:[20,20,null,null]},
"체육2":{written:null,performance:[null,null,null,null]},
"스포츠 과학":{written:null,performance:[null,null,null,null]}
};
const seed=terms.flatMap(term=>(catalog[term]||[]).map((name,i)=>({id:term+"-"+i,term,name,exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",perf4:"",weights:ratioMap[name]||{written:null,performance:[null,null,null,null]},students:"",rank:""})));
let subjects=load(),editingId=null;
function normalize(s){let w=s.weights;if(Array.isArray(w)){const r=ratioMap[s.name];w=r?{written:r.written,performance:r.performance.slice()}:{written:null,performance:[null,null,null,null]};}else if(!w||typeof w!=="object")w=ratioMap[s.name]||{written:null,performance:[null,null,null,null]};return {...s,perf4:s.perf4??"",weights:{written:w.written??null,performance:[0,1,2,3].map(i=>w.performance?.[i]??null)}}}
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(Array.isArray(saved)&&saved.length){const base=seed.map(s=>{const old=saved.find(x=>x.term===s.term&&x.name===s.name);return normalize(old?{...s,...old,weights:ratioMap[s.name]||old.weights}:s)});const extras=saved.filter(x=>!seed.some(s=>s.term===x.term&&s.name===x.name)).map(normalize);return [...base,...extras]}const old=JSON.parse(localStorage.getItem("score-calculator-subjects-v2")||"null");if(Array.isArray(old)&&old.length)return [...seed.map(s=>normalize({...s,...(old.find(x=>x.term===s.term&&x.name===s.name)||{})})),...old.filter(x=>!seed.some(s=>s.term===x.term&&s.name===x.name)).map(normalize)];return seed.map(normalize)}catch{return seed.map(normalize)}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(subjects))}catch{alert("브라우저 저장 공간을 사용할 수 없어. JSON 백업을 이용해줘.")}}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n=v=>v===""||v===null||v===undefined?null:Number(v);
function calculate(s){const w=s.weights||{},pw=w.performance||[],written=n(w.written);let total=0,used=0;["exam1","exam2"].forEach(k=>{const v=n(s[k]);if(v!==null&&written!==null){total+=v*written/100;used+=written}});["perf1","perf2","perf3","perf4"].forEach((k,i)=>{const v=n(s[k]),p=n(pw[i]);if(v!==null&&p!==null){total+=v*p/100;used+=p}});const complete=used>0;const roundedTotal=complete?Math.round(total*10)/10:null;const raw=complete?Math.round(roundedTotal):null;const achievement=raw===null?"—":raw>=90?"A":raw>=80?"B":raw>=70?"C":raw>=60?"D":"E";const students=n(s.students),rank=n(s.rank);let grade="—";if(students>0&&rank>0&&rank<=students){const pct=rank/students;grade=pct<=.10?1:pct<=.34?2:pct<=.66?3:pct<=.90?4:5}return {total:roundedTotal===null?"—":roundedTotal.toFixed(1),raw:raw===null?"—":raw,achievement,grade,used}}
function prop(label,value,cls=""){return '<div class="property '+cls+'"><span class="property-label">'+label+'</span><span class="property-value">'+esc(value??"—")+'</span></div>'}
function card(s){const c=calculate(s),w=s.weights||{},pw=w.performance||[];const exams=[s.exam1,s.exam2].some(v=>v!=="");const perfs=[s.perf1,s.perf2,s.perf3,s.perf4].some(v=>v!=="");return '<article class="subject-card" data-id="'+esc(s.id)+'" tabindex="0"><div class="card-top"><h3 class="subject-title">'+esc(s.name)+'</h3><span class="unit-tag">'+(s.unit||"")+'</span></div><div class="mini-groups">'+(exams?'<div class="mini-group exam"><span class="group-name">지필</span><span>1차 '+(s.exam1||"—")+'</span><span>2차 '+(s.exam2||"—")+'</span><small>각 '+(w.written??"—")+'%</small></div>':'')+(perfs?'<div class="mini-group performance"><span class="group-name">수행</span>'+[s.perf1,s.perf2,s.perf3,s.perf4].map((v,i)=>v!==""?'<span>'+(i+1)+' · '+esc(v)+' <small>('+(pw[i]??"—")+'%)</small></span>':"").join("")+'</div>':'')+'</div><div class="result-row">'+prop("합계",c.total)+prop("원점수",c.raw)+prop("성취도",c.achievement)+prop("등급",c.grade)+'</div><div class="rank-row"><span>수강자 '+esc(s.students||"—")+'</span><span>석차 '+esc(s.rank||"—")+'</span></div></article>'}
function render(){const q=(document.querySelector("#search")?.value||"").trim().toLowerCase(),board=document.querySelector("#board");if(!board)return;board.innerHTML=terms.map(term=>{const items=subjects.filter(s=>s.term===term&&(!q||String(s.name).toLowerCase().includes(q)));return items.length?'<section class="term-column"><div class="column-head"><span class="term-tag">'+term+'</span><span class="count">'+items.length+'</span><div class="column-actions"><button data-add-term="'+term+'">＋</button></div></div>'+items.map(card).join("")+'</section>':""}).join("");board.querySelectorAll(".subject-card").forEach(el=>{el.addEventListener("click",()=>openEditor(el.dataset.id));el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openEditor(el.dataset.id)}})});board.querySelectorAll("[data-add-term]").forEach(b=>b.addEventListener("click",()=>openEditor(null,b.dataset.addTerm)))}
const fields=["name","term","exam1","exam2","perf1","perf2","perf3","perf4","students","rank"];
function openEditor(id,term){editingId=id;const item=subjects.find(s=>String(s.id)===String(id));const d=item||normalize({name:"",term:term||terms[0],exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",perf4:"",weights:{written:null,performance:[null,null,null,null]},students:"",rank:""});document.querySelector("#modal-title").textContent=item?"과목 수정":"과목 추가";fields.forEach(k=>document.querySelector("#edit-"+k).value=d[k]??"");document.querySelector("#weight-written").value=d.weights.written??"";d.weights.performance.forEach((v,i)=>document.querySelector("#weight-perf-"+i).value=v??"");updatePreview();document.querySelector("#delete-subject").hidden=!item;document.querySelector("#editor").showModal()}
function readEditor(){const d={};fields.forEach(k=>d[k]=document.querySelector("#edit-"+k).value);d.weights={written:n(document.querySelector("#weight-written").value),performance:[0,1,2,3].map(i=>n(document.querySelector("#weight-perf-"+i).value))};return d}
function updatePreview(){const c=calculate(readEditor());document.querySelector("#calc-preview").innerHTML='<span>합계 <b>'+c.total+'</b></span><span>원점수 <b>'+c.raw+'</b></span><span>성취도 <b>'+c.achievement+'</b></span><span>등급 <b>'+c.grade+'</b></span>'}
document.querySelectorAll("#editor input").forEach(el=>el.addEventListener("input",updatePreview));
document.querySelector("#editor-form").addEventListener("submit",e=>{if(e.submitter?.value!=="save")return;e.preventDefault();const d=readEditor();if(!d.name.trim())return;if(d.weights.performance.some(v=>v!==null&&v>100)||d.weights.written!==null&&d.weights.written>100){alert("반영 비율은 100% 이하여야 해.");return}d.id=editingId??("s-"+Date.now());subjects=editingId===null?[...subjects,d]:subjects.map(s=>String(s.id)===String(editingId)?d:s);persist();document.querySelector("#editor").close();render()});
document.querySelector("#delete-subject").addEventListener("click",()=>{if(editingId===null)return;subjects=subjects.filter(s=>String(s.id)!==String(editingId));persist();document.querySelector("#editor").close();render()});
document.querySelector("#add-subject").addEventListener("click",()=>openEditor(null));
document.querySelector("#search-toggle").addEventListener("click",()=>{const w=document.querySelector("#search-wrap");w.hidden=!w.hidden;if(!w.hidden)document.querySelector("#search").focus();else{document.querySelector("#search").value="";render()}});
document.querySelector("#search").addEventListener("input",render);
document.querySelector("#sort-btn").addEventListener("click",()=>{subjects.sort((a,b)=>terms.indexOf(a.term)-terms.indexOf(b.term)||String(a.name).localeCompare(String(b.name),"ko"));persist();render()});
document.querySelector("#filter-btn").addEventListener("click",()=>{document.querySelector("#search-wrap").hidden=false;document.querySelector("#search").focus()});
document.querySelector("#export-btn").addEventListener("click",()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(subjects,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="원점수-계산기-백업.json";a.click();URL.revokeObjectURL(u)});
document.querySelector("#menu-btn").addEventListener("click",()=>alert("과목과 점수는 현재 기기에 자동 저장돼. 상단 백업 버튼으로 JSON 파일을 저장할 수 있어."));
render();
// iOS Safari에서 두 손가락 확대 동작 차단
 document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
 document.addEventListener("gesturechange",e=>e.preventDefault(),{passive:false});
 document.addEventListener("touchmove",e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
