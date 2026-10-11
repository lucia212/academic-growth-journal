
var TOTAL_CREDITS=160;
var appData={courses:[],records:{competition:[],internship:[],research:[]}};
var STAMPS=[
{id:'diligent',name:'全勤',cond:function(d){return d.courses.length>0}},
{id:'comp',name:'竞赛',cond:function(d){return d.records.competition.length>=3}},
{id:'intern',name:'实习',cond:function(d){return d.records.internship.length>=2}},
{id:'research',name:'科研',cond:function(d){return d.records.research.length>=3}},
{id:'allround',name:'全能',cond:function(d){return d.records.competition.length>=1&&d.records.internship.length>=1&&d.records.research.length>=1}}
];

function renderStamp(cid,unlocked,color){
var c=color||(unlocked?'#C9A9A6':'#D4C4B0');
var t=unlocked?'#C9A9A6':'#9A948E';
var s=unlocked?'1':'0.5';
return '<svg class="stamp-svg" viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">'+
'<rect class="stamp-border" x="4" y="4" width="64" height="64" rx="7" stroke="'+c+'" stroke-dasharray="2 1.5" opacity="'+s+'"/>'+
'<rect class="stamp-inner" x="10" y="10" width="52" height="52" rx="4" fill="'+c+'" fill-opacity="0.08" stroke="none"/>'+
'<text class="stamp-text" x="36" y="28" fill="'+t+'">'+cid+'</text>'+
'<text class="stamp-sub" x="36" y="44" fill="'+t+'" opacity="0.6" font-size="7">'+(unlocked?'已解锁':'未解锁')+'</text>'+
'</svg>';
}

function getEvalTags(d){var t=[],g=calcTotalGpa(d.courses),pt=d.records.competition.length+d.records.internship.length+d.records.research.length+(d.records.project||[]).length;if(g!==null&&g>3.8)t.push({name:'学神',type:'rose'});else if(g!==null&&g>3.0)t.push({name:'学霸',type:'sage'});if(pt>3)t.push({name:'实践达人',type:'sage'});if(d.records.research.length>=2)t.push({name:'科研新星',type:'rose'});if(g!==null&&g>3.0&&pt>3)t.push({name:'全面发展',type:'warm'});return t}
function generateSummary(d){var g=calcTotalGpa(d.courses),gs=g!==null?g.toFixed(2):'--',tc=d.courses.length,tr=d.records.competition.length+d.records.internship.length+d.records.research.length+(d.records.project||[]).length;if(tc===0&&tr===0)return '';var s='你目前共记录了 '+tc+' 门课程';if(g!==null)s+=', GPA '+gs;if(tr>0)s+=', 以及 '+tr+' 项实践经历';s+='。';if(g!==null&&g>3.8)s+=' 学业表现卓越，堪称学神级别！';else if(g!==null&&g>3.0)s+=' 学业成绩优异，继续保持！';else if(g!==null&&g>0)s+=' 继续努力，未来可期！';if(tr>5)s+=' 实践经历丰富，综合能力突出。';else if(tr>0)s+=' 实践经历正在积累中，加油！';return s}
function getTreeStage(d){var t=d.courses.length+d.records.competition.length+d.records.internship.length+d.records.research.length+(d.records.project||[]).length;if(t===0)return 0;if(t<=3)return 1;if(t<=7)return 2;if(t<=12)return 3;return 4}
function getTreeLabel(s){var l=['种下一颗种子','小苗破土而出','树苗茁壮成长','枝叶日渐繁茂','大树开花结果'];return l[s]||l[0]}

function renderTree(stage){
var svg=document.getElementById('growthTreeSvg');
var tc='#6B6560',lc=['#D4C4B0','#A8B5A0','#8FA088','#7A9A70','#5A8A50'];
var html='',cx=100,gy=230;
html+='<ellipse cx="'+cx+'" cy="'+gy+'" rx="60" ry="6" fill="var(--border)" opacity="0.5"/>';
if(stage===0){
html+='<ellipse cx="'+cx+'" cy="'+(gy-4)+'" rx="10" ry="7" fill="'+lc[0]+'" opacity="0.6"/>';
html+='<path d="M 97 '+(gy-6)+' Q 100 '+(gy-18)+' 103 '+(gy-6)+'" stroke="'+lc[0]+'" stroke-width="1.5" fill="none"/>';
}else{
var th=40+stage*30,ty=gy-th,cl=lc[stage]||lc[lc.length-1],ls=20+stage*10;
html+='<path d="M '+(cx-5)+' '+gy+' L '+(cx-3)+' '+(ty+5)+' L '+(cx+3)+' '+(ty+5)+' L '+(cx+5)+' '+gy+' Z" fill="'+tc+'" opacity="0.7"/>';
if(stage>=1){
html+='<ellipse cx="'+cx+'" cy="'+ty+'" rx="'+ls+'" ry="'+(ls*0.7)+'" fill="'+cl+'" opacity="0.5"/>';
html+='<ellipse cx="'+(cx-ls*0.5)+'" cy="'+(ty+5)+'" rx="'+(ls*0.6)+'" ry="'+(ls*0.5)+'" fill="'+cl+'" opacity="0.4"/>';
html+='<ellipse cx="'+(cx+ls*0.5)+'" cy="'+(ty+5)+'" rx="'+(ls*0.6)+'" ry="'+(ls*0.5)+'" fill="'+cl+'" opacity="0.4"/>';
}if(stage>=2){
html+='<ellipse cx="'+(cx-ls*0.3)+'" cy="'+(ty-ls*0.3)+'" rx="'+(ls*0.5)+'" ry="'+(ls*0.4)+'" fill="'+cl+'" opacity="0.35"/>';
html+='<ellipse cx="'+(cx+ls*0.3)+'" cy="'+(ty-ls*0.3)+'" rx="'+(ls*0.5)+'" ry="'+(ls*0.4)+'" fill="'+cl+'" opacity="0.35"/>';
}if(stage>=3){
html+='<line x1="'+(cx-3)+'" y1="'+(ty+20)+'" x2="'+(cx-25)+'" y2="'+(ty+8)+'" stroke="'+tc+'" stroke-width="2" stroke-linecap="round" opacity="0.5"/>';
html+='<line x1="'+(cx+3)+'" y1="'+(ty+20)+'" x2="'+(cx+25)+'" y2="'+(ty+8)+'" stroke="'+tc+'" stroke-width="2" stroke-linecap="round" opacity="0.5"/>';
html+='<ellipse cx="'+(cx-25)+'" cy="'+(ty+5)+'" rx="15" ry="10" fill="'+cl+'" opacity="0.3"/>';
html+='<ellipse cx="'+(cx+25)+'" cy="'+(ty+5)+'" rx="15" ry="10" fill="'+cl+'" opacity="0.3"/>';
}if(stage>=4){
html+='<circle cx="'+(cx-12)+'" cy="'+(ty-8)+'" r="4" fill="var(--accent-rose)" opacity="0.8"/>';
html+='<circle cx="'+(cx+14)+'" cy="'+(ty-5)+'" r="4" fill="var(--accent-rose)" opacity="0.8"/>';
html+='<circle cx="'+cx+'" cy="'+(ty-12)+'" r="3.5" fill="var(--accent-rose)" opacity="0.7"/>';
html+='<circle cx="'+(cx-20)+'" cy="'+(ty+2)+'" r="3" fill="var(--accent-rose)" opacity="0.6"/>';
html+='<circle cx="'+(cx+22)+'" cy="'+ty+'" r="3" fill="var(--accent-rose)" opacity="0.6"/>';
}}
svg.innerHTML=html;
}

function renderPieChart(earned,total){var pie=document.getElementById('creditPieChart'),pct=total>0?Math.min(earned/total,1):0,deg=pct*360;pie.style.background=pct>=1?'conic-gradient(var(--accent-sage) 0deg 360deg)':'conic-gradient(var(--accent-sage) 0deg '+deg+'deg,var(--border) '+deg+'deg 360deg)'}
function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
var _tt=null;function showToast(m){var e=document.getElementById('toast');e.textContent=m;e.classList.add('show');clearTimeout(_tt);_tt=setTimeout(function(){e.classList.remove('show')},2500)}

function updatePrediction(){
var n=document.getElementById('predName').value.trim(),cd=parseFloat(document.getElementById('predCredits').value),sc=parseFloat(document.getElementById('predScore').value),rd=document.getElementById('predictionResult');
if(!n||isNaN(cd)||cd<=0||cd>8||isNaN(sc)||sc<0||sc>100){rd.innerHTML='<span class="prediction-empty">输入假设分数查看预测结果</span>';return}
var cg=calcTotalGpa(appData.courses),pg=predictGpa(appData.courses,cd,sc);
if(cg===null||pg===null){rd.innerHTML='<span class="prediction-empty">请先录入课程</span>';return}
var d=pg-cg,dc=d>=0?'up':'down',ds=d>=0?'+':'';
rd.innerHTML='<div class="pred-gpa">'+pg.toFixed(2)+'</div><div class="pred-detail">当前 '+cg.toFixed(2)+'，变化 <span class="gpa-change '+dc+'">'+ds+d.toFixed(4)+'</span></div>';
}

function renderAll(){renderPage1();renderPage2();renderPage3();updateQuickStats()}

function renderPage1(){
var courses=appData.courses,gpa=calcTotalGpa(courses),tc=calcTotalCredits(courses);
document.getElementById('gpaDisplay').textContent=gpa!==null?gpa.toFixed(2):'---';
document.getElementById('gpaLabel').textContent=gpa!==null?'基于 '+courses.length+' 门课程，共 '+tc.toFixed(1)+' 学分':'还没有课程数据';
var cl=document.getElementById('courseListContainer');
document.getElementById('courseCount').textContent=courses.length;
if(courses.length===0){
cl.innerHTML='<div class="empty-state"><div class="empty-state-illus"><svg viewBox="0 0 120 80" width="80" height="53" style="stroke:var(--accent-warm);stroke-width:1.2;fill:none;stroke-linecap:round;stroke-linejoin:round"><path d="M60 5 L15 30 L15 65 L60 75 L105 65 L105 30 Z"/><path d="M15 30 L60 45 L105 30"/><path d="M60 45 L60 75"/><path d="M38 50 L22 58"/><path d="M82 50 L98 58"/></svg></div><p>还没有课程记录，点击上方添加</p></div>';
}else{
var h='';
for(var i=0;i<courses.length;i++){var c=courses[i],g=calcGpa(parseFloat(c.score));
h+='<div class="course-item"><div class="course-info"><span class="course-name">'+esc(c.name)+'</span><span class="course-meta">'+c.credits+' 学分</span><span class="course-score">'+(c.score==null?'未出分':c.score+' 分')+'</span><span class="course-gpa">GPA '+(c.status==='completed'&&c.score!=null?g.toFixed(2):'--')+'</span></div><div class="course-actions"><button class="btn btn-icon btn-ghost" onclick="editCourse(\''+c.id+'\')"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button><button class="btn btn-icon btn-ghost btn-danger" onclick="deleteCourse(\''+c.id+'\')"><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></div></div>';
}cl.innerHTML=h;}
var earned=tc,total=TOTAL_CREDITS,pct=Math.min(earned/total,1)*100;
document.getElementById('creditPercent').textContent=total>0?pct.toFixed(1)+'%':'0%';
document.getElementById('creditProgressFill').style.width=pct+'%';
if(earned>=total){document.getElementById('creditMeta').innerHTML='已修 '+earned.toFixed(1)+' 学分 / 共 '+total+' 学分 <span class="status-badge excess">已超额完成</span>';}
else{document.getElementById('creditMeta').textContent='已修 '+earned.toFixed(1)+' 学分 / 共 '+total+' 学分';}
renderPieChart(earned,total);document.getElementById('pieCenterPct').textContent=total>0?pct.toFixed(1)+'%':'0%';document.getElementById('pieEarned').textContent=earned.toFixed(1);document.getElementById('pieRemaining').textContent=Math.max(0,total-earned).toFixed(1);
updatePrediction();
}

function renderRecordList(type,listId,countId){
var records=appData.records[type]||[];
document.getElementById(countId).textContent=records.length;
var container=document.getElementById(listId);
if(records.length===0){container.innerHTML='<div class="empty-state"><p>暂无记录</p></div>';return;}
var h='';
for(var i=0;i<records.length;i++){var r=records[i];
h+='<div class="record-item"><div class="record-info"><h4>'+esc(r.name)+'</h4><p>'+(r.time?esc(r.time):'')+(r.role?' | '+esc(r.role):'')+'</p>'+(r.description?'<p class="record-desc">'+esc(r.description)+'</p>':'')+'</div><div class="record-actions"><button class="btn btn-icon btn-ghost btn-danger" onclick="deleteRecord(\''+type+'\',\''+r.id+'\')"><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></div></div>';
}container.innerHTML=h;
}

function renderPage2(){
renderRecordList('competition','compList','compCount');
renderRecordList('internship','internList','internCount');
renderRecordList('research','researchList','researchCount');
var stage=getTreeStage(appData);renderTree(stage);
document.getElementById('treeStageLabel').textContent=getTreeLabel(stage);
var grid=document.getElementById('stampGrid');
var uc=0;for(var i=0;i<STAMPS.length;i++){if(STAMPS[i].cond(appData))uc++;}
document.getElementById('medalSubtitle').textContent=uc>0?'已解锁 '+uc+'/'+STAMPS.length+' 枚印章':'继续记录以解锁更多印章';
var h='';
for(var i=0;i<STAMPS.length;i++){var m=STAMPS[i],unlocked=m.cond(appData);
h+='<div class="stamp-wrap '+(unlocked?'unlocked':'locked')+'">'+renderStamp(m.name,unlocked)+'<span class="stamp-name">'+m.name+'达人</span><span class="stamp-status">'+(unlocked?'已解锁':'未解锁')+'</span></div>';}
grid.innerHTML=h;
}

function renderPage3(){
var courses=appData.courses,gpa=calcTotalGpa(courses),gpaStr=gpa!==null?gpa.toFixed(2):'--';
var totalCredits=calcTotalCredits(courses);
var totalRecords=appData.records.competition.length+appData.records.internship.length+appData.records.research.length+(appData.records.project||[]).length;

// 头部 summary chips
var sg=document.getElementById('summaryGpa');if(sg)sg.textContent=gpaStr;
var sco=document.getElementById('summaryCourses');if(sco)sco.textContent=courses.length;
var scr=document.getElementById('summaryCredits');if(scr)scr.textContent=totalCredits.toFixed(1);
var sre=document.getElementById('summaryRecords');if(sre)sre.textContent=totalRecords;

// 课程列表（course-row 样式）
var rc=document.getElementById('resumeCourses');
if(courses.length===0){rc.innerHTML='<div class="empty-slot">暂无课程记录 — 添加第一门课程开始你的旅程</div>';}
else{var h='';for(var i=0;i<courses.length;i++){h+='<div class="course-row"><span class="course-name">'+esc(courses[i].name)+'</span><span class="course-detail"><span class="score">'+(courses[i].score==null?'未出分':courses[i].score)+'</span><span class="sep">·</span><span>'+courses[i].credits+' 学分</span></span></div>';}rc.innerHTML=h;}

// 经历列表（timeline-item 样式）
function rr(cid,type,label){var c=document.getElementById(cid),r=appData.records[type]||[];if(r.length===0){c.innerHTML='<div class="empty-slot">暂无'+label+'记录</div>';return;}var h='';for(var i=0;i<r.length;i++){h+='<div class="timeline-item"><div class="timeline-title">'+esc(r[i].name)+'</div><div class="timeline-meta">'+(r[i].time?esc(r[i].time):'')+(r[i].role?' · '+esc(r[i].role):'')+'</div></div>';}c.innerHTML=h;}
rr('resumeCompetitions','competition','竞赛');rr('resumeInternships','internship','实习');rr('resumeResearch','research','科研');

// 智能画像：徽章式标签
var tags=getEvalTags(appData),tc=document.getElementById('evalTagsContainer'),se=document.getElementById('evalSummary');
if(tags.length===0&&courses.length===0){tc.innerHTML='<div class="empty-slot" style="flex:1;min-width:100%">开始记录你的学业旅程，解锁专属标签</div>';se.style.display='none';}
else{
  var tagIconMap={'学霸':'<svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M6 12v5c2 2 10 2 12 0v-5"/></svg>','实践达人':'<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>','科研新星':'<svg viewBox="0 0 24 24"><path d="M9 2L15 8 13 10 7 4z"/><path d="M4 6L10 12 8 14 2 8z"/><path d="M14 10L20 16 18 18 12 12z"/></svg>','竞赛能手':'<svg viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 6 8 6 9z"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 18 8 18 9z"/><path d="M10 22V2h4v20"/></svg>','全面发展':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>'};
  var th='';for(var i=0;i<tags.length;i++){
    var tagIcon=tagIconMap[tags[i].name]||'<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>';
    var tagCls=tags[i].type==='rose'?'tag-rose':tags[i].type==='warm'?'tag-warm':tags[i].type==='sage'?'tag-sage':'';
    th+='<div class="badge-tag '+tagCls+'">'+tagIcon+'<span class="badge-label">'+tags[i].name+'</span><span class="badge-sub">UNLOCKED</span></div>';
  }tc.innerHTML=th;
  var s=generateSummary(appData);if(s){se.textContent=s;se.style.display='block';}else{se.style.display='none';}
}
}

function updateQuickStats(){var g=calcTotalGpa(appData.courses);document.getElementById('statGpa').textContent=g!==null?g.toFixed(2):'--';document.getElementById('statCredits').textContent=calcTotalCredits(appData.courses).toFixed(1);document.getElementById('statComp').textContent=appData.records.competition.length;document.getElementById('statIntern').textContent=appData.records.internship.length;document.getElementById('statResearch').textContent=appData.records.research.length}

document.addEventListener('DOMContentLoaded',async function(){
var tabs=document.querySelectorAll('.tab-btn');
for(var i=0;i<tabs.length;i++){tabs[i].addEventListener('click',function(){
for(var j=0;j<tabs.length;j++){tabs[j].classList.remove('active');tabs[j].setAttribute('aria-selected','false')}
var ps=document.querySelectorAll('.page-section');for(var j=0;j<ps.length;j++)ps[j].classList.remove('active');
this.classList.add('active');this.setAttribute('aria-selected','true');document.getElementById(this.dataset.tab).classList.add('active');
})}
var st=document.querySelectorAll('.sub-tab-btn');
for(var i=0;i<st.length;i++){st[i].addEventListener('click',function(){
for(var j=0;j<st.length;j++)st[j].classList.remove('active');
var sc=document.querySelectorAll('.sub-tab-content');for(var j=0;j<sc.length;j++)sc[j].classList.remove('active');
this.classList.add('active');document.getElementById('sub-'+this.dataset.subtab).classList.add('active');
})}
document.getElementById('addCourseBtn').addEventListener('click',addCourse);
['predName','predCredits','predScore'].forEach(function(id){document.getElementById(id).addEventListener('input',updatePrediction)});
document.getElementById('courseForm').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addCourse()}});
document.getElementById('exportResumeBtn').addEventListener('click',exportResume);
document.getElementById("importCsvBtn").addEventListener("click",importCSV);
var inputs=document.querySelectorAll('.form-input');for(var i=0;i<inputs.length;i++){inputs[i].addEventListener('input',function(){this.classList.remove('error')})}
setupJournal();
try{await loadData();renderAll()}catch(e){showToast(e.message)}
});
