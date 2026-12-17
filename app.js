/* Marco Hub shared interaction effect — Flow v25, 16 December 2026.
 * Use: load this script, then MarcoEffects.confetti(buttonOrRect, optionalCard)
 * synchronously on successful deletion. Pass a DOM element or a DOMRect.
 * Exact Flow palette, 18 particles, 620 ms, optional card pop, reduced-motion
 * support and a best-effort double vibration pulse or maximum supported native tick.
 * iOS Edge/Safari retains the trusted native switch tap where no API is available.
 */
(()=>{"use strict";
const css="@keyframes flowItemPop{0%{opacity:1;transform:scale(1)}25%{opacity:1;transform:scale(1.025)}100%{opacity:0;transform:scale(.88)}}\n.delete-burst{position:fixed;z-index:2147483647;width:0;height:0;pointer-events:none;overflow:visible}\n.delete-burst i{position:absolute;display:block;width:8px;height:8px;left:-4px;top:-4px;border-radius:2px;background:var(--particle);animation:flowParticle .62s cubic-bezier(.12,.65,.25,1) forwards;will-change:transform,opacity}\n.delete-burst i:nth-child(3n){border-radius:50%;width:7px;height:7px}\n@keyframes flowParticle{0%{opacity:1;transform:translate(0,0) scale(.75)}25%{opacity:1;transform:translate(var(--mx),var(--my)) scale(1.15)}72%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--spin)) scale(.35)}}\n.flow-delete-ghost{position:fixed!important;z-index:9996;pointer-events:none!important;margin:0!important;box-sizing:border-box;animation:flowItemPop .23s ease-out forwards;will-change:transform,opacity}\n@keyframes flowParticleReduced{0%,55%{opacity:1}100%{opacity:0}} @media(prefers-reduced-motion:reduce){.flow-delete-ghost{display:none!important}.delete-burst i{transform:translate(var(--mx),var(--my));animation:flowParticleReduced .45s linear forwards}}";
function ensureStyle(){if(document.getElementById("marco-flow-confetti-style"))return;const style=document.createElement("style");style.id="marco-flow-confetti-style";style.textContent=css;document.head.appendChild(style)}
function flowDeleteEffect(button,card=null){
 if(!button)return;
 ensureStyle();
 const r=typeof button.getBoundingClientRect==="function"?button.getBoundingClientRect():button;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const layer=document.createElement('div');layer.className='delete-burst';layer.setAttribute('aria-hidden','true');
 layer.style.left=(r.left+r.width/2)+'px';layer.style.top=(r.top+r.height/2)+'px';
 const colors=['#198856','#246bea','#8ab5ff','#e43f50','#f3ad32'];
 for(let i=0;i<18;i++){
  const p=document.createElement('i'),angle=i*Math.PI*2/18,distance=30+(i%3)*15,dx=Math.round(Math.cos(angle)*distance),dy=Math.round(Math.sin(angle)*distance);
  p.style.setProperty('--dx',dx+'px');p.style.setProperty('--dy',dy+'px');p.style.setProperty('--mx',Math.round(dx*.4)+'px');p.style.setProperty('--my',Math.round(dy*.4)+'px');p.style.setProperty('--spin',(i*49)+'deg');p.style.setProperty('--particle',colors[i%colors.length]);layer.appendChild(p)
 }
 document.body.appendChild(layer);setTimeout(()=>layer.remove(),700);
 if(card&&!reduced){try{const b=card.getBoundingClientRect(),ghost=card.cloneNode(true);ghost.classList.add('flow-delete-ghost');ghost.setAttribute('aria-hidden','true');ghost.inert=true;Object.assign(ghost.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});document.body.appendChild(ghost);setTimeout(()=>ghost.remove(),350)}catch{}}
 // Stronger tactile confirmation when the browser exposes a haptics API.
 try{
  if(typeof navigator.vibrate==='function'){navigator.vibrate([28,35,18])}
  else if(typeof navigator.playHaptics==='function'){navigator.playHaptics('tick',1)}
 }catch{}
}
window.MarcoEffects=Object.assign(window.MarcoEffects||{},{confetti:flowDeleteEffect});
})();

const API='https://nlhxjpartgvplythgzrz.supabase.co';
const KEY='sb_publishable_uA9EbSMwJ5oFraqP-r5njg_EXtLSjEH';
const LS_TOKEN='spesa_shared_token',LS_CACHE='spesa_items_cache',LS_TRASH='spesa_trash_cache';
let token='',items=[],loading=false,refreshSeq=0;
const pendingDeletes=new Set(), activeBursts=new Set();
const $=s=>document.querySelector(s);

function toast(m){
  const t=$('#toast');t.textContent=m;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),1500);
}
function esc(s){
  return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
async function rpc(fn,args){
  const r=await fetch(API+'/rest/v1/rpc/'+fn,{
    method:'POST',
    headers:{apikey:KEY,'Content-Type':'application/json'},
    body:JSON.stringify(args)
  });
  if(!r.ok)throw new Error(await r.text());
  const ct=r.headers.get('content-type')||'';
  return ct.includes('application/json')?r.json():r.text();
}
function ingestHash(){
  const p=new URLSearchParams(location.hash.replace(/^#/,''));
  const k=p.get('key');
  if(k){
    localStorage.setItem(LS_TOKEN,k);
    history.replaceState(null,'',location.pathname+location.search);
  }
  token=localStorage.getItem(LS_TOKEN)||'';
}
function cached(){
  try{return JSON.parse(localStorage.getItem(LS_CACHE)||'[]')}catch{return[]}
}
function trashCached(){
  try{return JSON.parse(localStorage.getItem(LS_TRASH)||'[]')}catch{return[]}
}
function saveTrash(list){
  localStorage.setItem(LS_TRASH,JSON.stringify(list.slice(0,30)));
  renderTrashBadge();
}
function renderTrashBadge(){
  const btn=$('#trashBtn');
  if(!btn)return;
  const n=trashCached().length;
  btn.classList.toggle('active',n>0);
  const badge=$('#trashCount');
  if(badge){badge.textContent=String(n);badge.hidden=n===0;}
  btn.setAttribute('aria-label',n?'Recupera '+n+' articoli eliminati':'Recupera articoli eliminati');
  btn.title=n?'Recupera articoli eliminati ('+n+')':'Recupera articoli eliminati';
}
function renderTrash(){
  const list=trashCached();
  const box=$('#trashList');
  if(!box)return;
  box.innerHTML=list.length?list.map((x,i)=>
    '<div class="trashRow" data-index="'+i+'"><div class="trashName">'+esc(x.name)+'</div><button class="restoreBtn" type="button">Recupera</button></div>'
  ).join(''):'<div class="trashEmpty">Nessun articolo da recuperare.</div>';
}
function openTrash(){
  renderTrash();
  $('#trashModal').classList.add('open');
  $('#trashModal').setAttribute('aria-hidden','false');
}
function closeTrash(){
  $('#trashModal').classList.remove('open');
  $('#trashModal').setAttribute('aria-hidden','true');
}
function clearTrash(){
  saveTrash([]);
  renderTrash();
  toast('Cestino svuotato');
}
function row(x){
  return '<div class="swipeRow" data-id="'+x.id+'">'+
    '<button class="deleteAction" type="button" aria-label="Elimina '+esc(x.name)+'"><span>Elimina</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m7 7 1 13h8l1-13"/></svg></button>'+
    '<div class="item" role="listitem"><div class="itemName">'+esc(x.name)+'</div></div>'+
  '</div>';
}
function emptyState(){
  return '<div class="empty">'+
    '<div class="emptyIcon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 12H6.2Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg></div>'+
    '<b>Lista vuota</b><span>Aggiungi il primo articolo.</span>'+
  '</div>';
}
function render(){
  $('#setup').hidden=!!token;
  $('#main').hidden=!token;
  if(!token)return;
  if(activeBursts.size)return;

  $('#count').textContent=items.length+' '+(items.length===1?'articolo':'articoli');
  $('#content').innerHTML=items.length?'<div class="list">'+items.map(row).join('')+'</div>':emptyState();
  openSwipe=null;
  bindAllSwipes();
}
async function refresh(silent=false,force=false){
  if(!token||pendingDeletes.size)return;
  if(loading&&!force)return;
  const seq=++refreshSeq;
  loading=true;
  try{
    const d=await rpc('shopping_get_items',{p_token:token});
    if(seq!==refreshSeq)return;
    items=Array.isArray(d)?d:[];
    localStorage.setItem(LS_CACHE,JSON.stringify(items));
    $('#status').textContent='Sincronizzata';
    render();
  }catch{
    if(seq!==refreshSeq)return;
    items=cached();
    render();
    $('#status').textContent=navigator.onLine?'Errore':'Offline';
    if(!silent)toast('Connessione non disponibile');
  }finally{
    if(seq===refreshSeq)loading=false;
  }
}
async function add(){
  const input=$('#itemInput');
  const name=input.value.trim();
  if(!name)return;
  input.value='';
  try{
    const id=await rpc('shopping_add_item',{
      p_token:token,
      p_name:name,
      p_quantity:null,
      p_category:'Altro'
    });

    // Il database ha confermato l'inserimento: aggiorna subito la UI.
    // Il refresh forzato subito dopo riallinea poi l'elenco autorevole online.
    const newItem={
      id:String(id||''),
      name,
      quantity:null,
      category:'Altro',
      checked:false,
      created_at:new Date().toISOString()
    };
    items=[newItem,...items.filter(x=>String(x.id)!==String(newItem.id))];
    localStorage.setItem(LS_CACHE,JSON.stringify(items));
    $('#status').textContent='Sincronizzata';
    render();

    await refresh(true,true);
    input.focus();
  }catch{
    input.value=name;
    toast('Non riesco ad aggiungere');
  }
}
async function del(id,el){
  if(!id||!el||pendingDeletes.has(String(id)))return;
  id=String(id);
  const removed=items.find(x=>String(x.id)===id);
  if(!removed)return;
  const previousIndex=items.indexOf(removed);
  pendingDeletes.add(id);
  activeBursts.add(id);
  // Invalidate any in-flight read so it cannot interrupt the animation.
  refreshSeq++; loading=false;
  resetSwipe(el,false);
  const request=rpc('shopping_delete_item',{p_token:token,p_item_id:id}).then(()=>true,()=>false);
  // Same Flow Confetti v1, centered on the actual trash button.
  window.MarcoEffects.confetti(el.querySelector('.deleteAction')||el);
  el.classList.add('removing');
  await new Promise(resolve=>setTimeout(resolve,window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:340));
  items=items.filter(x=>String(x.id)!==id);
  activeBursts.delete(id);
  el.remove();
  render();
  localStorage.setItem(LS_CACHE,JSON.stringify(items));
  const ok=await request;
  if(ok){
    const t=trashCached();
    t.unshift({name:removed.name,deletedAt:Date.now()});
    saveTrash(t);
    if($('#trashModal').classList.contains('open'))renderTrash();
  }else{
    if(!items.some(x=>String(x.id)===id))items.splice(Math.min(previousIndex,items.length),0,removed);
    render();
    localStorage.setItem(LS_CACHE,JSON.stringify(items));
    toast('Eliminazione non salvata');
  }
  pendingDeletes.delete(id);
  if(!pendingDeletes.size)refresh(true,true);
}
async function restoreTrash(index){
  const t=trashCached();
  const x=t[index];
  if(!x)return;
  try{
    await rpc('shopping_add_item',{p_token:token,p_name:x.name,p_quantity:null,p_category:'Altro'});
    t.splice(index,1);
    saveTrash(t);
    renderTrash();
    await refresh(true);
    toast('Articolo recuperato');
  }catch{
    toast('Recupero non riuscito');
  }
}
async function share(){
  const link=location.origin+location.pathname+'#key='+encodeURIComponent(token);
  try{
    if(navigator.share){
      await navigator.share({title:'Lista della spesa',text:'Apri la nostra lista condivisa',url:link});
    }else{
      await navigator.clipboard.writeText(link);
      toast('Link copiato');
    }
  }catch(e){
    if(e.name!=='AbortError')toast('Condivisione non riuscita');
  }
}

$('#addBtn').onclick=add;
$('#trashBtn').onclick=openTrash;
$('#trashClose').onclick=closeTrash;
$('#trashClear').onclick=clearTrash;
$('#trashModal').addEventListener('click',e=>{if(e.target===$('#trashModal'))closeTrash()});
$('#trashList').addEventListener('click',e=>{
  const b=e.target.closest('.restoreBtn');
  if(!b)return;
  const row=b.closest('.trashRow');
  if(row)restoreTrash(Number(row.dataset.index));
});
$('#itemInput').addEventListener('keydown',e=>{if(e.key==='Enter')add()});
$('#shareBtn').onclick=share;
$('#saveCode').onclick=()=>{
  const k=$('#codeInput').value.trim();
  if(k){
    localStorage.setItem(LS_TOKEN,k);
    token=k;
    render();
    refresh();
  }
};
const SWIPE_TRIGGER=44;
function mixDeleteColor(progress){
  const p=Math.max(0,Math.min(1,progress));
  const a=[105,107,118],b=[105,107,118];
  const v=a.map((n,i)=>Math.round(n+(b[i]-n)*p));
  return 'rgb('+v.join(',')+')';
}
function resetSwipe(row,animate=true){
  if(!row||row.classList.contains('removing'))return;
  const item=row.querySelector('.item');
  const action=row.querySelector('.deleteAction');
  if(!item||!action)return;
  row.classList.remove('dragging','armed');
  item.style.transition=animate?'transform .18s cubic-bezier(.22,.8,.32,1)':'none';
  item.style.removeProperty('transform');
  action.style.removeProperty('transition');
  action.style.removeProperty('width');
  action.style.removeProperty('background-color');
}
function commitSwipe(row,item,action){
  resetSwipe(row,false);
  del(row.dataset.id,row);
}
// Edge on iOS uses WebKit: a real tap on a native switch can provide the system tick.
function attachIosDeleteTick(row,action){
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  if(!ios||typeof navigator.vibrate==="function"||row.querySelector(".spesa-haptic-tap"))return;
  const tap=document.createElement("label");
  tap.className="spesa-haptic-tap";
  tap.setAttribute("aria-hidden","true");
  const input=document.createElement("input");
  input.type="checkbox";
  input.setAttribute("switch","");
  input.tabIndex=-1;
  tap.appendChild(input);
  row.appendChild(tap);
  // Only the real label tap activates the native switch. Forward the action once.
  input.addEventListener("change",()=>{
    if(!action.disabled&&!row.classList.contains("removing"))action.click();
  });
}
function bindSwipe(row){
  const item=row.querySelector('.item');
  const action=row.querySelector('.deleteAction');
  if(!item||!action)return;
  attachIosDeleteTick(row,action);
  let sx=0,sy=0,dragging=false,axis=null,committed=false,reveal=0;
  item.addEventListener('touchstart',e=>{
    if(committed||e.touches.length!==1)return;
    const t=e.touches[0];
    sx=t.clientX;sy=t.clientY;
    dragging=true;axis=null;reveal=0;
    // Do not change any button style merely because a finger touches a row.
    resetSwipe(row,false);
  },{passive:true});
  item.addEventListener('touchmove',e=>{
    if(!dragging||committed)return;
    if(e.touches.length!==1){dragging=false;axis=null;reveal=0;resetSwipe(row,false);return}
    const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(!axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
      if(Math.abs(dy)>=Math.abs(dx)||dx>=0){
        axis='vertical';dragging=false;resetSwipe(row,false);return;
      }
      if(Math.abs(dx)<Math.abs(dy)*1.5)return;
      axis='horizontal';
      item.style.transition='none';
      action.style.transition='none';
      row.classList.add('dragging');
    }
    if(axis!=='horizontal')return;
    if(e.cancelable)e.preventDefault();
    reveal=Math.min(row.clientWidth,Math.max(0,-dx));
    item.style.transform='translateX(-'+reveal+'px)';
    action.style.width=reveal+'px';
    action.style.backgroundColor=mixDeleteColor(Math.min(1,reveal/SWIPE_TRIGGER));
  },{passive:false});
  item.addEventListener('touchend',()=>{
    if(committed)return;
    dragging=false;
    if(axis==='horizontal'&&reveal>=SWIPE_TRIGGER){
      committed=true;commitSwipe(row,item,action);
    }else resetSwipe(row);
    axis=null;reveal=0;
  },{passive:true});
  item.addEventListener('touchcancel',()=>{
    if(committed)return;
    dragging=false;axis=null;reveal=0;resetSwipe(row,false);
  },{passive:true});
}
function bindAllSwipes(){
  document.querySelectorAll('.swipeRow').forEach(bindSwipe);
}
window.addEventListener('online',()=>refresh(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)});
if('serviceWorker'in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
}
ingestHash();
items=cached();
render();
renderTrashBadge();
if(token)refresh();
setInterval(()=>{if(!document.hidden)refresh(true)},5000);