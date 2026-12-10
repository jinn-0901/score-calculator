const KEY="score-calculator-subjects-v2";
const initial=[
 {id:1,term:"1학년/1학기",name:"공통국어1",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",total:0,raw:0,achievement:"1",grade:1,rank:0},
 {id:2,term:"1학년/1학기",name:"공통영어1",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",total:0,raw:0,achievement:"1",grade:1,rank:0},
 {id:3,term:"1학년/2학기",name:"공통국어2",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",total:0,raw:0,achievement:"1",grade:5,rank:""},
 {id:4,term:"1학년/2학기",name:"공통영어2",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",total:0,raw:0,achievement:"1",grade:"",rank:""}
];
let subjects=load(),editingId=null;
function load(){try{const saved=localStorage.getItem(KEY);return saved?JSON.parse(saved):initial.map(x=>({...x}))}catch{return initial.map(x=>({...x}))}}
function persist(){localStorage.setItem(KEY,JSON.stringify(subjects))}
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const terms=["1학년/1학기","1학년/2학기","2학년/1학기","2학년/2학기","3학년/1학기","3학년/2학기"];
function prop(label,value,kind){return '<div class="property"><span class="property-label">'+label+'</span><span class="property-value">'+(value===""||value===null?"":esc(value))+'</span></div>'}
function card(s){return '<article class="subject-card" data-id="'+s.id+'" tabindex="0"><h3 class="subject-title">'+esc(s.name)+'</h3><div class="properties"><div class="property-group exam">'+prop("1차 지필고사",s.exam1)+prop("2차 지필고사",s.exam2)+'</div><div class="property-group performance">'+prop("수행평가 1",s.perf1)+prop("수행평가 2",s.perf2)+prop("수행평가 3",s.perf3)+'</div><div class="property-group summary">'+prop("합계",s.total)+prop("원점수",s.raw)+prop("성취도",s.achievement)+'</div><div class="property-group rank">'+prop("등급",s.grade)+prop("석차",s.rank)+'</div></div></article>'}
function render(){const query=(document.querySelector("#search").value||"").trim().toLowerCase();const board=document.querySelector("#board");board.innerHTML=terms.map(term=>{const items=subjects.filter(s=>s.term===term&&(!query||s.name.toLowerCase().includes(query)));if(!items.length&&!query)return "";if(!items.length)return "";return '<section class="term-column"><div class="column-head"><span class="term-tag">'+term+'</span><span class="count">'+items.length+'</span><div class="column-actions"><button data-add-term="'+term+'" aria-label="과목 추가">＋</button></div></div>'+items.map(card).join("")+'</section>'}).join("");board.querySelectorAll(".subject-card").forEach(el=>{el.addEventListener("click",()=>openEditor(Number(el.dataset.id)));el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openEditor(Number(el.dataset.id))}})});board.querySelectorAll("[data-add-term]").forEach(btn=>btn.addEventListener("click",()=>openEditor(null,btn.dataset.addTerm)))}
const fields=["name","term","exam1","exam2","perf1","perf2","perf3","total","raw","achievement","grade","rank"];
function openEditor(id,term){editingId=id;const item=subjects.find(s=>s.id===id);const data=item||{name:"",term:term||"1학년/1학기",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",total:0,raw:0,achievement:"",grade:"",rank:""};document.querySelector("#modal-title").textContent=item?"과목 수정":"과목 추가";fields.forEach(key=>document.querySelector("#edit-"+key).value=data[key]??"");document.querySelector("#delete-subject").hidden=!item;document.querySelector("#editor").showModal()}
document.querySelector("#editor-form").addEventListener("submit",e=>{if(e.submitter?.value!=="save")return;e.preventDefault();const data={};fields.forEach(key=>data[key]=document.querySelector("#edit-"+key).value);if(!data.name.trim())return;data.id=editingId??Date.now();if(editingId===null)subjects.push(data);else subjects=subjects.map(s=>s.id===editingId?data:s);persist();document.querySelector("#editor").close();render()});
document.querySelector("#delete-subject").addEventListener("click",()=>{if(editingId===null)return;subjects=subjects.filter(s=>s.id!==editingId);persist();document.querySelector("#editor").close();render()});
document.querySelector("#add-subject").addEventListener("click",()=>openEditor(null));
document.querySelector("#search-toggle").addEventListener("click",()=>{const el=document.querySelector("#search-wrap");el.hidden=!el.hidden;if(!el.hidden)document.querySelector("#search").focus();else{document.querySelector("#search").value="";render()}});
document.querySelector("#search").addEventListener("input",render);
document.querySelector("#sort-btn").addEventListener("click",()=>{subjects.sort((a,b)=>terms.indexOf(a.term)-terms.indexOf(b.term)||a.name.localeCompare(b.name,"ko"));persist();render()});
document.querySelector("#filter-btn").addEventListener("click",()=>{document.querySelector("#search-wrap").hidden=false;document.querySelector("#search").focus()});
document.querySelector("#export-btn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(subjects,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="원점수-계산기-백업.json";a.click();URL.revokeObjectURL(url)});
document.querySelector("#menu-btn").addEventListener("click",()=>alert("입력한 과목 정보는 현재 기기에 저장돼."));
render();