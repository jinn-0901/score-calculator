const KEY="score-calculator-subjects-v3";
const terms=["1학년/1학기","1학년/2학기","2학년/1학기","2학년/2학기","3학년/1학기","3학년/2학기"];
const catalog={
"1학년/1학기":["공통국어1","공통수학1","공통영어1","한국사1","통합사회1","통합과학1","과학탐구실험1","체육1","음악","정보"],
"1학년/2학기":["공통국어2","공통수학2","공통영어2","한국사2","통합사회2","통합과학2","과학탐구실험2","체육2","진로와 직업"],
"2학년/1학기":["문학","대수","영어Ⅰ","스포츠 문화","스포츠 과학","독서 토론과 글쓰기","경제수학","기하","화법과 언어","주제 탐구 독서","미적분Ⅱ","수학과제탐구","미디어 영어","세계시민과 지리","사회와 문화","현대사회와 윤리","동아시아 역사 기행","물리학","화학","생명과학","세계사","한국지리 탐구","정치","일본어","중국어","음악 연주와 창작","미술 창작","인간과 심리","교육의 이해","보건","생태와 환경"],
"2학년/2학기":["독서와 작문","미적분Ⅰ","영어 독해와 작문","스포츠 생활1","운동과 건강","인간과 경제활동","심화 영어","심화 영어 독해와 작문","여행지리","역사로 탐구하는 현대 세계","윤리문제 탐구","전자기와 양자","화학반응의 세계","생물의 유전","일본어 회화","중국어 회화"],
"3학년/1학기":["확률과 통계","영어Ⅱ","문학과 영상","언어생활 탐구","인공지능 수학","수학과 문화","사회문제 탐구","융합과학 탐구","심화 일본어","심화 중국어","음악과 미디어","미술 감상과 비평"],
"3학년/2학기":[]
};
const seed=terms.flatMap(term=>(catalog[term]||[]).map((name,i)=>({id:term+"-"+i,term,name,exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",weights:[30,30,20,10,10],students:"",rank:""})));
let subjects=load(),editingId=null;
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(Array.isArray(saved)&&saved.length)return saved;const old=JSON.parse(localStorage.getItem("score-calculator-subjects-v2")||"null");if(Array.isArray(old)&&old.length){const merged=seed.map(s=>{const match=old.find(x=>x.term===s.term&&x.name===s.name);return match?{...s,...match}:s});const extras=old.filter(x=>!seed.some(s=>s.term===x.term&&s.name===x.name));return [...merged,...extras]}return seed.map(s=>({...s}))}catch{return seed.map(s=>({...s}))}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(subjects))}catch{alert("브라우저 저장 공간을 사용할 수 없어. JSON 백업을 이용해줘.")}}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n=v=>v===""||v===null||v===undefined?null:Number(v);
function calculate(s){
 const keys=["exam1","exam2","perf1","perf2","perf3"],weights=s.weights||[30,30,20,10,10];
 let total=0,weightSum=0,has=false;
 keys.forEach((k,i)=>{const score=n(s[k]),w=n(weights[i])??0;if(score!==null){has=true;total+=score*w/100;weightSum+=w}});
 const complete=has&&weightSum>0;
 const raw=complete?Math.round(total*10)/10:null;
 const achievement=raw===null?"—":raw>=90?"A":raw>=80?"B":raw>=70?"C":raw>=60?"D":"E";
 const students=n(s.students),rank=n(s.rank);
 let grade="—";
 if(students>0&&rank>0&&rank<=students){
  const pct=rank/students;
  grade=pct<=.10?1:pct<=.34?2:pct<=.66?3:pct<=.90?4:5;
 }
 return {total:complete?Math.round(total*10)/10:"—",raw:raw===null?"—":raw,achievement,grade};
}
function prop(label,value){return '<div class="property"><span class="property-label">'+label+'</span><span class="property-value">'+esc(value??"—")+'</span></div>'}
function card(s){const c=calculate(s);return '<article class="subject-card" data-id="'+esc(s.id)+'" tabindex="0"><h3 class="subject-title">'+esc(s.name)+'</h3><div class="properties"><div class="property-group exam">'+prop("1차 지필고사",s.exam1||"미입력")+prop("2차 지필고사",s.exam2||"미입력")+'</div><div class="property-group performance">'+prop("수행평가 1",s.perf1||"미입력")+prop("수행평가 2",s.perf2||"미입력")+prop("수행평가 3",s.perf3||"미입력")+'</div><div class="property-group summary">'+prop("합계",c.total)+prop("원점수",c.raw)+prop("성취도",c.achievement)+'</div><div class="property-group rank">'+prop("등급",c.grade)+prop("수강자 수",s.students||"미입력")+prop("석차",s.rank||"미입력")+'</div></div></article>'}
function render(){const q=(document.querySelector("#search")?.value||"").trim().toLowerCase(),board=document.querySelector("#board");if(!board)return;board.innerHTML=terms.map(term=>{const items=subjects.filter(s=>s.term===term&&(!q||String(s.name).toLowerCase().includes(q)));return items.length?'<section class="term-column"><div class="column-head"><span class="term-tag">'+term+'</span><span class="count">'+items.length+'</span><div class="column-actions"><button data-add-term="'+term+'">＋</button></div></div>'+items.map(card).join("")+'</section>':""}).join("");board.querySelectorAll(".subject-card").forEach(el=>{el.addEventListener("click",()=>openEditor(el.dataset.id));el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openEditor(el.dataset.id)}})});board.querySelectorAll("[data-add-term]").forEach(b=>b.addEventListener("click",()=>openEditor(null,b.dataset.addTerm)))}
const fields=["name","term","exam1","exam2","perf1","perf2","perf3","students","rank"];
function openEditor(id,term){editingId=id;const item=subjects.find(s=>String(s.id)===String(id));const d=item||{name:"",term:term||terms[0],exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",weights:[30,30,20,10,10],students:"",rank:""};document.querySelector("#modal-title").textContent=item?"과목 수정":"과목 추가";fields.forEach(k=>document.querySelector("#edit-"+k).value=d[k]??"");(d.weights||[30,30,20,10,10]).forEach((v,i)=>document.querySelector("#weight-"+i).value=v);updatePreview();document.querySelector("#delete-subject").hidden=!item;document.querySelector("#editor").showModal()}
function updatePreview(){const d={};fields.forEach(k=>d[k]=document.querySelector("#edit-"+k).value);d.weights=[0,1,2,3,4].map(i=>document.querySelector("#weight-"+i).value);const c=calculate(d);document.querySelector("#calc-preview").innerHTML='<span>합계 <b>'+c.total+'</b></span><span>원점수 <b>'+c.raw+'</b></span><span>성취도 <b>'+c.achievement+'</b></span><span>등급 <b>'+c.grade+'</b></span>'}
document.querySelectorAll("#editor input").forEach(el=>el.addEventListener("input",updatePreview));
document.querySelector("#editor-form").addEventListener("submit",e=>{if(e.submitter?.value!=="save")return;e.preventDefault();const d={};fields.forEach(k=>d[k]=document.querySelector("#edit-"+k).value);d.weights=[0,1,2,3,4].map(i=>Number(document.querySelector("#weight-"+i).value)||0);if(!d.name.trim())return;d.id=editingId??("s-"+Date.now());subjects=editingId===null?[...subjects,d]:subjects.map(s=>String(s.id)===String(editingId)?d:s);persist();document.querySelector("#editor").close();render()});
document.querySelector("#delete-subject").addEventListener("click",()=>{if(editingId===null)return;subjects=subjects.filter(s=>String(s.id)!==String(editingId));persist();document.querySelector("#editor").close();render()});
document.querySelector("#add-subject").addEventListener("click",()=>openEditor(null));
document.querySelector("#search-toggle").addEventListener("click",()=>{const w=document.querySelector("#search-wrap");w.hidden=!w.hidden;if(!w.hidden)document.querySelector("#search").focus();else{document.querySelector("#search").value="";render()}});
document.querySelector("#search").addEventListener("input",render);
document.querySelector("#sort-btn").addEventListener("click",()=>{subjects.sort((a,b)=>terms.indexOf(a.term)-terms.indexOf(b.term)||String(a.name).localeCompare(String(b.name),"ko"));persist();render()});
document.querySelector("#filter-btn").addEventListener("click",()=>{document.querySelector("#search-wrap").hidden=false;document.querySelector("#search").focus()});
document.querySelector("#export-btn").addEventListener("click",()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(subjects,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="원점수-계산기-백업.json";a.click();URL.revokeObjectURL(u)});
document.querySelector("#menu-btn").addEventListener("click",()=>alert("과목과 점수는 현재 기기에 자동 저장돼. 상단 공유 버튼으로 JSON 백업도 할 수 있어."));
render();