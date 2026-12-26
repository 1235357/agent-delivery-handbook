// Native modality gives readers a return point and Escape without a custom focus trap.
(() => {
  const targets = document.querySelectorAll('.diagram-scroll-frame a[href] img')
  if (!targets.length) return
  for (const target of targets) {
    const details=target.closest('figure')?.querySelector('details.diagram-reading')
    if (!details) continue
    const showText=()=>{
      if (target.naturalWidth) return
      details.open=true
      details.querySelector('summary').textContent='Image unavailable · Read the diagram as text'
      target.closest('.diagram-scroll-frame').classList.add('missing-image')
    }
    target.addEventListener('error',showText)
    if (target.complete && target.currentSrc && !target.naturalWidth) showText()
  }
  if (typeof HTMLDialogElement === 'undefined') return
  const lens = document.createElement('dialog')
  lens.className = 'zoom-sheet'
  lens.setAttribute('closedby', 'any')
  lens.setAttribute('aria-label', 'Enlarged diagram')
  lens.innerHTML = '<div class="zoom-row"><button type="button" aria-label="Zoom out">−</button><span aria-live="polite"></span><button type="button" aria-label="Zoom in">+</button><button type="button">Fit</button><button type="button" aria-controls="figure-reading" aria-expanded="false">Text</button><button type="button" class="zoom-close" aria-label="Close diagram" autofocus>×</button></div><div class="zoom-canvas" tabindex="0" role="region" aria-label="Diagram. Scroll, pinch, or drag to explore."><img draggable="false" alt=""></div><div class="zoom-reading prose" role="region" aria-label="Diagram in words" tabindex="0" id="figure-reading" hidden></div><div class="zoom-legend"><p tabindex="0"></p><a class="zoom-original">Original ↗</a></div>'
  document.body.append(lens)
  const [less, more, fit, words, close] = lens.querySelectorAll('button')
  const canvas = lens.querySelector('.zoom-canvas')
  const reading = lens.querySelector('.zoom-reading')
  const caption = lens.querySelector('.zoom-legend p')
  const img = canvas.firstElementChild
  const value = lens.querySelector('span')
  let zoom = 1, drag, origin, pinchStartDist = 0, pinchStartZoom = 1, position
  const scale = (next, reset = false, pointer) => {
    if (!lens.open || canvas.hidden || !img.naturalWidth) return
    const box = canvas.getBoundingClientRect()
    const before = img.getBoundingClientRect()
    const cx = pointer?.clientX ?? (box.left + box.width / 2)
    const cy = pointer?.clientY ?? (box.top + box.height / 2)
    const x = (cx - before.left) / Math.max(1, before.width)
    const y = (cy - before.top) / Math.max(1, before.height)
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight)
    zoom = Math.max(1, Math.min(next, 8))
    // Measure the whole viewport. A scrollbar left by a previous zoom level
    // must not shrink the diagram on the next return to Fit.
    const base = Math.min(box.width, box.height * ratio)
    img.style.width = Math.max(1, Math.round(zoom * base)) + 'px'
    img.style.height = 'auto'
    const after = img.getBoundingClientRect()
    canvas.scrollLeft = reset ? 0 : canvas.scrollLeft + after.left + after.width * x - cx
    canvas.scrollTop = reset ? 0 : canvas.scrollTop + after.top + after.height * y - cy
    value.textContent = Math.round(100 * zoom) + '%'
    less.disabled = zoom <= 1
    more.disabled = zoom >= 8
  }
  const textMode = enabled => {
    if (enabled) position = [canvas.scrollLeft, canvas.scrollTop]
    reading.hidden = !enabled
    canvas.hidden = enabled
    for (const el of [less, value, more, fit]) el.hidden = enabled
    words.textContent = enabled ? 'Diagram' : 'Text'
    words.setAttribute('aria-expanded', String(enabled))
    if (!enabled && position) {
      scale(zoom)
      canvas.scrollLeft = position[0]
      canvas.scrollTop = position[1]
    }
  }
  words.addEventListener('click', () => textMode(reading.hidden))
  for (const target of targets) {
    const a = target.closest('a')
    a.setAttribute('aria-haspopup', 'dialog')
    a.setAttribute('aria-label', 'Enlarge diagram. '+target.alt)
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      origin = a
      lens.querySelector('a').href = a.href
      img.alt = target.alt
      const figure = a.closest('figure')
      const note = figure.querySelector('figcaption').cloneNode(true)
      note.querySelectorAll('.download-links').forEach(el => el.remove())
      caption.textContent = note.textContent.trim()
      caption.scrollTop = 0
      const transcript = figure.querySelector('.figure-transcript')
      words.hidden = !transcript
      reading.replaceChildren()
      if (transcript) reading.append(transcript.cloneNode(true))
      position = null
      textMode(false)
      reading.scrollTop = 0
      const reveal = () => {
        const fitRatio = img.naturalWidth / Math.max(1, canvas.clientWidth)
        scale(Math.max(1, Math.min(2.5, fitRatio)), true)
      }
      img.onerror = () => {
        if (!lens.open || !transcript) return
        textMode(true)
        words.hidden=true
        caption.textContent='Image unavailable. '+note.textContent.trim()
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
    if (e.ctrlKey || e.metaKey || e.altKey || canvas.hidden) return
    if (e.key === '+' || e.key === '=') { e.preventDefault(); scale(zoom * 1.4) }
    if (e.key === '-') { e.preventDefault(); scale(zoom / 1.4) }
    if (e.key === '0') { e.preventDefault(); scale(1, true) }
  })
  canvas.addEventListener('dblclick', e => scale(zoom > 1.2 ? 1 : 2.2, zoom > 1.2, e))
  // Native browser zoom owns Ctrl/Command + wheel. Diagram controls remain independent.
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
      const [a,b] = e.touches
      scale(pinchStartZoom * (touchDist(e.touches) / pinchStartDist), false, {
        clientX:(a.clientX+b.clientX)/2, clientY:(a.clientY+b.clientY)/2
      })
    }
  }, { passive: false })
  canvas.addEventListener('touchend', e => {
    if (e.touches.length < 2) pinchStartDist = 0
  }, { passive: true })
  window.addEventListener('resize', () => scale(zoom))
})()
