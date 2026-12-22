// Native modality gives readers a return point and Escape without a custom focus trap.
(() => {
  const targets = document.querySelectorAll('.diagram-scroll-frame a[href] img')
  if (!targets.length || typeof HTMLDialogElement === 'undefined') return
  const lens = document.createElement('dialog')
  lens.className = 'zoom-sheet'
  lens.setAttribute('aria-label','Enlarged diagram')
  lens.innerHTML = '<div class="zoom-row"><button aria-label="Zoom out">−</button><span aria-live="polite"></span><button aria-label="Zoom in">+</button><button>Fit</button><a>Original ↗</a><button aria-label="Close diagram" autofocus>×</button></div><div class="zoom-canvas" tabindex="0" role="region" aria-label="Diagram. Scroll or drag to explore."><img draggable="false" alt=""></div>'
  document.body.append(lens)
  const [less,more,fit,close] = lens.querySelectorAll('button')
  const canvas = lens.lastElementChild
  const img = canvas.firstElementChild
  const value = lens.querySelector('span')
  let zoom=1, drag, origin
  const scale=(next,reset=false)=>{
    if(!lens.open || !img.naturalWidth)return
    const w=canvas.clientWidth, h=canvas.clientHeight
    const x=(canvas.scrollLeft+w/2)/canvas.scrollWidth, y=(canvas.scrollTop+h/2)/canvas.scrollHeight
    const ratio=img.naturalWidth/img.naturalHeight
    zoom=Math.max(1,Math.min(next,8))
    img.style.width=Math.round(zoom*Math.min(w,h*ratio))+'px'
    img.style.height='auto'
    canvas.scrollLeft=reset?0:x*canvas.scrollWidth-w/2
    canvas.scrollTop=reset?0:y*canvas.scrollHeight-h/2
    value.textContent=Math.round(100*zoom)+'%'
    less.disabled=zoom<=1
    more.disabled=zoom>=8
  }
  for(const target of targets){
    const a=target.closest('a')
    a.setAttribute('aria-haspopup','dialog')
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
      e.preventDefault()
      origin=a
      lens.querySelector('a').href=a.href
      img.alt=target.alt
      const reveal=()=>scale(Math.min(3,img.naturalWidth/Math.max(1,canvas.clientWidth)), true)
      img.onload=reveal
      img.src=target.currentSrc||target.src
      lens.showModal()
      if(img.complete)reveal()
    })
  }
  for(const [el,fn] of [[more,()=>scale(zoom*1.5)],[less,()=>scale(zoom/1.5)],[fit,()=>scale(1,true)],[close,()=>lens.close()]])el.addEventListener('click',fn)
  lens.addEventListener('close',()=>{drag=null;origin?.focus({preventScroll:true})})
  lens.addEventListener('click',e=>{if(e.target===lens)lens.close()})
  lens.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.key==='+'||e.key==='=')scale(zoom*1.5)
    if(e.key==='-')scale(zoom/1.5)
    if(e.key==='0')scale(1,true)
  })
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.pointerType==='touch')return
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX+canvas.scrollLeft,e.clientY+canvas.scrollTop]
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag && canvas.hasPointerCapture(e.pointerId))canvas.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)
  })
  canvas.addEventListener('lostpointercapture',()=>drag=null)
  window.addEventListener('resize',()=>scale(zoom))
})()
