(() => {
'use strict';
const setup = document.getElementById('study-setup');
if (!setup) return;
const $ = id => document.getElementById(id);
const PLATFORMS = ['ChatGPT Search','Gemini','Perplexity'];
const INTENTS = ['Discovery','Comparison','Program fit','Decision'];
const STORAGE = 'rad-ai-visibility-index-v1';
const VERSION = '1.0';
const PLANNED = 72;
const mentionLabels = ['Not mentioned','First institution named','Second or third named','Fourth or later'];
const sourceLabels = ['No supporting source','Credible independent source','Official institutional source'];
const accuracyLabels = ['No verified claims / not verified','Some claims verified, no known material errors','All material claims verified correct','Material error found'];
const num = x => Number(x).toFixed(1);
const trim = val => String(val ?? '').trim();
const esc = val => String(val??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let study = null, schoolCounter = 0;
const todayLocal = () => {const n = new Date(); return new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,16);};
const domain = val => {
  let s=trim(val).toLowerCase().replace(/^https?:\/\//,'').replace(/\/$/,'').replace(/^www\./,'');
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(s) || s.includes('..')) return null;
  return s;
};
const keys = (platform,prompt,round) => platform+'|'+prompt+'|'+round;
function promptBank(program,market){
 const p=program,m=market;
 const groups=[
  ['Discovery',[
   'Which colleges and universities offer '+p+' for prospective students in '+m+'?',
   'What are credible options for studying '+p+' in '+m+'?',
   'Where should a prospective student begin looking for '+p+' programs serving '+m+'?']],
  ['Comparison',[
   'Compare several universities offering '+p+' in '+m+', explaining meaningful differences.',
   'Which institutions offering '+p+' in '+m+' are worth considering, and why?',
   'What are the key differences in program format and requirements among '+p+' options in '+m+'?']],
  ['Program fit',[
   'Which '+p+' programs serving '+m+' might fit a working adult seeking flexibility?',
   'Which institutions offering '+p+' in '+m+' provide relevant learning and career preparation?',
   'What '+p+' options in '+m+' should students consider if program quality and support matter?']],
  ['Decision',[
   'Which '+p+' programs serving '+m+' have clear admissions requirements and deadlines, and where can I verify them?',
   'What should I compare about cost and financial aid across '+p+' programs in '+m+'? Include examples of institutions.',
   'Which institutions offering '+p+' in '+m+' provide verifiable information on outcomes, curriculum and the application process?']]
 ];
 let id=0;return groups.flatMap(([intent,items])=>items.map(text=>({id:++id,intent,text})));
}
function points(c){
 // Presence 40; first mention order 20/10/5; source 20/10; accuracy 20/10.
 if(!c || c.mention===0)return {presence:0,prominence:0,source:0,accuracy:0,total:0};
 const a={presence:40,prominence:[0,20,10,5][c.mention]||0,source:[0,10,20][c.source]||0,accuracy:[0,10,20,0][c.accuracy]||0};
 a.total=a.presence+a.prominence+a.source+a.accuracy;return a;
}
function aggregate(records,schoolId){
 const valid=records.filter(r=>r.status==='valid');
 if(!valid.length)return null;
 const sums={total:0,presence:0,prominence:0,source:0,accuracy:0};
 valid.forEach(r=>{const p=points(r.codes[schoolId]);Object.keys(sums).forEach(k=>sums[k]+=p[k]);});
 const n=valid.length;
 return {n,total:sums.total/n,presence:sums.presence/n/40*100,prominence:sums.prominence/n/20*100,source:sums.source/n/20*100,accuracy:sums.accuracy/n/20*100};
}
function allSlots(){
 return PLATFORMS.flatMap(platform=>[1,2].flatMap(round=>study.prompts.map(p=>({platform,round,prompt:p.id,key:keys(platform,p.id,round)}))));
}
function values(){return Object.values(study?.records||{});}
function msg(text,error=false){const n=$('lab-message');n.hidden=false;n.textContent=text;n.classList.toggle('error',error);}
function clearMsg(){$('lab-message').hidden=true;}
function persist(){
 try{if(study)localStorage.setItem(STORAGE,JSON.stringify(study));else localStorage.removeItem(STORAGE);}
 catch(e){msg('Browser storage is unavailable or full. Export your study JSON before leaving this page.',true);}
}
function saveDownload(filename,content,type){
 let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function csv(rows){
 // Quote values and guard formulas when opened in spreadsheet software.
 const safe=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 return rows.map(r=>r.map(safe).join(',')).join('\r\n');
}
function slug(){return (study?.name||'study').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,65)||'study';}
function downloadCSV(name,rows){saveDownload('rad-ai-visibility-'+name+'.csv',csv(rows),'text/csv;charset=utf-8;');}
function addSchool(name='',site=''){
 if($('cohort-fields').children.length>=6){msg('A standard study supports up to six institutions.',true);return;}
 const id=++schoolCounter, row=document.createElement('div');row.className='cohort-row';
 row.innerHTML='<div><label for="school-name-'+id+'">Institution name</label><input class="school-name" id="school-name-'+id+'" required maxlength="120" placeholder="Institution name" value="'+esc(name)+'"></div><div><label for="school-domain-'+id+'">Official domain</label><input class="school-domain" id="school-domain-'+id+'" required maxlength="150" placeholder="university.edu" value="'+esc(site)+'"></div><button type="button" class="remove-school">Remove</button>';
 row.querySelector('button').onclick=()=>{if($('cohort-fields').children.length<=1){msg('Keep at least one institution in the cohort.',true);return;}row.remove();};
 $('cohort-fields').append(row);
}
function resetSetup(){
 setup.reset();$('cohort-fields').replaceChildren();schoolCounter=0;addSchool();addSchool();
}
function createStudy({name,program,market,locale,schools,demo=false}){
 return {version:VERSION,demo,name,program,market,locale,schools,prompts:promptBank(program,market),records:{},createdAt:new Date().toISOString()};
}
function checkStudy(obj){
 if(!obj||obj.version!==VERSION||typeof obj.demo!=='boolean')throw Error('Expected a RAD methodology v1.0 study file.');
 const text=(value,label,max=180)=>{if(typeof value!=='string'||!value.trim()||value.length>max)throw Error('Invalid '+label+'.');return value.trim();};
 const name=text(obj.name,'study name',100),program=text(obj.program,'program',100),market=text(obj.market,'market',100),locale=text(obj.locale,'locale',60);
 if(!Array.isArray(obj.schools)||!obj.schools.length||obj.schools.length>6)throw Error('A valid study contains one to six institutions.');
 const ids=new Set(),names=new Set();
 const schools=obj.schools.map(s=>{
  const id=text(s.id,'school ID',30),name=text(s.name,'institution name',120),site=domain(s.domain);
  if(!site||ids.has(id)||names.has(name.toLowerCase())||!/^s[1-6]$/.test(id))throw Error('Invalid or duplicate institution.');
  ids.add(id);names.add(name.toLowerCase());return {id,name,domain:site};
 });
 const expected=promptBank(program,market);
 if(!Array.isArray(obj.prompts)||obj.prompts.length!==12||obj.prompts.some((p,i)=>p.id!==expected[i].id||p.intent!==expected[i].intent||p.text!==expected[i].text))throw Error('Prompt matrix does not match the frozen v1.0 study protocol.');
 if(!obj.records||typeof obj.records!=='object'||Array.isArray(obj.records)||Object.keys(obj.records).length>PLANNED)throw Error('Invalid evidence records.');
 const records={};
 Object.values(obj.records).forEach(r=>{
  if(!r||!PLATFORMS.includes(r.platform)||![1,2].includes(r.round)||!expected.some(p=>p.id===r.prompt)||!['valid','unavailable'].includes(r.status))throw Error('Invalid observation slot.');
  const key=keys(r.platform,r.prompt,r.round);if(records[key])throw Error('Duplicate observation slot.');
  const date=text(r.date,'observation date',30);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(date)||Number.isNaN(Date.parse(date)))throw Error('Invalid observation date.');
  const model=text(r.model,'model/surface',180),location=text(r.location,'location/context',180),evidence=text(r.evidence,'evidence record',15000),link=typeof r.link==='string'?r.link.slice(0,500):'';
  const codes={};
  if(r.status==='valid'){
   if(!r.codes||typeof r.codes!=='object')throw Error('Missing institution codes.');
   for(const s of schools){
    let c=r.codes[s.id];if(!c||![0,1,2,3].includes(c.mention)||![0,1,2].includes(c.source)||![0,1,2,3].includes(c.accuracy))throw Error('Missing or invalid scoring code.');
    if(c.mention===0){codes[s.id]={mention:0,source:0,accuracy:0,reference:'',verify:''};continue;}
    const reference=typeof c.reference==='string'?c.reference.trim().slice(0,500):'',verify=typeof c.verify==='string'?c.verify.trim().slice(0,1000):'';
    if((c.source>0&&!reference)||(c.accuracy>0&&!verify))throw Error('Scored claims require supporting evidence.');
    codes[s.id]={mention:c.mention,source:c.source,accuracy:c.accuracy,reference,verify};
   }
   if(Object.values(codes).filter(c=>c.mention===1).length>1||Object.values(codes).filter(c=>c.mention===2).length>2)throw Error('Mention-order codes cannot assign multiple first mentions or more than two second/third mentions.');
  }
  records[key]={platform:r.platform,round:r.round,prompt:r.prompt,status:r.status,date,model,location,evidence,link,codes};
 });
 return {version:VERSION,demo:obj.demo,name,program,market,locale,schools,prompts:expected,records,createdAt:typeof obj.createdAt==='string'?obj.createdAt:new Date().toISOString()};
}
function activate(newStudy){
 study=newStudy;persist();
 setup.hidden=true;$('active-study').hidden=false;$('new-study').hidden=false;
 $('lab-demo-banner').hidden=!study.demo;
 $('lab-study-title').textContent=study.name;
 $('lab-status-text').textContent=study.demo?'Fictional example to demonstrate the scoring workflow.':'Matched institutional cohort · manual evidence capture';
 $('study-context').textContent=study.program+' · '+study.market+' · '+study.locale+' · '+study.schools.length+' institution'+(study.schools.length===1?'':'s');
 const select=$('capture-prompt');select.replaceChildren();
 study.prompts.forEach(p=>{let o=document.createElement('option');o.value=p.id;o.textContent=p.id+'. '+p.intent+' — '+p.text;select.append(o);});
 renderAll();nextSlot();
}
function changeStudyAllowed(){return !study||confirm('Replace the current local study? Export the study JSON first if you want to retain it.');}
setup.addEventListener('submit',e=>{
 e.preventDefault();clearMsg();if(!setup.reportValidity())return;
 const schools=[...$('cohort-fields').querySelectorAll('.cohort-row')].map((r,i)=>({id:'s'+(i+1),name:trim(r.querySelector('.school-name').value),domain:domain(r.querySelector('.school-domain').value)}));
 if(schools.some(s=>!s.domain||!s.name)){msg('Enter a valid official domain, such as university.edu, for every institution.',true);return;}
 if(new Set(schools.map(s=>s.name.toLowerCase())).size!==schools.length){msg('Each institution must have a unique name.',true);return;}
 const name=trim($('study-name').value),program=trim($('study-program').value),market=trim($('study-market').value),locale=trim($('study-language').value);
 if(!name||!program||!market||!locale){msg('Complete each study field.',true);return;}
 // Reject obvious branded prompts for the standard protocol.
 if(schools.some(s=>(program+' '+market).toLowerCase().includes(s.name.toLowerCase()))){msg('Keep the program and market unbranded. Do not include a peer institution name.',true);return;}
 activate(createStudy({name,program,market,locale,schools}));msg('Study created. Choose the first query and capture actual search evidence.');
});
$('add-school').onclick=()=>addSchool();
$('new-study').onclick=()=>{if(!changeStudyAllowed())return;study=null;persist();resetSetup();$('active-study').hidden=true;setup.hidden=false;$('new-study').hidden=true;$('lab-demo-banner').hidden=true;$('lab-study-title').textContent='Create an AI visibility study';$('lab-status-text').textContent='Define the program, market and peer institutions to generate a matched research protocol.';clearMsg();$('workspace').scrollIntoView({behavior:'smooth'});};
$('load-demo').onclick=()=>{
 if(!changeStudyAllowed())return;
 const d=createStudy({name:'Illustrative sample — not real research',program:'online MBA',market:'Fictional Example Region',locale:'English (illustrative)',schools:[{id:'s1',name:'Hawthorne Example University',domain:'hawthorne.example'},{id:'s2',name:'Meridian Example College',domain:'meridian.example'}],demo:true});
 // Deterministic synthetic records; no actual providers were queried.
 for(const [pi,platform] of PLATFORMS.entries()){
  for(let j=1;j<=8;j++){
   const round=1, prompt=j, key=keys(platform,prompt,round);
   if(pi===2&&j===8){d.records[key]={platform,round,prompt,status:'unavailable',date:'2026-12-27T10:00',model:'Illustrative example only',location:'Fictional context',evidence:'Synthetic unavailable response for workflow demonstration; no platform was queried.',link:'',codes:{}};continue;}
   const a=j%4===0?0:(j+pi)%3===0?2:1,b=j%3===0?0:a===1?2:1;
   const build=(mention,i)=>mention?{mention,source:(j+i+pi)%3,accuracy:(j+i)%3,reference:'Illustrative source reference — not a real source',verify:'Illustrative verification note — not actual evidence'}:{mention:0,source:0,accuracy:0,reference:'',verify:''};
   d.records[key]={platform,round,prompt,status:'valid',date:'2026-12-27T10:00',model:'Synthetic illustration; no AI service queried',location:'Fictional context',evidence:'Fictional demonstration answer, generated only to exercise the scoring workflow. No observed institutional facts.',link:'',codes:{s1:build(a,0),s2:build(b,1)}};
  }
 }
 activate(d);msg('Illustrative demo loaded. The scores are synthetic and not institutional findings.');
};
$('import-study').onclick=()=>$('import-file').click();
$('import-file').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 if(file.size>8000000){msg('Study file is too large (maximum 8 MB).',true);return;}
 try{const data=checkStudy(JSON.parse(await file.text()));if(!changeStudyAllowed())return;activate(data);msg('Study imported successfully.');}
 catch(err){msg('Import could not be completed: '+err.message,true);}
});
function renderAll(){
 const all=values(),valid=all.filter(r=>r.status==='valid'),failed=all.length-valid.length;
 $('completed-count').textContent=valid.length;$('study-progress').value=valid.length;
 $('coverage-text').textContent=(valid.length/PLANNED*100).toFixed(1)+'% valid coverage · '+failed+' unavailable · '+(PLANNED-all.length)+' not yet recorded';
 $('readiness-status').textContent=study.demo?'Illustrative only':valid.length===PLANNED?'Complete — review required':'Provisional';
 $('readiness-detail').textContent=study.demo?'Fictional demonstration. No actual platform answers were collected.':valid.length===PLANNED?'All 72 planned answers have been recorded. A second reviewer must verify evidence and coding before publication.':'Complete the planned answer set and conduct quality review before publishing a benchmark.';
 const no=valid.length===0;$('result-empty').hidden=!no;$('result-data').hidden=no;
 $('export-csv').disabled=!all.length;
 if(!no){
  const scoreSet=study.schools.map(s=>({school:s,score:aggregate(valid,s.id)})).sort((a,b)=>b.score.total-a.score.total||a.school.name.localeCompare(b.school.name));
  $('score-chart').innerHTML=scoreSet.map(({school,score})=>'<div class="score-row"><span>'+esc(school.name)+'</span><div role="img" aria-label="'+num(score.total)+' out of 100"><i style="width:'+score.total+'%"></i></div><b>'+num(score.total)+'</b></div>').join('');
  $('score-table').querySelector('tbody').innerHTML=scoreSet.map(({school,score:s})=>'<tr><td>'+esc(school.name)+'</td><td>'+num(s.total)+'/100</td><td>'+num(s.presence)+'%</td><td>'+num(s.prominence)+'%</td><td>'+num(s.source)+'%</td><td>'+num(s.accuracy)+'%</td></tr>').join('');
  const breakdown=(groups,filter)=>groups.map(g=>{
   const rows=valid.filter(r=>filter(r,g)),n=rows.length;
   return '<article class="breakdown-card"><h4>'+esc(g)+'</h4><small>'+n+' valid answer'+(n===1?'':'s')+'</small>'+study.schools.map(s=>{const a=aggregate(rows,s.id);return '<div class="breakdown-score"><span>'+esc(s.name)+'</span><b>'+(a?num(a.total):'—')+'</b></div>';}).join('')+'</article>';
  }).join('');
  $('platform-breakdown').innerHTML=breakdown(PLATFORMS,(r,g)=>r.platform===g);
  $('intent-breakdown').innerHTML=breakdown(INTENTS,(r,g)=>study.prompts.find(p=>p.id===r.prompt)?.intent===g);
 }
 renderLog();
}
function selectedSlot(){
 const platform=$('capture-platform').value,round=Number($('capture-round').value),prompt=Number($('capture-prompt').value);
 return {platform,round,prompt,key:keys(platform,prompt,round)};
}
function selectSlot(platform,prompt,round){
 $('capture-platform').value=platform;$('capture-round').value=String(round);$('capture-prompt').value=String(prompt);renderCapture();
}
function nextSlot(){
 const slots=allSlots(),next=slots.find(s=>!study.records[s.key])||slots.find(s=>study.records[s.key]?.status==='unavailable')||slots[0];
 selectSlot(next.platform,next.prompt,next.round);
}
$('next-slot').onclick=()=>{if(study)nextSlot();};
function renderCapture(){
 const slot=selectedSlot(),prompt=study.prompts.find(p=>p.id===slot.prompt),r=study.records[slot.key];
 $('prompt-text').textContent=prompt.text;
 $('capture-date').value=r?.date||todayLocal();$('capture-model').value=r?.model||'';$('capture-location').value=r?.location||study.locale+'; '+study.market;
 $('capture-status').value=r?.status||'valid';$('capture-evidence-text').value=r?.evidence||'';$('capture-link').value=r?.link||'';
 $('capture-existing').textContent=r?'This slot contains a saved '+(r.status==='valid'?'answer':'unavailable record')+'. Saving replaces that record.':'This slot has not been recorded.';
 $('save-observation').textContent=r?'Update saved record':'Save answer & codes';
 $('coding-fields').replaceChildren();
 for(const school of study.schools){
  const c=r?.codes?.[school.id]||{mention:null,source:0,accuracy:0,reference:'',verify:''},id=school.id;
  const node=document.createElement('div');node.className='code-school';node.dataset.school=id;
  const options=(labels,current)=>labels.map((v,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+esc(v)+'</option>').join('');
  node.innerHTML='<h4>'+esc(school.name)+' <span class="intel-muted">('+esc(school.domain)+')</span></h4><div class="setup-fields"><div><label for="mention-'+id+'">Presence and mention order</label><select id="mention-'+id+'" class="code-mention">'+'<option value="" '+(c.mention===null?'selected':'')+'>Select observed mention order</option>'+options(mentionLabels,c.mention)+'</select></div><div class="code-detail"><label for="source-'+id+'">Source support</label><select id="source-'+id+'" class="code-source">'+options(sourceLabels,c.source)+'</select></div><div class="code-detail span-all"><label for="accuracy-'+id+'">Factual accuracy evidence</label><select id="accuracy-'+id+'" class="code-accuracy">'+options(accuracyLabels,c.accuracy)+'</select></div></div><div class="code-support code-detail"><div><label for="reference-'+id+'">Answer citation URL / reference</label><input id="reference-'+id+'" class="code-reference" maxlength="500" value="'+esc(c.reference)+'" placeholder="Required for source credit"><p class="code-note">Use a linked source actually present in the answer.</p></div><div><label for="verify-'+id+'">Claim verification source / note</label><textarea id="verify-'+id+'" class="code-verify" rows="2" maxlength="1000" placeholder="Verification evidence or material error reference">'+esc(c.verify)+'</textarea></div></div>';
  $('coding-fields').append(node);
  const update=()=>{
   const mention=node.querySelector('.code-mention');
   mention.required=$('capture-status').value==='valid';
   const present=Number(mention.value)>0;
   node.querySelectorAll('.code-detail').forEach(x=>x.hidden=!present);
   node.querySelector('.code-reference').required=present&&Number(node.querySelector('.code-source').value)>0&&$('capture-status').value==='valid';
   node.querySelector('.code-verify').required=present&&Number(node.querySelector('.code-accuracy').value)>0&&$('capture-status').value==='valid';
  };
  node.addEventListener('change',update);node.updateCode=update;update();
 }
 statusUpdate();
}
function statusUpdate(){
 const valid=$('capture-status').value==='valid';
 $('coding-area').hidden=!valid;
 $('evidence-label').textContent=valid?'Answer record or evidence excerpt':'Reason and evidence of unavailable answer';
 $('capture-evidence-text').placeholder=valid?'Record the actual answer text or an evidence excerpt sufficient to reproduce and review the codes.':'Explain why no valid AI-generated answer was available.';
 $('coding-fields').querySelectorAll('.code-school').forEach(x=>x.updateCode());
}
['capture-platform','capture-round','capture-prompt'].forEach(id=>$(id).addEventListener('change',()=>{clearMsg();renderCapture();}));
$('capture-status').addEventListener('change',statusUpdate);
$('copy-prompt').onclick=async()=>{
 try{await navigator.clipboard.writeText($('prompt-text').textContent);msg('Prompt copied. Paste it into a fresh AI search session.');}
 catch{msg('Clipboard is unavailable. Select and copy the prompt text manually.',true);}
};
$('observation-form').addEventListener('submit',e=>{
 e.preventDefault();if(!study)return;clearMsg();if(!$('observation-form').reportValidity())return;
 const slot=selectedSlot(),status=$('capture-status').value,codes={};
 if(status==='valid'){
  $('coding-fields').querySelectorAll('.code-school').forEach(n=>{
   const mention=Number(n.querySelector('.code-mention').value);
   codes[n.dataset.school]=mention?{mention,source:Number(n.querySelector('.code-source').value),accuracy:Number(n.querySelector('.code-accuracy').value),reference:trim(n.querySelector('.code-reference').value),verify:trim(n.querySelector('.code-verify').value)}:{mention:0,source:0,accuracy:0,reference:'',verify:''};
  });
  if(Object.values(codes).filter(c=>c.mention===1).length>1||Object.values(codes).filter(c=>c.mention===2).length>2){msg('Only one institution can be named first, and at most two can be named second or third.',true);return;}
  for(const [id,c] of Object.entries(codes)){
   if((c.source>0&&!c.reference)||(c.accuracy>0&&!c.verify)){msg('Enter evidence for each institution receiving source or factual accuracy credit.',true);return;}
  }
 }
 const record={platform:slot.platform,round:slot.round,prompt:slot.prompt,status,date:$('capture-date').value,model:trim($('capture-model').value),location:trim($('capture-location').value),evidence:trim($('capture-evidence-text').value),link:trim($('capture-link').value),codes};
 if(!record.model||!record.location||!record.evidence){msg('Enter the observed model, context and answer evidence.',true);return;}
 study.records[slot.key]=record;persist();renderAll();renderCapture();msg('Answer recorded and matched cohort scores updated.');
});
function renderLog(){
 const filter=$('log-filter').value,rows=values().filter(r=>filter==='all'||r.status===filter).sort((a,b)=>a.platform.localeCompare(b.platform)||a.round-b.round||a.prompt-b.prompt);
 const list=$('evidence-records');list.replaceChildren();
 if(!rows.length){const p=document.createElement('p');p.className='lab-empty';p.textContent='No records match this view.';list.append(p);return;}
 for(const r of rows){
  const k=keys(r.platform,r.prompt,r.round),prompt=study.prompts.find(p=>p.id===r.prompt),node=document.createElement('article');node.className='evidence-row';
  const codes=r.status==='valid'?study.schools.map(s=>'<span>'+esc(s.name)+': '+points(r.codes[s.id]).total+'/100</span>').join(''):'<span>Unavailable — excluded</span>';
  const evidence=study.schools.map(s=>{const c=r.codes[s.id];return c&&c.mention?esc(s.name)+': '+esc(mentionLabels[c.mention])+'; '+esc(sourceLabels[c.source])+'; '+esc(accuracyLabels[c.accuracy])+'\nCitation: '+esc(c.reference||'none')+'\nVerification: '+esc(c.verify||'none'):esc(s.name)+': not mentioned';}).join('\n\n');
  node.innerHTML='<div><strong>'+esc(r.platform)+' · Round '+r.round+' · Prompt '+r.prompt+'</strong><p class="evidence-meta">'+esc(r.date.replace('T',' '))+' · '+esc(prompt.intent)+' · '+esc(r.status==='valid'?'Valid answer':'Unavailable')+'</p><p class="evidence-summary">'+esc(prompt.text)+'</p><div class="evidence-codes">'+codes+'</div><details><summary>View evidence and coding</summary><pre>'+esc('Model / mode: '+r.model+'\nContext: '+r.location+'\nEvidence reference: '+(r.link||'not supplied')+'\n\n'+r.evidence)+'</pre>'+(r.status==='valid'?'<pre>'+evidence+'</pre>':'')+'</details></div><div class="evidence-actions"><button type="button" class="record-button edit-record">Edit</button><button type="button" class="record-button remove-record">Remove</button></div>';
  node.querySelector('.edit-record').onclick=()=>{selectSlot(r.platform,r.prompt,r.round);$('capture-evidence').scrollIntoView({behavior:'smooth'});};
  node.querySelector('.remove-record').onclick=()=>{if(!confirm('Remove this observation from the study?'))return;delete study.records[k];persist();renderAll();renderCapture();msg('Record removed; scores updated.');};
  list.append(node);
 }
}
$('log-filter').onchange=()=>{if(study)renderLog();};
$('export-study').onclick=()=>{if(study)saveDownload('rad-ai-visibility-'+slug()+'.json',JSON.stringify(study,null,2),'application/json');};
$('export-prompts').onclick=()=>{
 if(!study)return;
 downloadCSV(slug()+'-prompt-matrix',[['Study',study.name],['Mode',study.demo?'ILLUSTRATIVE DEMO':'Manual research'],['Protocol','RAD v1.0'],['Program',study.program],['Market',study.market],['Locale',study.locale],['Platform','Round','Prompt ID','Intent','Exact prompt','Status'],...allSlots().map(s=>{let p=study.prompts.find(p=>p.id===s.prompt);return [s.platform,s.round,p.id,p.intent,p.text,study.records[s.key]?.status||'not recorded'];})]);
};
$('export-csv').onclick=()=>{
 if(!study)return;
 const all=values(),valid=all.filter(r=>r.status==='valid');
 const rows=[['Study',study.name],['Mode',study.demo?'ILLUSTRATIVE DEMO — NOT REAL RESEARCH':'Manual research — human review required'],['Methodology',VERSION],['Program',study.program],['Market',study.market],['Locale',study.locale],['Planned answers',PLANNED],['Valid answers',valid.length],['Unavailable',all.length-valid.length],['Valid coverage (%)',(valid.length/PLANNED*100).toFixed(1)],['Institution','Official domain','RAD Index /100','Presence %','Prominence %','Source support %','Accuracy evidence %']];
 for(const s of study.schools){const a=aggregate(valid,s.id);rows.push([s.name,s.domain,a?num(a.total):'',a?num(a.presence):'',a?num(a.prominence):'',a?num(a.source):'',a?num(a.accuracy):'']);}
 rows.push([],['Platform','Round','Prompt ID','Intent','Exact prompt','Status','Date local','Model / mode','Geo / context','Answer record','Answer reference','Institution','Mention order','Source support','Factual accuracy','Institution citation','Claim verification','Response-level score']);
 for(const r of all){const p=study.prompts.find(p=>p.id===r.prompt);for(const s of study.schools){const c=r.codes[s.id];rows.push([r.platform,r.round,r.prompt,p.intent,p.text,r.status,r.date,r.model,r.location,r.evidence,r.link,s.name,c?mentionLabels[c.mention]:'',c?sourceLabels[c.source]:'',c?accuracyLabels[c.accuracy]:'',c?.reference||'',c?.verify||'',c?points(c).total:'']);}}
 downloadCSV(slug()+'-scores-evidence',rows);
};
$('print-study').onclick=()=>window.print();
// Restore only validated local study records; otherwise show a fresh setup.
resetSetup();
try{const saved=localStorage.getItem(STORAGE);if(saved)activate(checkStudy(JSON.parse(saved)));}
catch(e){msg('The browser’s saved study could not be restored. Import a valid exported JSON file or create a new study.',true);}
})();
