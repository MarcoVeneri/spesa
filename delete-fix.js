(()=>{
  // A scroll beginning over a delete icon is not a tap.
  let touch=null,blockedUntil=0;
  const deleteButton=target=>target.closest('.deleteAction')||(target.closest('.spesa-haptic-tap')?.closest('.swipeRow')?.querySelector('.deleteAction'));
  document.addEventListener('touchstart',e=>{
    const btn=deleteButton(e.target);
    if(!btn||e.touches.length!==1){touch=null;return}
    const t=e.touches[0];
    touch={btn,x:t.clientX,y:t.clientY,moved:false};
    blockedUntil=0;
  },{capture:true,passive:true});
  document.addEventListener('touchmove',e=>{
    if(!touch)return;
    const t=e.touches[0];
    if(!t||Math.hypot(t.clientX-touch.x,t.clientY-touch.y)>8)touch.moved=true;
    if(touch.moved)blockedUntil=Date.now()+650;
  },{capture:true,passive:true});
  function finish(cancelled){
    if(!touch)return;
    if(cancelled||touch.moved)blockedUntil=Date.now()+650;
    touch.btn.blur();
    touch=null;
  }
  document.addEventListener('touchend',()=>finish(false),{capture:true,passive:true});
  document.addEventListener('touchcancel',()=>finish(true),{capture:true,passive:true});
  document.addEventListener('click',e=>{
    // Do not cancel a legitimate native label/input activation: change forwards
    // the click to the real trash button. Scroll-generated taps stay blocked.
    if(e.target.closest('.spesa-haptic-tap')){
      if(Date.now()<blockedUntil){e.preventDefault();e.stopPropagation()}
      return;
    }
    const btn=e.target.closest('.deleteAction');
    if(!btn)return;
    const row=btn.closest('.swipeRow');
    if(!row)return;
    e.preventDefault();
    e.stopPropagation();
    if(e.detail!==0&&Date.now()<blockedUntil){btn.blur();return}
    if(e.detail!==0)btn.blur();
    if(typeof del==='function')del(row.dataset.id,row);
  },true);
})();
