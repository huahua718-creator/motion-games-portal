'use strict'
// Each thumb has its own pointer capture. Values are in the unit circle.
function studioStick(el,label,send){
  el.setAttribute('aria-label',label)
  el.style.cssText+=';touch-action:none;border-radius:50%;user-select:none;cursor:grab;background:radial-gradient(#0e161c99,#0a1015cb);box-shadow:inset 0 0 0 1px #f3daa289,inset 0 0 0 8px #100c093d,0 0 0 1px #201d18;display:grid;place-items:center;'
  el.innerHTML='<svg viewBox="0 0 120 120" style="display:block;width:100%;pointer-events:none" fill="none" stroke="#f8deaa" stroke-width="1.3"><circle cx="60" cy="60" r="41" stroke-dasharray="1 5"/><path d="M54 15l6-5 6 5M54 105l6 5 6-5M15 54l-5 6 5 6M105 54l5 6-5 6"/><g><circle cx="60" cy="60" r="23" fill="#e6ce99"/><text x="60" y="65" stroke="none" fill="#251b14" font-size="13" text-anchor="middle" font-weight="bold">'+label+'</text></g></svg>'
  const thumb=el.querySelector('g')
  let finger=null
  function update(e){
    if(finger!==e.pointerId)return
    const r=el.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const d=Math.hypot(x,y),u=Math.min(d/(r.width*.32),1),k=Math.max(0,(u-.09)/.91)/Math.max(1,d)
    thumb.setAttribute('transform','translate('+x*k*35+' '+y*k*35+')')
    send(x*k,y*k)
  }
  function stop(e){
    if(e&&finger!==e.pointerId)return
    finger=null;thumb.removeAttribute('transform');send(0,0)
  }
  el.onpointerdown=e=>{
    if(finger!==null)return
    e.preventDefault();finger=e.pointerId;el.setPointerCapture(finger);update(e)
  }
  el.onpointermove=update
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=stop
  return stop
}
