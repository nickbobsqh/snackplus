// SNACK+ App with Material Design 3
let cur={id:0,name:'Guest',avatar:'',theme:'snack',watchLater:[],watched:{}};
let data={config:{},services:[],items:[]};
let activeTab='recently';
const TABS=[
  {id:'recently',label:'Recently Added',icon:'spark'},
  {id:'new',label:'New',icon:'star'},
  {id:'subbed',label:'Subbed',icon:'cc'},
  {id:'dubbed',label:'Dubbed',icon:'mic'},
  {id:'exclusive',label:'Exclusives',icon:'bookmark'},
  {id:'watchlater',label:'Watch Later',icon:'history'},
  {id:'services',label:'Other Services',icon:'apps'}
];

async function loadData(){
  try{const r=await fetch('data.json');data=await r.json()}catch(e){console.error(e)}
}

function getAccounts(){return store.get('accounts',[{id:0,name:'Guest',avatar:'',theme:'snack',watchLater:[],watched:{}}])}

function saveAccounts(a){store.set('accounts',a)}

function enter(id){
  const a=getAccounts();cur=a.find(x=>x.id===id)||a[0];
  if(cur.theme){applyTheme(cur.theme)}
  document.getElementById('who').classList.remove('on');
  render();
}

function logout(){
  document.getElementById('who').classList.add('on');
  renderWho();
}

function renderWho(){
  const a=getAccounts(),g=document.getElementById('wg');
  g.innerHTML=a.map(acc=>`<button class="wa" data-id="${acc.id}">
    <div class="av">${acc.avatar?`<img src="${esc(acc.avatar)}" alt="">`:ic('person')}</div>
    ${esc(acc.name)}
  </button>`).join('')+`<button class="wa" id="addbtn">
    <div class="av">${ic('plus')}</div>
    Add Account
  </button>`;
  g.onclick=e=>{
    const b=e.target.closest('[data-id]');if(b){enter(+b.dataset.id);return}
    if(e.target.closest('#addbtn')){addAccount()}
  };
}

function addAccount(){
  const a=getAccounts();if(a.length>=4){toast('Max 4 accounts');return}
  const id=Math.max(0,...a.map(x=>x.id))+1;
  a.push({id,name:`Profile ${id}`,avatar:'',theme:document.documentElement.dataset.theme,watchLater:[],watched:{}});
  saveAccounts(a);renderWho();
}

function renderSide(){
  const s=document.getElementById('side');
  s.innerHTML=TABS.map(t=>`<button class="tab ${t.id===activeTab?'on':''}" data-tab="${t.id}" title="${t.label}">
    ${ic(t.icon)}
    <span>${t.label}</span>
  </button>`).join('');
  s.onclick=e=>{
    const b=e.target.closest('[data-tab]');
    if(b){activeTab=b.dataset.tab;renderSide();render()}
  };
}

function renderSearch(){
  const si=document.getElementById('si');
  si.innerHTML=ic('search');
}

function filterByTab(){
  if(activeTab==='services')return [];
  const tab=TABS.find(t=>t.id===activeTab);
  if(!tab)return [];
  
  if(activeTab==='watchlater'){
    return data.items.filter(it=>cur.watchLater?.includes(it.id));
  }
  
  // Map tabs to categories from data.json if they exist
  // For now, return a subset based on tab (you can customize this per your data structure)
  return data.items.slice(0,20);
}

function renderCards(){
  const items=filterByTab();
  const m=document.getElementById('main');
  
  if(activeTab==='services'){
    m.innerHTML=`<div class="bar"><h1>Other Services</h1></div>
      <div style="display:flex;flex-wrap:wrap;gap:20px">
        ${(data.services||[]).map(s=>`<a class="svc" href="${esc(s.url)}" target="_blank">
          <div>${s.name}</div>
          <div class="logo" style="background:url(${esc(s.logo)}) center/contain no-repeat"></div>
        </a>`).join('')}
      </div>`;
    return;
  }
  
  const tab=TABS.find(t=>t.id===activeTab);
  const label=tab?.label||'Content';
  
  if(items.length===0){
    m.innerHTML=`<div class="bar"><h1>${label}</h1></div>
      <div class="empty">No content available</div>`;
    return;
  }
  
  m.innerHTML=`<div class="bar">
    <h1>${label}</h1>
    <small>${items.length} ${items.length===1?'title':'titles'}</small>
  </div>
  <div class="grid">
    ${items.map(it=>renderCard(it)).join('')}
  </div>`;
  
  m.querySelectorAll('.cv').forEach(el=>{
    el.onclick=()=>viewItem(el.dataset.id);
  });
  
  m.querySelectorAll('.wl').forEach(el=>{
    el.onclick=e=>{e.stopPropagation();toggleWatchLater(el.dataset.id);el.classList.toggle('on')}
  });
}

function renderCard(it){
  const inWL=cur.watchLater?.includes(it.id);
  return `<div class="card">
    <div class="cv" data-id="${it.id}">
      ${it.cover?`<img src="${esc(it.cover)}" alt="${esc(it.title)}">`:
        `<div style="width:100%;height:100%;background:var(--main);display:grid;place-items:center;color:var(--sub)">No image</div>`}
      <div class="bd"></div>
      <button class="wl ${inWL?'on':''}" data-id="${it.id}" title="${inWL?'Remove from Watch Later':'Add to Watch Later'}">
        ${ic(inWL?'bookmarkO':'bookmark')}
      </button>
    </div>
    <div class="cb">
      <h3>${esc(it.title)}</h3>
      <div class="meta">
        ${it.type?`<span>${esc(it.type)}</span>`:''}
        ${it.year?`<span>${it.year}</span>`:''}
      </div>
      <div class="acts" style="margin-top:auto">
        <md-icon-button data-action="play" data-id="${it.id}" title="Play">
          ${ic('play')}
        </md-icon-button>
        <md-icon-button data-action="download" data-id="${it.id}" title="Download">
          ${ic('download')}
        </md-icon-button>
        <md-icon-button data-action="share" data-id="${it.id}" title="Share">
          ${ic('share')}
        </md-icon-button>
      </div>
    </div>
  </div>`;
}

function toggleWatchLater(id){
  if(!cur.watchLater)cur.watchLater=[];
  const idx=cur.watchLater.indexOf(id);
  if(idx>=0)cur.watchLater.splice(idx,1);
  else cur.watchLater.push(id);
  updateAccount();
}

function updateAccount(){
  const a=getAccounts();
  const idx=a.findIndex(x=>x.id===cur.id);
  if(idx>=0){a[idx]=cur;saveAccounts(a)}
}

function viewItem(id){
  const it=data.items.find(x=>x.id===id);
  if(!it)return;
  
  const md=document.getElementById('md');
  md.innerHTML=`<div style="display:flex;align-items:flex-start;gap:20px;margin-bottom:20px">
    <img src="${esc(it.cover)}" alt="" style="width:140px;aspect-ratio:2/3;border-radius:8px;object-fit:cover">
    <div style="flex:1;min-width:0">
      <h2 style="margin:0 0 8px">${esc(it.title)}</h2>
      ${it.type?`<div style="font-size:14px;color:var(--sub)">${esc(it.type)}</div>`:''}
      ${it.year?`<div style="font-size:14px;color:var(--sub)">${it.year}</div>`:''}
      <div style="display:flex;gap:8px;margin-top:12px">
        <md-filled-button data-action="play" data-id="${it.id}">
          ${ic('play')} Play
        </md-filled-button>
        <md-outlined-button data-action="download" data-id="${it.id}">
          ${ic('download')} Download
        </md-outlined-button>
      </div>
    </div>
  </div>`;
  
  if(it.seasons && it.seasons.length>0){
    md.innerHTML+=`<h3>Episodes</h3>
      <div style="max-height:400px;overflow:auto">
        ${it.seasons.map((s,si)=>`<div style="margin-bottom:16px">
          <div style="font-weight:600;margin-bottom:8px">Season ${s.number}</div>
          ${(s.episodes||[]).map((ep,ei)=>`<div class="ep">
            <div class="n">${(si+1)*100+(ei+1)}</div>
            <div class="t">
              ${esc(ep.title||'Episode '+(ei+1))}
              ${ep.duration?`<small>${ep.duration}</small>`:''}
            </div>
            <div style="display:flex;gap:6px">
              ${ep.url?`<md-icon-button data-action="play" data-id="${it.id}" title="Play">
                ${ic('play')}
              </md-icon-button>`:''}
              ${ep.downloadable?`<md-icon-button data-action="download" data-id="${it.id}" title="Download">
                ${ic('download')}
              </md-icon-button>`:''}
            </div>
          </div>`).join('')}
        </div>`).join('')}
      </div>`;
  }
  
  md.onclick=e=>{
    if(e.target.closest('[data-action="play"]')){
      toast('Opening video...');
    }else if(e.target.closest('[data-action="download"]')){
      toast('Download started');
    }
  };
  
  document.getElementById('mb').classList.add('on');
}

document.getElementById('mb').addEventListener('click',e=>{
  if(e.target===e.currentTarget){
    e.currentTarget.classList.remove('on');
  }
});

document.getElementById('prof').addEventListener('click',()=>{
  const md=document.getElementById('md');
  md.innerHTML=`<div style="max-width:400px">
    <h2>Account</h2>
    <div class="av">${cur.avatar?`<img src="${esc(cur.avatar)}" alt="">`:ic('person')}</div>
    <input type="text" id="pname" placeholder="Name" value="${esc(cur.name)}" style="width:100%;padding:10px;margin:10px 0;border:1px solid var(--line);border-radius:8px">
    <div style="display:flex;gap:8px;margin-top:16px">
      <md-filled-button onclick="cur.name=document.getElementById('pname').value;updateAccount();toast('Saved');document.getElementById('mb').classList.remove('on')">Save</md-filled-button>
      <md-outlined-button onclick="logout();document.getElementById('mb').classList.remove('on')">Logout</md-outlined-button>
    </div>
  </div>`;
  document.getElementById('mb').classList.add('on');
});

document.getElementById('gear').addEventListener('click',()=>{
  const md=document.getElementById('md');
  md.innerHTML=`<div style="max-width:400px">
    <h2>Settings</h2>
    <div>
      <label style="display:block;margin-bottom:12px;font-weight:600">Theme</label>
      <div id="thm" style="display:flex;flex-direction:column;gap:8px"></div>
    </div>
    <div style="margin-top:16px">
      <md-filled-button onclick="document.getElementById('mb').classList.remove('on')">Close</md-filled-button>
    </div>
  </div>`;
  themePicker(document.getElementById('thm'),()=>{
    cur.theme=document.documentElement.dataset.theme;
    updateAccount();
  });
  document.getElementById('mb').classList.add('on');
});

document.getElementById('q').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase();
  const m=document.getElementById('main');
  if(!q){render();return}
  
  const results=data.items.filter(it=>it.title.toLowerCase().includes(q));
  if(results.length===0){
    m.innerHTML=`<div class="empty">No results for "${esc(q)}"</div>`;
    return;
  }
  
  m.innerHTML=`<div class="bar">
    <h1>Search Results</h1>
    <small>${results.length} ${results.length===1?'match':'matches'}</small>
  </div>
  <div class="grid">
    ${results.map(it=>renderCard(it)).join('')}
  </div>`;
  
  m.querySelectorAll('.cv').forEach(el=>{
    el.onclick=()=>viewItem(el.dataset.id);
  });
});

function render(){
  renderSide();
  renderSearch();
  renderCards();
}

async function init(){
  await loadData();
  
  const a=getAccounts();
  if(a.length===0 || a[0].name==='Guest'){
    document.getElementById('who').classList.add('on');
    renderWho();
  }else{
    cur=a[0];
    if(cur.theme)applyTheme(cur.theme);
    render();
  }
}

init();
