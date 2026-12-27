(() => {
  const byId = id => document.getElementById(id);
  const download = (name, rows) => {
    const cell = x => '"' + String(x).replaceAll('"','""') + '"';
    const blob = new Blob([rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href=url; a.download=name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  document.querySelectorAll('[data-print]').forEach(button=>button.addEventListener('click',()=>window.print()));
  // Resource directory with category filtering and text search.
  const search=byId('intel-search');
  if(search){
    const cards=[...document.querySelectorAll('.intel-library-card')],filters=[...document.querySelectorAll('[data-filter]')];
    let selected='all';
    function apply(){
      const term=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let n=0;
      cards.forEach(card=>{const ok=(selected==='all'||card.dataset.kind===selected)&&term.every(t=>card.textContent.toLowerCase().includes(t));card.hidden=!ok;if(ok)n++;});
      byId('intel-count').textContent=n+' resource'+(n===1?'':'s');byId('intel-empty').hidden=n!==0;
    }
    filters.forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));apply();}));
    search.addEventListener('input',apply);
  }
  // Funnel model: calculate backwards and ceil each stage. Inputs remain local.
  const form=byId('funnel-form');
  if(form){
    const inputIds=['start-target','inquiry-rate','admit-rate','yield-rate','cpl'];
    const num=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
    const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
    let current=null;
    const render=()=>{
      if(!form.checkValidity()){byId('funnel-error').hidden=false;byId('funnel-error').textContent='Enter valid values: target at least 1, rates from 0.1% to 100%, and nonnegative cost.';byId('funnel-export').disabled=true;return;}
      byId('funnel-error').hidden=true;byId('funnel-export').disabled=false;
      const [starts,ir,ar,yr,cpl]=inputIds.map(id=>Number(byId(id).value));
      const admits=Math.ceil(starts/(yr/100)), apps=Math.ceil(admits/(ar/100)), inquiries=Math.ceil(apps/(ir/100)),budget=inquiries*cpl;
      const better=Math.min(100,ir+5),betterI=Math.ceil(apps/(better/100)),saving=(inquiries-betterI)*cpl;
      current={starts,ir,ar,yr,cpl,admits,apps,inquiries,budget,cpe:budget/starts,better,betterI,saving};
      Object.entries({'out-inquiries':num.format(inquiries),'out-budget':usd.format(budget),'out-cpe':usd.format(budget/starts),'out-vis-inquiries':num.format(inquiries),'out-apps':num.format(apps),'out-admits':num.format(admits),'out-starts':num.format(starts)}).forEach(([id,val])=>byId(id).textContent=val);
      Object.entries({'bar-inquiries':inquiries,'bar-apps':apps,'bar-admits':admits,'bar-starts':starts}).forEach(([id,val])=>{byId(id).style.width=(val/inquiries*100)+'%';});
      byId('funnel-opportunity').textContent=better===ir?'The inquiry-to-application assumption is already 100%. Explore admission or yield rates to model other opportunities.':'Increasing inquiry-to-application conversion from '+ir.toFixed(1)+'% to '+better.toFixed(1)+'% would reduce required inquiries by '+num.format(inquiries-betterI)+' and modeled media spend by '+usd.format(saving)+', if all other assumptions stay constant.';
    };
    form.addEventListener('submit',e=>{e.preventDefault();render();});
    form.addEventListener('input',render);
    form.addEventListener('reset',()=>setTimeout(render,0));
    byId('funnel-export').addEventListener('click',()=>{if(!current)return;const c=current;download('RAD-enrollment-funnel-scenario.csv',[['Assumption / result','Value'],['Target enrolled students',c.starts],['Inquiry to application (%)',c.ir],['Application to admission (%)',c.ar],['Admission to enrollment (%)',c.yr],['Cost per inquiry ($)',c.cpl],['Required inquiries',c.inquiries],['Required applications',c.apps],['Required admits',c.admits],['Modeled media spend ($)',c.budget.toFixed(2)],['Media cost per enrolled student ($)',c.cpe.toFixed(2)],['Illustrative scenario; excludes non-media costs and is not a prediction','']]);});
    render();
  }
  // Assessments: equal weighting, transparent rubric, local results and CSV.
  const assess=byId('assessment-form');
  if(assess){
    const questions=[...assess.querySelectorAll('.assessment-question')],labels=['Not in place / unknown','Partially in place','Established & documented'];let latest=null;
    function selected(){return questions.map(q=>{const checked=q.querySelector('input:checked');return checked?Number(checked.value):null;});}
    function update(){
      const n=selected().filter(x=>x!==null).length;byId('assessment-progress').value=n;byId('assessment-progress-label').textContent=n+' of '+questions.length+' answered';
      if(latest){latest=null;byId('assessment-output').hidden=true;byId('assessment-placeholder').hidden=false;byId('assessment-export').disabled=true;}
    }
    assess.addEventListener('change',update);
    assess.addEventListener('reset',()=>setTimeout(update,0));
    assess.addEventListener('submit',e=>{
      e.preventDefault();if(!assess.reportValidity())return;
      const values=selected();if(values.some(x=>x===null))return;
      const score=Math.round(values.reduce((s,x)=>s+x,0)/(questions.length*2)*100);
      const band=score>=80?'Established readiness':score>=50?'Developing readiness':'Foundational readiness';
      const gaps=questions.map((q,i)=>({topic:q.dataset.topic,tip:q.dataset.tip,value:values[i]})).filter(r=>r.value<2).sort((a,b)=>a.value-b.value);
      latest={score,band,values,gaps};
      byId('assessment-score').textContent=score;byId('assessment-band').textContent=band;byId('assessment-meter').style.width=score+'%';
      byId('assessment-explanation').textContent=score>=80?'Most practices are reported as established. Validate the evidence, maintain your measurement cadence, and strengthen the remaining gaps.':score>=50?'A number of practices are already in place. Address the weakest categories first and document ownership and measurement.':'Prioritize foundational practices before expanding complexity. Start with the areas identified below and establish an evidence baseline.';
      const list=byId('assessment-actions-list');list.replaceChildren();
      gaps.forEach(g=>{const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=g.topic+' — ';li.append(strong, document.createTextNode(g.tip));list.append(li);});
      if(!gaps.length){const li=document.createElement('li');li.textContent='Maintain the documented practices and repeat the assessment as conditions change.';list.append(li);}
      byId('assessment-placeholder').hidden=true;byId('assessment-output').hidden=false;byId('assessment-export').disabled=false;
      byId('assessment-results').focus({preventScroll:true});byId('assessment-results').scrollIntoView({behavior:'smooth',block:'start'});
    });
    byId('assessment-export').addEventListener('click',()=>{if(!latest)return;download('RAD-readiness-assessment.csv',[['Readiness score',latest.score+'/100'],['Descriptive band',latest.band],['Self-reported; not an external audit or benchmark',''],['Assessment category','Response','Suggested action'],...questions.map((q,i)=>[q.dataset.topic,labels[latest.values[i]],latest.values[i]<2?q.dataset.tip:'Maintain and verify evidence'])]);});
    update();
  }
})();
