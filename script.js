const KEY="score-calculator-subjects-v3";
const terms=["1학년/1학기","1학년/2학기","2학년/1학기","2학년/2학기","3학년/1학기","3학년/2학기"];
const catalog={
"1학년/1학기":["공통국어1","공통영어1","공통수학1","통합사회1","한국사1","통합과학1","과학탐구실험1","음악","스포츠 문화"],
"1학년/2학기":["공통국어2","공통수학2","공통영어2","한국사2","통합사회2","통합과학2","과학탐구실험2","체육1","음악 감상과 비평","정보"],
"2학년/1학기":["문학","대수","영어 I","체육2","물리학","화학","생명과학","일본어","음악 연주와 창작"],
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
const unitMap={"과학탐구실험1":"3단위","음악":"3단위","스포츠 문화":"3단위","과학탐구실험2":"3단위","체육1":"3단위","음악 감상과 비평":"3단위","체육2":"3단위","음악 연주와 창작":"3단위","스포츠 과학":"3단위"};
const seed=terms.flatMap(term=>(catalog[term]||[]).map((name,i)=>({id:term+"-"+i,term,name,unit:unitMap[name]||"5단위",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",perf4:"",weights:ratioMap[name]||{written:null,performance:[null,null,null,null]},students:(term==="1학년/1학기"?90:term==="1학년/2학기"?81:""),rank:""})));
let subjects=load(),editingId=null;
function normalize(s){let w=s.weights;if(Array.isArray(w)){const r=ratioMap[s.name];w=r?{written:r.written,performance:r.performance.slice()}:{written:null,performance:[null,null,null,null]};}else if(!w||typeof w!=="object")w=ratioMap[s.name]||{written:null,performance:[null,null,null,null]};return {...s,unit:s.unit||unitMap[s.name]||"5단위",perf4:s.perf4??"",weights:{written:w.written??null,performance:[0,1,2,3].map(i=>w.performance?.[i]??null)}}}
function load(){try{const keys=[KEY,"score-calculator-subjects-v2","score-calculator-subjects-v1","score-calculator-subjects"];const stores=keys.map(k=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return Array.isArray(v)?v:[]}catch{return []}});const saved=stores.flat();if(!saved.length)return seed.map(normalize);const base=seed.map(s=>{const matches=saved.filter(x=>x.term===s.term&&x.name===s.name);const old=matches[matches.length-1];const merged=old?{...s,...old,weights:ratioMap[s.name]||old.weights}:s;return normalize({...merged,students:s.term==="1학년/1학기"?90:s.term==="1학년/2학기"?81:merged.students})});const extras=saved.filter(x=>!seed.some(s=>s.term===x.term&&s.name===x.name)&&!(x.term==="1학년/1학기"&&["체육1","정보"].includes(x.name))).reduce((a,x)=>{const i=a.findIndex(y=>y.term===x.term&&y.name===x.name);if(i<0)a.push(normalize(x));else a[i]=normalize({...a[i],...x});return a},[]);return [...base,...extras]}catch{return seed.map(normalize)}}
function persist(){try{const data=JSON.stringify(subjects);localStorage.setItem(KEY,data);localStorage.setItem("score-calculator-subjects-v2",data)}catch{alert("브라우저 저장 공간을 사용할 수 없어. JSON 백업을 이용해줘.")}}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n=v=>v===""||v===null||v===undefined?null:Number(v);
const achievementRanges={
 "공통국어1":[84,69,54,39,22],
 "공통수학1":[77,63,48,33,18],
 "공통영어1":[82,64,47,29,13],
 "한국사1":[90,80,70,60,40],
 "통합사회1":[86,72,56,39,26],
 "통합과학1":[89,74,59,41,22],
 "과학탐구실험1":[80,60,40],
 "스포츠 문화":[80,60,0],
 "음악":[80,60,0],
 "공통국어2":[79,64,50,35,19],
 "공통수학2":[78,64,49,34,18],
 "공통영어2":[77,63,49,35,20],
 "한국사2":[78,63,48,33,18],
 "통합사회2":[85,72,57,40,24],
 "통합과학2":[89,74,59,44,25],
 "과학탐구실험2":[80,60,40],
 "체육1":[80,60,0],
 "음악 감상과 비평":[80,60,0],
 "정보":[85,67,55,40,0]
};
function calculate(s){const w=s.weights||{},pw=w.performance||[],written=n(w.written);let total=0,used=0;["exam1","exam2"].forEach(k=>{const v=n(s[k]);if(v!==null&&written!==null){total+=v*written/100;used+=written}});["perf1","perf2","perf3","perf4"].forEach((k,i)=>{const v=n(s[k]),p=n(pw[i]);if(v!==null&&p!==null){total+=v*p/100;used+=p}});const complete=used>0;const roundedTotal=complete?Math.round(total*10)/10:null;const raw=complete?Math.round(roundedTotal):null;const isThreeUnit=s.unit==="3단위";const bands=achievementRanges[s.name];const achievement=raw===null?"—":bands?(raw>=bands[0]?"A":raw>=bands[1]?"B":raw>=bands[2]?"C":bands.length>=5?(raw>=bands[3]?"D":raw>=bands[4]?"E":"I"):"C"):(isThreeUnit?(raw>=80?"A":raw>=60?"B":"C"):(raw>=90?"A":raw>=80?"B":raw>=70?"C":raw>=60?"D":raw>=40?"E":"I"));const students=n(s.students),rank=n(s.rank);let grade="—";if(!isThreeUnit&&students>0&&rank>0&&rank<=students){const pct=rank/students;grade=pct<=.10?1:pct<=.34?2:pct<=.66?3:pct<=.90?4:5}return {total:roundedTotal===null?"—":roundedTotal.toFixed(1),raw:raw===null?"—":raw,achievement,grade,used}}
function prop(label,value,cls=""){return '<div class="property '+cls+'"><span class="property-label">'+label+'</span><span class="property-value">'+esc(value??"—")+'</span></div>'}
function card(s){const c=calculate(s),w=s.weights||{},pw=w.performance||[];const exams=[s.exam1,s.exam2].some(v=>v!=="");const perfs=[s.perf1,s.perf2,s.perf3,s.perf4].some(v=>v!=="");return '<article class="subject-card" data-id="'+esc(s.id)+'" tabindex="0"><div class="card-top"><h3 class="subject-title">'+esc(s.name)+'</h3><span class="unit-tag">'+(s.unit||"")+'</span></div><div class="mini-groups">'+(exams?'<div class="mini-group exam"><span class="group-name">지필</span><span>1차 '+(s.exam1||"—")+'</span><span>2차 '+(s.exam2||"—")+'</span><small>각 '+(w.written??"—")+'%</small></div>':'')+(perfs?'<div class="mini-group performance"><span class="group-name">수행</span>'+[s.perf1,s.perf2,s.perf3,s.perf4].map((v,i)=>v!==""?'<span>'+(i+1)+' · '+esc(v)+' <small>('+(pw[i]??"—")+'%)</small></span>':"").join("")+'</div>':'')+'</div><div class="result-row">'+prop("합계",c.total)+prop("원점수",c.raw)+prop("성취도",c.achievement)+prop("등급",c.grade)+'</div><div class="rank-row"><span>수강자 '+esc(s.students||"—")+'</span><span>석차 '+esc(s.rank||"—")+'</span></div></article>'}
function termAverageGrade(term){const grades=subjects.filter(s=>s.term===term).map(s=>calculate(s).grade).filter(g=>g!=="—");if(!grades.length)return "—";return (grades.reduce((sum,g)=>sum+g,0)/grades.length).toFixed(1)}
function render(){const q=(document.querySelector("#search")?.value||"").trim().toLowerCase(),board=document.querySelector("#board");if(!board)return;board.innerHTML=terms.map(term=>{const items=subjects.filter(s=>s.term===term&&(!q||String(s.name).toLowerCase().includes(q)));return items.length?'<section class="term-column"><div class="column-head"><span class="term-tag">'+term+'</span><span class="term-average">평균 '+termAverageGrade(term)+'등급</span><span class="count">'+items.length+'</span><div class="column-actions"><button data-add-term="'+term+'">＋</button></div></div>'+items.map(card).join("")+'</section>':""}).join("");board.querySelectorAll(".subject-card").forEach(el=>{el.addEventListener("click",()=>openEditor(el.dataset.id));el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openEditor(el.dataset.id)}})});board.querySelectorAll("[data-add-term]").forEach(b=>b.addEventListener("click",()=>openEditor(null,b.dataset.addTerm)))}
const fields=["name","term","unit","exam1","exam2","perf1","perf2","perf3","perf4","students","rank"];
function openEditor(id,term){editingId=id;const item=subjects.find(s=>String(s.id)===String(id));const d=item||normalize({name:"",term:term||terms[0],students:(term||terms[0])==="1학년/1학기"?90:(term||terms[0])==="1학년/2학기"?81:"",exam1:"",exam2:"",perf1:"",perf2:"",perf3:"",perf4:"",weights:{written:null,performance:[null,null,null,null]},students:"",rank:""});document.querySelector("#modal-title").textContent=item?"과목 수정":"과목 추가";fields.forEach(k=>document.querySelector("#edit-"+k).value=d[k]??"");document.querySelector("#weight-written").value=d.weights.written??"";d.weights.performance.forEach((v,i)=>document.querySelector("#weight-perf-"+i).value=v??"");updatePreview();document.querySelector("#delete-subject").hidden=!item;document.querySelector("#editor").showModal()}
function readEditor(){const d={};fields.forEach(k=>d[k]=document.querySelector("#edit-"+k).value);d.weights={written:n(document.querySelector("#weight-written").value),performance:[0,1,2,3].map(i=>n(document.querySelector("#weight-perf-"+i).value))};return d}
function updatePreview(){const c=calculate(readEditor());document.querySelector("#calc-preview").innerHTML='<span>합계 <b>'+c.total+'</b></span><span>원점수 <b>'+c.raw+'</b></span><span>성취도 <b>'+c.achievement+'</b></span><span>등급 <b>'+c.grade+'</b></span>'}
document.querySelectorAll("#editor input, #editor select").forEach(el=>el.addEventListener("input",updatePreview));
document.querySelector("#editor-form").addEventListener("submit",e=>{if(e.submitter?.value!=="save")return;e.preventDefault();const d=readEditor();if(!d.name.trim())return;if(d.term==="1학년/1학기")d.students=90;if(d.term==="1학년/2학기")d.students=81;if(d.weights.performance.some(v=>v!==null&&v>100)||d.weights.written!==null&&d.weights.written>100){alert("반영 비율은 100% 이하여야 해.");return}d.id=editingId??("s-"+Date.now());subjects=editingId===null?[...subjects,d]:subjects.map(s=>String(s.id)===String(editingId)?d:s);persist();document.querySelector("#editor").close();render()});
document.querySelector("#delete-subject").addEventListener("click",()=>{if(editingId===null)return;subjects=subjects.filter(s=>String(s.id)!==String(editingId));persist();document.querySelector("#editor").close();render()});
document.querySelector("#add-subject").addEventListener("click",()=>openEditor(null));
document.querySelector("#search-toggle").addEventListener("click",()=>{const w=document.querySelector("#search-wrap");w.hidden=!w.hidden;if(!w.hidden)document.querySelector("#search").focus();else{document.querySelector("#search").value="";render()}});
document.querySelector("#search").addEventListener("input",render);
document.querySelector("#export-btn").addEventListener("click",()=>{
 if(!window.XLSX){alert("엑셀 파일 기능을 불러오지 못했어. 인터넷 연결을 확인하고 다시 눌러줘.");return}
 const headers=["학년/학기","과목명","1차 지필 점수","2차 지필 점수","지필 반영 비율(각)","수행평가 1 점수","수행평가 2 점수","수행평가 3 점수","수행평가 4 점수","합계","원점수","성취도","석차","등급","수강자 수"];
 const rows=[["원점수 계산기 성적표"],["내 과목별 평가 점수와 계산 결과"],[],headers];
 terms.forEach(term=>subjects.filter(s=>s.term===term).forEach(s=>{const c=calculate(s),w=s.weights||{};rows.push([s.term,s.name,s.exam1,s.exam2,w.written??"",s.perf1,s.perf2,s.perf3,s.perf4,c.total==="—"?"":Number(c.total),c.raw==="—"?"":c.raw,c.achievement==="—"?"":c.achievement,s.rank,c.grade==="—"?"":c.grade,s.students])}));
 const ws=XLSX.utils.aoa_to_sheet(rows);ws["!cols"]=[{wch:15},{wch:20},{wch:13},{wch:13},{wch:15},{wch:15},{wch:15},{wch:15},{wch:15},{wch:10},{wch:10},{wch:10},{wch:10},{wch:8},{wch:12}];ws["!autofilter"]={ref:"A4:O"+rows.length};ws["!freeze"]={xSplit:2,ySplit:4};
 const guide=XLSX.utils.aoa_to_sheet([["원점수 계산기 사용 안내"],["항목","설명"],["합계","평가 점수 × 반영 비율을 합산한 값. 소수점 첫째 자리까지 표시."],["원점수","합계를 반올림한 정수."],["성취도","앱에서 계산된 성취도를 표시."],["등급","수강자 수 대비 석차 기준 5등급: 누적 10%, 34%, 66%, 90% 경계."],["지필 반영 비율","입력한 비율은 1차 지필과 2차 지필 각각에 적용."],["수행평가","수행평가 1~4의 점수를 기록."],["참고","평가 점수와 반영 비율이 비어 있는 항목은 계산에서 제외. 학교의 공식 성적 산출 기준과 다를 수 있음."]]);guide["!cols"]=[{wch:20},{wch:100}];
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"과목별 성적");XLSX.utils.book_append_sheet(wb,guide,"계산 기준");XLSX.writeFile(wb,"원점수_계산기_성적표.xlsx");
});
async function applyWeightConfig(){
 try{
  const termFiles={
   "1학년/1학기":"1학년-1학기",
   "1학년/2학기":"1학년-2학기",
   "2학년/1학기":"2학년-1학기",
   "2학년/2학기":"2학년-2학기"
  };
  const entries=await Promise.all(Object.entries(termFiles).map(async ([term,file])=>{
   const response=await fetch("./weights/"+encodeURIComponent(file)+".json?v=1",{cache:"no-store"});
   if(!response.ok)throw new Error(file+" 설정 파일을 불러오지 못했어.");
   return [term,(await response.json())[term]||{}];
  }));
  const config=Object.fromEntries(entries);
  subjects=subjects.map(subject=>{
   const item=config[subject.term]?.[subject.name];
   if(!item)return subject;
   return {...subject,students:subject.students|| (subject.term==="1학년/1학기"?90:subject.term==="1학년/2학기"?81:""),weights:{written:item.written??null,performance:[0,1,2,3].map(i=>item.performance?.[i]??null)}};
  });
  persist();render();
 }catch(error){console.warn("학기별 반영 비율 파일을 불러오지 못했어.",error)}
}
applyWeightConfig();
render();
// iOS Safari에서 두 손가락 확대 동작 차단
 document.addEventListener("gesturestart",e=>e.preventDefault(),{passive:false});
 document.addEventListener("gesturechange",e=>e.preventDefault(),{passive:false});
 document.addEventListener("touchmove",e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
