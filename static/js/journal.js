/* Persistent workflows for the journal. All user text is escaped or assigned via textContent. */
var journalSettings = {total_credits:160,gpa_rule:'linear4'}, milestones = [], courseEditing = '', recordEditing = '', milestoneEditing = '';
const labels = {competition:'竞赛',internship:'实习',research:'科研',project:'项目'};
const states = {planned:'计划',ongoing:'进行中',completed:'已完成'};
async function loadData() {
  const [courses, records, settings, entries] = await Promise.all([
    api('/api/courses'),api('/api/records'),api('/api/settings'),api('/api/milestones')]);
  appData = {courses,records}; journalSettings=settings; milestones=entries; TOTAL_CREDITS=settings.total_credits;
}
function calcGpa(score) {
  if (score == null) return 0;
  if (journalSettings.gpa_rule === 'bands4') {
    for (const [lower,value] of [[90,4],[85,3.7],[82,3.3],[78,3],[75,2.7],[72,2.3],[68,2],[64,1.5],[60,1]]) if(score>=lower)return value;
    return 0;
  }
  return Math.max(0,Math.min(4,score/10-5));
}
function graded(courses) {return courses.filter(c=>c.status==='completed' && c.score!=null);}
function calcTotalGpa(courses) {let rows=graded(courses), credits=rows.reduce((s,c)=>s+c.credits,0);return credits?rows.reduce((s,c)=>s+calcGpa(c.score)*c.credits,0)/credits:null;}
function calcTotalCredits(courses) {return graded(courses).reduce((s,c)=>s+c.credits,0);}
function predictGpa(courses,credits,score) {return calcTotalGpa([...graded(courses),{credits,score,status:'completed'}]);}
const legacyRenderAll=renderAll;
renderAll=function(){legacyRenderAll();renderJournal();};
function field(id,label,type='text',value='') {if(['jDesc','jOutcome','jContent','jNext'].includes(id))return '<label class="form-group">'+label+'<textarea class="form-input" id="'+id+'" rows="3">'+esc(value??'')+'</textarea></label>';return '<label class="form-group">'+label+'<input class="form-input" id="'+id+'" type="'+type+'" '+(type==='number'?'step="any"':'')+' value="'+escapeAttr(value)+'"></label>';}
function escapeAttr(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function select(id,label,options,value='') {return '<label class="form-group">'+label+'<select class="form-input" id="'+id+'">'+Object.entries(options).map(([k,v])=>'<option value="'+escapeAttr(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';}
function val(id){return document.getElementById(id).value.trim();}
function openEditor(title,html,submit) {
  const d=document.getElementById('journalDialog');
  document.getElementById('editorTitle').textContent=title;
  document.getElementById('editorFields').innerHTML=html;
  document.getElementById('editorError').textContent='';document.getElementById('editorSave').textContent='保存';document.getElementById('editorSave').disabled=false;
  document.getElementById('editorForm').onsubmit=async e=>{e.preventDefault();const button=document.getElementById('editorSave');button.disabled=true;try{await submit();await loadData();renderAll();d.close();showToast('已保存')}catch(error){document.getElementById('editorError').textContent=error.message}finally{button.disabled=false}};
  d.showModal();
}
function setupJournal() {
  const shell=document.createElement('section'); shell.className='card'; shell.id='journalTools';
  shell.innerHTML='<h2 class="card-title">我的成长档案</h2><p>按学期整理课程、项目与阶段成果，随时备份。</p><div class="journal-toolbar"><button class="btn" id="settingsButton">个人信息与学业设置</button><button class="btn" id="newCourseButton">录入课程</button><button class="btn" id="newRecordButton">录入经历 / 项目</button><button class="btn" id="newMilestoneButton">记录阶段成果</button><button class="btn" id="backupButton">下载备份</button><button class="btn" id="restoreButton">恢复备份</button><button class="btn" id="demoButton">加载示例</button></div><div class="form-row">'+field('semesterFilter','学期筛选')+select('kindFilter','类别筛选',{'':'全部',course:'课程',...labels})+'</div><h3>记录总览</h3><div id="journalItems"></div><h3>阶段成果时间线</h3><div id="milestoneItems"></div><input hidden type="file" id="backupFile" accept=".json,application/json">';
  document.getElementById('app').appendChild(shell);
  const dialog=document.createElement('dialog');dialog.id='journalDialog';dialog.innerHTML='<form id="editorForm"><h2 id="editorTitle"></h2><div id="editorFields"></div><p id="editorError" role="alert"></p><div class="journal-toolbar"><button class="btn btn-primary" id="editorSave" type="submit">保存</button><button class="btn" type="button" id="editorCancel">取消</button></div></form>';document.body.appendChild(dialog);
  document.getElementById('editorCancel').onclick=()=>dialog.close();
  document.getElementById('newCourseButton').onclick=()=>editJournalCourse();
  document.getElementById('newRecordButton').onclick=()=>editJournalRecord();
  document.getElementById('newMilestoneButton').onclick=()=>editMilestone();
  document.getElementById('settingsButton').onclick=editSettings;
  document.getElementById('semesterFilter').oninput=renderJournal;
  document.getElementById('kindFilter').onchange=renderJournal;
  document.getElementById('backupButton').onclick=async()=>{try{download(JSON.stringify(await api('/api/backup'),null,2),'学业成长备份.json','application/json')}catch(e){showToast(e.message)}};
  document.getElementById('restoreButton').onclick=()=>document.getElementById('backupFile').click();
  document.getElementById('backupFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!confirm('恢复将替换全部课程、经历、成果和设置。请先下载当前备份。继续恢复？'))return;await api('/api/backup/restore',jsonOptions('POST',{...data,mode:'replace'}));await loadData();renderAll();showToast('备份已恢复')}catch(error){showToast(error.message)}finally{e.target.value=''}};
  document.getElementById('demoButton').onclick=async()=>{try{await api('/api/demo',{method:'POST'});await loadData();renderAll();showToast('示例已加载')}catch(e){showToast(e.message)}};
  document.getElementById('csvFileInput').onchange=previewCSV;
}
function download(content,name,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function allRecords(){return Object.values(appData.records).flat();}
function renderJournal(){
  const container=document.getElementById('journalItems');if(!container)return;
  const semester=val('semesterFilter'),kind=val('kindFilter');
  const rows=[...appData.courses.map(c=>({...c,kind:'course'})),...allRecords().map(r=>({...r,kind:r.type}))].filter(r=>(!semester||(r.semester||'').includes(semester))&&(!kind||r.kind===kind));
  container.innerHTML=rows.length?rows.map(r=>'<article class="record-item"><div><h4>'+esc(r.name)+'</h4><p>'+esc(r.kind==='course'?'课程':labels[r.kind]||r.kind)+' · '+esc(r.semester||'未标注学期')+' · '+esc(states[r.status]||r.status)+'</p><p>'+esc(r.kind==='course'?(r.credits+' 学分 / '+(r.score==null?'未出分':r.score+' 分')):r.outcome||r.description||'')+'</p>'+(r.evidence_url?'<a target="_blank" rel="noopener" href="'+escapeAttr(r.evidence_url)+'">查看成果</a>':'')+'</div><div class="journal-toolbar"><button class="btn" data-edit="'+escapeAttr(r.id)+'" data-kind="'+r.kind+'">编辑</button><button class="btn" data-delete="'+escapeAttr(r.id)+'" data-kind="'+r.kind+'">删除</button></div></article>').join(''):'<p>暂无匹配记录。</p>';
  container.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>b.dataset.kind==='course'?editJournalCourse(b.dataset.edit):editJournalRecord(b.dataset.edit));
  container.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>b.dataset.kind==='course'?deleteCourse(b.dataset.delete):deleteRecord(b.dataset.kind,b.dataset.delete));
  const targets=new Map([...appData.courses.map(c=>['course:'+c.id,c]),...allRecords().map(r=>['record:'+r.id,r])]);
  const visible=milestones.filter(m=>{const target=targets.get(m.target_type+':'+m.target_id);return target&&(!semester||(target.semester||'').includes(semester))&&(!kind||(m.target_type==='course'?'course':target.type)===kind)});
  const timeline=document.getElementById('milestoneItems');timeline.innerHTML=visible.length?visible.map(m=>'<article class="timeline-item"><strong>'+esc(m.date)+' · '+esc(targets.get(m.target_type+':'+m.target_id).name)+'</strong><p>'+esc(m.content)+'</p><p>下一步：'+esc(m.next_step||'待补充')+'</p>'+(m.evidence_url?'<a target="_blank" rel="noopener" href="'+escapeAttr(m.evidence_url)+'">成果链接</a>':'')+' <button class="btn" data-medit="'+escapeAttr(m.id)+'">编辑</button> <button class="btn" data-mdelete="'+escapeAttr(m.id)+'">删除</button></article>').join(''):'<p>记录一次进展，留下成果与下一步。</p>';
  timeline.querySelectorAll('[data-medit]').forEach(b=>b.onclick=()=>editMilestone(b.dataset.medit));
  timeline.querySelectorAll('[data-mdelete]').forEach(b=>b.onclick=async()=>{if(!confirm('删除此阶段成果？'))return;try{await api('/api/milestones/'+b.dataset.mdelete,{method:'DELETE'});await loadData();renderAll()}catch(e){showToast(e.message)}});
}
function editJournalCourse(id){const c=appData.courses.find(c=>c.id===id)||{status:'ongoing'};
  openEditor(id?'编辑课程':'录入课程',field('jName','课程名称','text',c.name)+field('jCredits','学分（0–30）','number',c.credits)+field('jScore','成绩（未出分可留空）','number',c.score)+field('jSemester','学期，例如 2026秋','text',c.semester)+select('jStatus','修读状态',states,c.status),async()=>{await api('/api/courses'+(id?'/'+id:''),jsonOptions(id?'PUT':'POST',{name:val('jName'),credits:val('jCredits'),score:val('jScore')||null,semester:val('jSemester'),status:val('jStatus')}))});
}
function editJournalRecord(id,type='project'){const r=allRecords().find(r=>r.id===id)||{type,status:'ongoing'};
  openEditor(id?'编辑经历':'录入经历 / 项目',select('jType','类别',labels,r.type)+field('jName','名称','text',r.name)+field('jSemester','学期','text',r.semester)+select('jStatus','状态',states,r.status)+field('jStart','开始日期','date',r.start_date)+field('jEnd','结束日期','date',r.end_date)+field('jTime','原始时间备注','text',r.time)+field('jRole','角色','text',r.role)+field('jDesc','描述','text',r.description)+field('jOutcome','成果摘要','text',r.outcome)+field('jUrl','成果链接','url',r.evidence_url),async()=>{await api('/api/records'+(id?'/'+id:''),jsonOptions(id?'PUT':'POST',{type:val('jType'),name:val('jName'),semester:val('jSemester'),status:val('jStatus'),start_date:val('jStart'),end_date:val('jEnd'),time:val('jTime'),role:val('jRole'),description:val('jDesc'),outcome:val('jOutcome'),evidence_url:val('jUrl')}))});
}
function editMilestone(id){const m=milestones.find(m=>m.id===id)||{};const targets=Object.fromEntries([...appData.courses.map(c=>['course:'+c.id,'课程：'+c.name]),...allRecords().map(r=>['record:'+r.id,labels[r.type]+'：'+r.name])]);if(!Object.keys(targets).length){showToast('请先录入课程或经历');return}
  openEditor(id?'编辑阶段成果':'记录阶段成果',select('jTarget','关联记录',targets,m.target_type+':'+m.target_id)+field('jDate','日期','date',m.date||new Date().toLocaleDateString('sv-SE'))+field('jContent','本阶段完成内容','text',m.content)+field('jUrl','成果链接','url',m.evidence_url)+field('jNext','下一步','text',m.next_step),async()=>{const [target_type,target_id]=val('jTarget').split(':');await api('/api/milestones'+(id?'/'+id:''),jsonOptions(id?'PUT':'POST',{target_type,target_id,date:val('jDate'),content:val('jContent'),evidence_url:val('jUrl'),next_step:val('jNext')}))});
}
function editSettings(){openEditor('个人信息与学业设置',field('jPerson','姓名','text',journalSettings.name)+field('jMajor','专业','text',journalSettings.major)+field('jTotal','毕业学分','number',TOTAL_CREDITS)+select('jRule','绩点规则（请核对学校规定）',journalSettings.rules,journalSettings.gpa_rule),async()=>{await api('/api/settings',jsonOptions('PUT',{name:val('jPerson'),major:val('jMajor'),total_credits:val('jTotal'),gpa_rule:val('jRule')}))});}
async function addCourse(){const name=val('courseName'),credits=val('courseCredits'),score=val('courseScore'),id=val('editingCourseId');const b=document.getElementById('addCourseBtn');b.disabled=true;try{await api('/api/courses'+(id?'/'+id:''),jsonOptions(id?'PUT':'POST',{name,credits,score}));await loadData();renderAll();['courseName','courseCredits','courseScore','editingCourseId'].forEach(id=>document.getElementById(id).value='');b.textContent='添加课程';showToast('课程已保存')}catch(e){showToast(e.message)}finally{b.disabled=false}}
editCourse=editJournalCourse;
async function addRecord(type){const p={competition:'comp',internship:'intern',research:'research'}[type];try{await api('/api/records',jsonOptions('POST',{type,name:val(p+'Name'),time:val(p+'Time'),role:val(p+'Role'),description:val(p+'Desc')}));await loadData();renderAll();['Name','Time','Role','Desc'].forEach(s=>document.getElementById(p+s).value='');showToast('记录已保存')}catch(e){showToast(e.message)}}
async function deleteCourse(id){if(!confirm('删除此课程及关联阶段成果？'))return;try{await api('/api/courses/'+id,{method:'DELETE'});await loadData();renderAll();showToast('已删除')}catch(e){showToast(e.message)}}
async function deleteRecord(type,id){if(!confirm('删除此经历及关联阶段成果？'))return;try{await api('/api/records/'+id,{method:'DELETE'});await loadData();renderAll();showToast('已删除')}catch(e){showToast(e.message)}}
function importCSV(){document.getElementById('csvFileInput').click();}
async function previewCSV(e){const file=e.target.files[0];if(!file)return;let policy='skip';async function preview(){const data=new FormData();data.append('file',file);data.append('preview','true');data.append('duplicates',policy);return api('/api/courses/import',{method:'POST',body:data})}
  try{const result=await preview();openEditor('CSV 导入预览','<p>格式：课程名称、学分、成绩；可选：学期、修读状态。支持 UTF-8 / GBK。</p>'+select('jDuplicates','重复课程处理',{skip:'跳过同名同学期课程',error:'重复视为错误'},policy)+'<div id="importPreview"></div>',async()=>{policy=val('jDuplicates');const result=await preview();if(result.errors.length)throw new Error('请修正错误行后重新选择文件');const data=new FormData();data.append('file',file);data.append('preview','false');data.append('duplicates',policy);await api('/api/courses/import',{method:'POST',body:data})});function show(r){document.getElementById('importPreview').innerHTML='<p>可导入 '+r.rows.length+' 门，跳过 '+r.skipped+' 门。</p>'+r.errors.map(x=>'<p>第 '+x.line+' 行：'+esc(x.error)+'</p>').join('')+r.rows.slice(0,50).map(c=>'<p>'+esc(c.name)+' · '+c.credits+' 学分 · '+esc(c.semester)+'</p>').join('');document.getElementById('editorSave').disabled=!!r.errors.length||!r.rows.length}show(result);document.getElementById('jDuplicates').onchange=async()=>{policy=val('jDuplicates');try{show(await preview())}catch(error){document.getElementById('editorError').textContent=error.message;document.getElementById('editorSave').disabled=true}}}catch(error){showToast(error.message)}finally{e.target.value=''}
}
