const TYPES={consultation:"Consultation request",rfp:"RFP inquiry",playbook:"Playbook access request"};
const CRM=process.env.CRM_ORIGIN;
export default {
 async formSubmitted(event){
  const d=event.data||{};
  if(!Object.hasOwn(TYPES,d.form_type)||(d['form-name']&&d['form-name']!=='rad-'+d.form_type)||d.consent!=='yes'||d.company_website||!d.name||!d.email||!d.institution)return;
  if(!CRM||!process.env.RAD_SYNC_KEY||!process.env.CRM_SITE_ACCESS)throw Error('CRM integration is not configured');
  const val=(k,n)=>String(d[k]||'').trim().slice(0,n);
  // Use the form's persistent request identifier to prevent repeat CRM records.
  const id=val('submission_id',100)||'netlify-'+(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(d))).then(buf=>Array.from(new Uint8Array(buf)).map(x=>x.toString(16).padStart(2,'0')).join('')));
  const row={id,created_at:new Date().toISOString(),name:val('name',180),email:val('email',254),phone:val('phone',60),business:val('institution',180),service:TYPES[d.form_type],details:[val('role',140),val('service',180),val('message',3000),val('rfp_url',500),'Source: '+val('source_page',120),'Contact consent: granted'].filter(Boolean).join(' · '),timeline:val('timeline',120),status:'new',notification_status:'Netlify Forms'};
  const res=await fetch(CRM+'/api/rad/import',{method:'POST',headers:{Authorization:'Bearer '+process.env.RAD_SYNC_KEY,'OAI-Sites-Authorization':'Bearer '+process.env.CRM_SITE_ACCESS,'Content-Type':'application/json'},body:JSON.stringify({rows:[row]}),redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error('CRM import failed: '+res.status);
  const result=await res.json();if(!result.ok)throw Error('CRM import not accepted');
 }
};
