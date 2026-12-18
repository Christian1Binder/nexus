'use strict';
const $=id=>document.getElementById(id);
const owner='Christian1Binder', api='https://api.github.com', base='https://github.com/'+owner+'/';
const icons={
 einmaleins:'M6 6l12 12M6 18L18 6',
 mindmap:'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 8v4M5 16v-4h14v4',
 milsymgen:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 geoplan:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0M15 10a3 3 0 11-6 0 3 3 0 116 0',
 silbentrainer:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 jstutor:'M5 4h14v12H5zM5 16l-3 4h20l-3-4',
 Organisation:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5',
 Technik:'M6 6h12v12H6zM9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4',
 Freizeit:'M8 6h8c5 0 8 15 4 13l-4-4H8l-4 4C0 21 3 6 8 6zm0 3v4m-2-2h4m5 1h.1M18 10h.1',
 code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-2 6 6 6',
 settings:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',open:'M5 19L19 5M6 5h13v13',
 spark:'M10 4q0 8 8 9-8 0-8 9-1-9-9-9 8-1 9-9zM19 2v6m-3-3h6'
};
const svg=(k,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]||icons.code}"/></svg>`;
const icon=r=>svg(Object.hasOwn(icons,r.name)?r.name:({Lernen:'silbentrainer',Ausbildung:'milsymgen'}[category(r)]||category(r)));
for(const id of ['settings','search','prev','next'])$(id).innerHTML=svg(id);
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('nexus.1.'+key))??d}catch{return d}};
const write=(key,v)=>{try{localStorage.setItem('nexus.1.'+key,JSON.stringify(v))}catch{notify('Speichern im Browser nicht möglich.')}};
let toastId;
function notify(msg){$('toast').textContent=msg;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').textContent='',3800)}
const date=ts=>new Date(ts).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const days=n=>Array.from({length:n},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-n+1);return day(d)});
const size=r=>r.size>=1024?(r.size/1024).toLocaleString('de-DE',{maximumFractionDigits:1})+' MB':r.size+' KB';
const category=r=>Object.keys(groups).find(k=>groups[k].split(' ').includes(r.name))||'Weitere';
const options=a=>a.map(x=>'<option>'+x+'</option>').join('');
const cats=['Alle Projekte','Favoriten','Entwürfe','GitHub Pages',...Object.keys(groups),'Weitere'];
$('group').innerHTML=$('filter').innerHTML=options(cats);
const quality=$('quality'),prefs=$('prefs'),orbit=makeOrbit($('sky'));
quality.value=read('quality',matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'normal');
quality.onchange=()=>{write('quality',quality.value);orbit(quality.value)};
let flags=new Map(read('flags',[])),favorites=new Set(read('favorites',[])),launches=read('launches',[]);
let repos=read('public',snapshot), selected='einmaleins',page=0,group=cats[0],range=7;
const sortRepos=()=>repos.sort((a,b)=>(front.includes(a.name)?front.indexOf(a.name):6)-(front.includes(b.name)?front.indexOf(b.name):6)||new Date(b.pushed_at)-new Date(a.pushed_at));
sortRepos();
const project=n=>repos.find(r=>r.name===n);
const url=r=>Object.hasOwn(external,r.name)?external[r.name]:r.has_pages?'https://christian1binder.github.io/'+r.name+'/'+(Object.hasOwn(paths,r.name)?paths[r.name]:''):null;
function status(r,local=true){
  if(local&&flags.has(r.name))return [flags.get(r.name),'Lokal festgelegt'];
  if(r.archived)return ['repo','Archiviert'];
  const topics=r.topics||[];
  if(topics.some(t=>['entwurf','draft','wip','prototype','prototyp','work-in-progress'].includes(t))||/\b(entwurf|draft|wip|prototyp)\b/i.test(r.description||''))return ['draft','GitHub-Kennzeichnung'];
  if(topics.some(t=>['released','stable','freigegeben'].includes(t)))return ['ready','GitHub-Kennzeichnung'];
  if(Object.hasOwn(drafts,r.name))return ['draft',drafts[r.name]];
  if(!r.size&&!url(r))return ['draft','Leeres Repository'];
  return url(r)?['pages',r.has_pages?'GitHub Pages aktiviert':'Externe Website']:['repo','Keine Pages-Adresse hinterlegt'];
}
function label(r){return {draft:'Entwurf',pages:r.has_pages?'GitHub Pages':'Extern',ready:'Freigegeben',repo:r.archived?'Archiviert':'Repository'}[status(r)[0]]}
function badge(r){return `<span class="badge ${status(r)[0]}"><i></i>${label(r)}</span>`}
function subset(){
  return repos.filter(r=>group===cats[0]||group===category(r)||(group===cats[1]&&favorites.has(r.name))||(group===cats[2]&&status(r)[0]==='draft')||(group===cats[3]&&r.has_pages));
}
const route=()=>['#statistik','#apps'].includes(location.hash)?location.hash:'#netzwerk';
let showSelection=false;
function focusDetail(){
  $('detail').scrollIntoView({block:'nearest',behavior:quality.value==='off'?'instant':'smooth'});
}
function choose(name){
  if(!project(name))return;
  selected=name;
  if(!subset().includes(project(name)))group=cats[0];
  page=Math.floor(subset().indexOf(project(name))/6);
  if(route()!=='#netzwerk'){showSelection=true;location.hash='netzwerk';}
  else render();
}
function render(){
  const view=route();
  for(const a of document.querySelectorAll('nav a'))a.classList.toggle('on',a.hash===view);
  $('network').hidden=view!=='#netzwerk';$('list').hidden=view!=='#apps';$('stats').hidden=view!=='#statistik';
  $('group').value=$('filter').value=group;
  if(view==='#apps')return cards();
  if(view==='#statistik')return stats();
  const all=subset(),count=Math.ceil(all.length/6);
  page=Math.min(page,Math.max(0,count-1));
  const six=all.slice(page*6,page*6+6);
  if(!six.includes(project(selected)))selected=six[0]?.name||'';
  const compact=innerWidth<=1180,mobile=innerWidth<=680;
  const pos=mobile?[[26,13],[74,13],[85,51],[74,87],[26,87],[15,51]]:
    compact?[[25,16],[75,16],[85,51],[75,86],[25,86],[15,51]]:
    [[23,17],[76,17],[84,50],[76,83],[23,83],[16,50]];
  const layouts=[[],[0],[5,2],[0,2,4],[0,1,3,4],[0,1,2,4,5],[0,1,2,3,4,5]];
  $('nodes').innerHTML=six.map((r,i)=>{
    const [x,y]=pos[layouts[six.length][i]];
    return `<button data-name="${r.name}" title="${r.name}" aria-pressed="${selected===r.name}" class="node ${selected===r.name?'active':''}" style="left:${x}%;top:${y}%"><span class="orb">${icon(r)}</span><span><b>${r.name}</b><small class="${status(r)[0]}">${status(r)[0]==='draft'?'Entwurf':category(r)}</small></span></button>`;
  }).join('');
  $('core').innerHTML='<strong>'+all.length+'</strong>'+(all.length===1?'Projekt':'Projekte');
  $('dots').innerHTML=Array.from({length:count},(_,i)=>`<button aria-label="Seite ${i+1}" class="${i===page?'on':''}" data-p="${i}"></button>`).join('');
  $('dots').parentElement.style.visibility=count<2?'hidden':'visible';
  const flip=i=>{page=(i+count)%count;render()};
  $('dots').onclick=e=>{if(e.target.dataset.p)flip(+e.target.dataset.p)};
  $('next').onclick=()=>flip(page+1);$('prev').onclick=()=>flip(page-1);
  if(selected)detail(project(selected));
  else{
    $('detail').innerHTML='<h2>Keine Projekte</h2><p>'+(group==='Favoriten'?'Mit dem Stern am Projektnamen speicherst du deine Favoriten.':'In dieser Ansicht gibt es noch keine Treffer.')+'</p><button class="primary" id="reset">Alle Projekte</button>';
    $('reset').onclick=()=>filter(cats[0]);
  }
  orbit(quality.value);
}
const row=(k,v)=>`<div class="row"><span>${k}</span><b>${v}</b></div>`;
const sum=a=>a.reduce((s,n)=>s+n,0);
function series(name,n){
  const axis=days(n), counts=new Map();
  for(const [app,d] of launches)if(!name||app===name)counts.set(d,(counts.get(d)||0)+1);
  return axis.map(d=>counts.get(d)||0);
}
function chart(values,axis,caption,unit,partial=false){
  const max=Math.max(1,...values),dx=378/(values.length-1);
  const pts=values.map((v,i)=>[11+i*dx,89-v/max*74]);
  const path='M'+pts.map(([x,y])=>x+','+y).join(' L');
  const short=d=>d.slice(8)+'.'+d.slice(5,7)+'.';
  return `<div class="chart"><div class="row"><strong>${sum(values)}${partial?'+':''}</strong><span>${caption}</span></div>
  <svg viewBox="0 0 400 100" preserveAspectRatio="none" role="img" aria-label="${caption}: ${sum(values)}">
  <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#35e4ff" stop-opacity=".45"/><stop offset="1" stop-color="#378cff" stop-opacity=".03"/></linearGradient></defs>
  <path d="M0 16H400M0 52H400M0 89H400" stroke="#819ce12b" stroke-dasharray="3 5"/>
  <path d="${path} L389 99 H11Z" fill="url(#area)"/><path d="${path}" fill="none" stroke="#65f6ff" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 4px #23d9ff99)"/>
  ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${values[i]?3:1.3}" fill="#9cffff"/><rect x="${x-dx/2}" width="${dx}" height="100" fill="transparent"><title>${short(axis[i])} · ${values[i]} ${unit}</title></rect>`).join('')}</svg>
  <div class="row"><small>${short(axis[0])}</small><small>${short(axis.at(-1))}</small></div></div>`;
}
const activity=new Map(Object.entries(historySeed)),requested=new Set();
function commitChart(r){
  const axis=days(30),history=activity.get(r.name);
  if(!history)return '<p>Commit-Verlauf nicht verfügbar.</p>';
  const dates=history.map(t=>t.length===10?t:day(new Date(t)));
  return chart(axis.map(d=>dates.filter(v=>v===d).length),axis,'Commits · 30 Tage','Commits',dates.length===100&&dates.at(-1)>=axis[0]||dates.length===30&&dates.at(-1)>=axis[0]&&history===historySeed[r.name]);
}
async function loadHistory(r){
  if(requested.has(r.name)||!r.size)return;
  requested.add(r.name);
  try{
    const c=await get(api+'/repos/'+owner+'/'+r.name+'/commits?per_page=100&since='+new Date(days(30)[0]+'T00:00:00').toISOString());
    activity.set(r.name,c.map(v=>v.commit.committer.date));
    if(selected===r.name&&$('history'))$('history').innerHTML=commitChart(r);
  }catch{requested.delete(r.name)}
}
function detail(r){
  const fav=favorites.has(r.name),link=url(r),draft=status(r)[0]==='draft',gh=base+r.name;
  $('detail').innerHTML=`<div><div class="key">Ausgewähltes Projekt<button id="star" aria-label="Favorit" aria-pressed="${fav}" class="${fav?'on':''}">${svg('star',23)}</button></div>
  <h2>${r.name}</h2><div class="pair">${badge(r)}<span>${category(r)}</span></div></div>
  <div id="history">${commitChart(r)}</div>
  <div>${row('Letzter Push',date(r.pushed_at))}${row('Repository',size(r))}${row('Lokale Starts · 7 Tage',sum(series(r.name,7)))}</div>
  <div class="note"><h3>${svg('spark')}${draft?'Entwurf':'Projektinfo'}</h3>
  <p>${draft?status(r)[1]+'. ':''}${r.language||'Keine Hauptsprache'} · ${r.stargazers_count} Stars · ${r.forks_count} Forks</p>
  <a class="cyan" href="${gh}/graphs/traffic" target="_blank" rel="noopener">GitHub-Traffic ↗</a></div>
  <div class="actions"><a class="primary" id="launch" target="_blank" rel="noopener" href="${link||gh}">${link?(draft?'Vorschau':'App öffnen'):'Zum Repository'} ${svg('open')}</a>
  ${link?`<a href="${gh}" class="icon" aria-label="GitHub-Repository" title="GitHub-Repository" target="_blank" rel="noopener">${svg('code')}</a>`:''}</div>`;
  $('star').onclick=()=>{if(fav)favorites.delete(r.name);else favorites.add(r.name);write('favorites',[...favorites]);render();notify(fav?'Favorit entfernt':'Als Favorit gespeichert')};
  if(link)$('launch').onclick=()=>{const oldest=days(90)[0];launches=read('launches',launches).filter(a=>a[1]>=oldest);launches.push([r.name,day(new Date())]);write('launches',launches);setTimeout(render,100)};
  loadHistory(r);
}
function cards(){
  const q=$('query').value.toLowerCase(),sort=$('sort').selectedIndex;
  let results=subset().filter(r=>[r.name,r.language,category(r),label(r)].join(' ').toLowerCase().includes(q));
  results.sort((a,b)=>sort===1?a.name.localeCompare(b.name,'de'):sort===2?sum(series(b.name,30))-sum(series(a.name,30)):new Date(b.pushed_at)-new Date(a.pushed_at));
  $('matches').textContent=results.length+(results.length===1?' Projekt':' Projekte');
  $('cards').innerHTML=results.map(r=>`<button data-name="${r.name}" class="card">
   <div class="row">${icon(r)}${badge(r)}</div><h3>${favorites.has(r.name)?'★ ':''}${r.name}</h3>
   <div class="pair">${category(r)} · ${r.language||'–'}</div>
   ${row(sort===2?'Lokale Starts · 30 Tage':'Letzter Push',sort===2?sum(series(r.name,30)):date(r.pushed_at))}</button>`).join('')||'<p>Keine passenden Projekte. Ändere die Suche oder den Filter.</p>';
}
function stats(){
  const axis=days(range),points=series(null,range),rank=repos.map(r=>[r.name,sum(series(r.name,range))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  const top=rank.slice(0,8).map(([name,n])=>`<button class="ranking" data-name="${name}">${row(name,n)}<span style="width:${100*n/rank[0][1]}%"></span></button>`).join('');
  const totals=[['Projekte',repos.length],['GitHub Pages',repos.filter(r=>r.has_pages).length],['Entwürfe',repos.filter(r=>status(r)[0]==='draft').length],['Stars',sum(repos.map(r=>r.stargazers_count))]];
  $('report').innerHTML=`<div class="metrics">${totals.map(([k,v])=>`<div class="panel metric"><div class="key">${k}</div><strong>${v}</strong></div>`).join('')}</div>
  <div class="split"><div class="panel"><h2>Starts aus NEXUS</h2><p>Gezählt werden Klicks auf „App öffnen“ und „Vorschau“ in diesem Browser. Direkte Besuche der Apps sind hier nicht enthalten.</p>
  ${chart(points,axis,'Lokale Starts · '+range+' Tage','Starts')}</div><div class="panel"><h2>Häufig geöffnet</h2>${top||'<p>Sobald du eine App aus NEXUS startest, erscheint sie hier.</p><a class="cyan" href="#netzwerk">Zum Netzwerk →</a>'}</div></div>
  <div class="panel"><h2>GitHub-Aktivität</h2><p>Die letzten Pushes im gewählten Zeitraum. Aufrufe und Klone der Repositories findest du mit deinem GitHub-Zugang unter „Traffic“.</p>
  ${repos.filter(r=>day(new Date(r.pushed_at))>=axis[0]).sort((a,b)=>new Date(b.pushed_at)-new Date(a.pushed_at)).map(r=>`<div class="row"><button data-name="${r.name}">${r.name}</button><span>${date(r.pushed_at)} · <a class="cyan" href="${base+r.name}/graphs/traffic" target="_blank" rel="noopener">Traffic ↗</a></span></div>`).join('')||'<p>Keine Pushes in diesem Zeitraum.</p>'}</div>`;
}
function filter(v){group=v;page=0;render()}
$('group').onchange=$('filter').onchange=e=>filter(e.target.value);
$('sort').onchange=$('query').oninput=cards;
$('range').onchange=e=>{range=+e.target.value;stats()};
$('core').onclick=()=>{$('query').value='';location.hash='apps'};
$('search').onclick=()=>{group=cats[0];page=0;location.hash='apps';render();$('query').focus()};
document.querySelector('main').addEventListener('click',e=>{
 const target=e.target.closest('[data-name]');
 if(!target)return;
 const fromNetwork=route()==='#netzwerk';
 choose(target.dataset.name);
 if(fromNetwork&&innerWidth<=940)focusDetail();
 else if(fromNetwork)document.querySelector('.node.active')?.focus({preventScroll:true});
});
const edit=$('editProject');
function refreshFlag(){
  const r=project(edit.value);
  if(!r)return;
  $('flag').value=flags.get(r.name)||'';
  $('source').textContent='Automatische Zuordnung · '+status(r,false)[1];
}
$('settings').onclick=()=>{
  edit.innerHTML=options(repos.map(r=>r.name).sort((a,b)=>a.localeCompare(b,'de')));
  if(project(selected))edit.value=selected;
  refreshFlag();prefs.showModal();
};
edit.onchange=refreshFlag;
$('flag').onchange=e=>{
  if(e.target.value)flags.set(edit.value,e.target.value);else flags.delete(edit.value);
  write('flags',[...flags]);render();
};
prefs.addEventListener('close',render);
for(const el of prefs.querySelectorAll('.close'))el.onclick=()=>prefs.close();
document.onkeydown=e=>{
  if(prefs.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;
  if(e.key==='/'){e.preventDefault();$('search').click()}
  if(route()==='#netzwerk'&&e.key.startsWith('Arrow')&&$('dots').children.length>1){
    if(e.key==='ArrowRight')$('next').click();
    if(e.key==='ArrowLeft')$('prev').click();
  }
};
window.onhashchange=()=>{
  render();window.scrollTo(0,0);
  if(showSelection&&route()==='#netzwerk'&&innerWidth<=940)focusDetail();
  showSelection=false;
};
document.querySelector('nav').addEventListener('click',e=>{
  if(e.target.hash==='#apps'&&route()!=='#apps')$('query').value='';
});
let compact=innerWidth<=680?0:innerWidth<=1180?1:2;
window.addEventListener('resize',()=>{const v=innerWidth<=680?0:innerWidth<=1180?1:2;if(v!==compact){compact=v;render()}});
window.addEventListener('storage',e=>{if(e.key==='nexus.1.launches'){launches=read('launches',[]);render()}});
async function get(url){
  const res=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw Error(res.status);
  const a=await res.json();
  if(!Array.isArray(a))throw Error('format');
  return a;
}
async function sync(manual=false){
  const btn=$('sync');
  if(btn.disabled)return;
  btn.disabled=true;
  try{
    let list=[];
    for(let i=1;i<=20;i++){
      const part=await get(api+'/users/'+owner+'/repos?type=owner&per_page=100&page='+i);
      list.push(...part.filter(r=>r.private===false&&r.owner.login===owner&&r.name.toLowerCase()!=='nexus'&&/^[\w.-]+$/.test(r.name)));
      if(part.length<100)break;
    }
    if(!list.length)throw Error('empty');
    const keys=['name','has_pages','language','size','pushed_at','stargazers_count','forks_count','open_issues_count','archived','topics','description'];
    repos=list.map(r=>Object.fromEntries(keys.map(k=>[k,r[k]])));
    sortRepos();write('public',repos);write('stamp',Date.now());
    if(manual)requested.clear();
    btn.dataset.state='ok';btn.title='GitHub aktualisieren · '+new Date().toLocaleTimeString('de-DE');
    btn.querySelector('span').textContent='GitHub';
    if(selected&&subset().includes(project(selected)))page=Math.floor(subset().indexOf(project(selected))/6);
    if(!prefs.open)render();
    if(manual)notify(repos.length+' öffentliche Projekte synchronisiert');
  }catch{
    btn.dataset.state='old';btn.title='Gespeicherte Daten · Erneut abrufen';
    btn.querySelector('span').textContent='Cache';
    if(manual)notify('GitHub nicht erreichbar oder API-Limit erreicht. Gespeicherter Stand vom '+date(read('stamp','2026-12-18'))+'.');
  }finally{btn.disabled=false}
}
$('sync').onclick=()=>sync(true);
render();sync();
setInterval(()=>{if(!document.hidden&&!prefs.open)sync(true)},30*60*1000);
