(() => {
 const search=document.getElementById('capability-query'),results=document.getElementById('capability-results');
 if(!search||!results)return;
 const pages=window.RAD_PAGE_INDEX||[];
 function update(){
  const q=search.value.trim().toLowerCase();
  results.replaceChildren();
  if(!q)return;
  const terms=q.split(/\s+/);
  const matches=pages.filter(p=>terms.every(t=>(p.title+' '+p.description+' '+p.slug).toLowerCase().includes(t))).sort((a,b)=>(b.title.toLowerCase().includes(q)?1:0)-(a.title.toLowerCase().includes(q)?1:0));
  if(!matches.length){const p=document.createElement('p');p.textContent='No matching pages. Try a different search.';results.append(p);return;}
  matches.slice(0,15).forEach(page=>{
   const a=document.createElement('a');a.href=page.url;
   const title=document.createElement('strong');title.textContent=page.title;
   const desc=document.createElement('small');desc.textContent=page.description;
   a.append(title,desc);results.append(a);
  });
 }
 search.addEventListener('input',update);
 search.addEventListener('keydown',e=>{if(e.key==='Escape'){search.value='';update();}});
})();
