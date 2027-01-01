(() => {
 const config=window.RAD_FORM_CONFIG||{};
 const email='info@riveravenuedigital.com';
 document.querySelectorAll('form[data-rad-form]').forEach(form=>{
  const key=form.dataset.radForm,panel=form.closest('.portable-form-panel'),explanation=panel?.querySelector('[data-form-explanation]'),button=form.querySelector('[data-form-button]'),status=form.querySelector('.portable-status'),success=panel?.querySelector('.portable-success');
  const netlify=config.mode==='netlify';let endpoint='';
  try{const u=new URL(config[key]||'');if(u.protocol==='https:'&&!u.username&&!u.password)endpoint=u.href}catch{}
  if(netlify&&explanation)explanation.textContent='Complete the fields below to submit your request securely. Our higher education team will follow up.';
  if(netlify&&button)button.textContent=key==='playbook'?'Request access':key==='rfp'?'Submit RFP inquiry':'Request a consultation';
  if(!netlify&&endpoint){form.action=endpoint;if(explanation)explanation.textContent='Complete the fields below to submit your request through RAD’s configured form service.';if(button)button.textContent='Send request';}
  if(!netlify&&!endpoint){if(explanation)explanation.textContent='Complete the fields below to prepare an email to RAD. Review and send the message from your email app.';if(button)button.textContent='Send using email';}
  form.addEventListener('submit',async event=>{
   if(!netlify&&endpoint)return;
   event.preventDefault();if(!form.reportValidity()||button.disabled)return;
   const id=form.elements.submission_id;if(!id.value)id.value=crypto.randomUUID();
   const data=new FormData(form);
   if(data.get('company_website'))return;
   if(!netlify){
    const body=['Name: '+data.get('name'),'Email: '+data.get('email'),'Institution: '+data.get('institution'),'Role: '+data.get('role'),'Phone: '+(data.get('phone')||''),'Priority: '+(data.get('service')||''),'','Message:',String(data.get('message')||'')].join('\n');
    status.hidden=false;status.textContent='Your email app should open. Review and send the prepared message. Nothing has been submitted yet.';
    window.location.href='mailto:'+email+'?subject='+encodeURIComponent(form.dataset.subject||'RAD inquiry')+'&body='+encodeURIComponent(body);return;
   }
   const text=button.textContent;button.disabled=true;button.textContent='Submitting…';status.hidden=true;
   try{
    const resp=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data)});
    if(!resp.ok)throw new Error('Submission could not be recorded. Try again or contact '+email+'.');
    if(typeof window.radTrackLead==='function')window.radTrackLead(data.get('form_type'));
    form.hidden=true;if(success){success.hidden=false;success.focus()}
   }catch(err){status.hidden=false;status.textContent=err.message||'Unable to submit. Please try again.';button.disabled=false;button.textContent=text}
  });
  if(button)button.disabled=false;
 });
})();
