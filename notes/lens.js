// Native modality gives readers a return point and Escape without a custom focus trap.
(() => {
  const targets = document.querySelectorAll('.diagram-scroll-frame a[href] img')
  if (!targets.length || typeof HTMLDialogElement === 'undefined') return
  const lens = document.createElement('dialog')
  lens.className = 'zoom-sheet'
  lens.setAttribute('closedby', 'any')
  lens.setAttribute('aria-label', 'Enlarged diagram')
  lens.innerHTML = '<div class="zoom-row"><button type="button" aria-label="Zoom out">−</button><span aria-live="polite"></span><button type="button" aria-label="Zoom in">+</button><button type="button">Fit</button><a class="zoom-original">Original ↗</a><button type="button" class="zoom-close" aria-label="Close diagram" autofocus>×</button></div><div class="zoom-canvas" tabindex="0" role="region" aria-label="Diagram. Scroll, pinch, or drag to explore."><img draggable="false" alt=""></div>'
  document.body.append(lens)
  const [less, more, fit, close] = lens.querySelectorAll('button')
  const canvas = lens.lastElementChild
  const img = canvas.firstElementChild
  const value = lens.querySelector('span')
  let zoom = 1, drag, origin, pinchStartDist = 0, pinchStartZoom = 1
  const scale = (next, reset = false) => {
    if (!lens.open || !img.naturalWidth) return
    const w = canvas.clientWidth, h = canvas.clientHeight
    const x = (canvas.scrollLeft + w / 2) / Math.max(1, canvas.scrollWidth)
    const y = (canvas.scrollTop + h / 2) / Math.max(1, canvas.scrollHeight)
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight)
    zoom = Math.max(1, Math.min(next, 8))
    const base = Math.min(w, h * ratio)
    img.style.width = Math.max(1, Math.round(zoom * base)) + 'px'
    img.style.height = 'auto'
    canvas.scrollLeft = reset ? 0 : x * canvas.scrollWidth - w / 2
    canvas.scrollTop = reset ? 0 : y * canvas.scrollHeight - h / 2
    value.textContent = Math.round(100 * zoom) + '%'
    less.disabled = zoom <= 1
    more.disabled = zoom >= 8
  }
  for (const target of targets) {
    const a = target.closest('a')
    a.setAttribute('aria-haspopup', 'dialog')
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      origin = a
      lens.querySelector('a').href = a.href
      img.alt = target.alt
      const reveal = () => {
        const fitRatio = img.naturalWidth / Math.max(1, canvas.clientWidth)
        scale(Math.max(1, Math.min(2.0, fitRatio)), true)
      }
      img.onload = reveal
      img.src = target.currentSrc || target.src
      lens.showModal()
      if (img.complete && img.naturalWidth) reveal()
    })
  }
  for (const [el, fn] of [[more, () => scale(zoom * 1.4)], [less, () => scale(zoom / 1.4)], [fit, () => scale(1, true)], [close, () => lens.close()]]) el.addEventListener('click', fn)
  lens.addEventListener('close', () => { drag = null; pinchStartDist = 0; origin?.focus({ preventScroll: true }) })
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    lens.addEventListener('click', e => { if (e.target === lens) lens.close() })
  }
  lens.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === '+' || e.key === '=') { e.preventDefault(); scale(zoom * 1.4) }
    if (e.key === '-') { e.preventDefault(); scale(zoom / 1.4) }
    if (e.key === '0') { e.preventDefault(); scale(1, true) }
  })
  canvas.addEventListener('dblclick', () => scale(zoom > 1.2 ? 1 : 2.2, zoom > 1.2))
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    scale(e.deltaY < 0 ? zoom * 1.2 : zoom / 1.2)
  }, { passive: false })
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.pointerType === 'touch') return
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX + canvas.scrollLeft, e.clientY + canvas.scrollTop]
  })
  canvas.addEventListener('pointermove', e => {
    if (drag && canvas.hasPointerCapture(e.pointerId)) canvas.scrollTo(drag[0] - e.clientX, drag[1] - e.clientY)
  })
  canvas.addEventListener('lostpointercapture', () => { drag = null })
  const touchDist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
      pinchStartDist = touchDist(e.touches)
      pinchStartZoom = zoom
    }
  }, { passive: true })
  canvas.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault()
      scale(pinchStartZoom * (touchDist(e.touches) / pinchStartDist))
    }
  }, { passive: false })
  canvas.addEventListener('touchend', e => {
    if (e.touches.length < 2) pinchStartDist = 0
  }, { passive: true })
  window.addEventListener('resize', () => scale(zoom))
})()
