// Remember the view in this history entry. Only controls from the local
// examples participate. Search text, URL queries and outside visits stay out.
(() => {
  const root = new URL('.', document.getElementById('reading-position').src)
  const chapter = /^notes\/[\w-]+\.html$/
  const lab = /^(?:cases|case-study|(?:payments|renders|notices|storefront|outreach|cua|governance)\/(?:index|guide|lesson|engineering-note))\.html$/
  function route(url) {
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return ''
    const page = url.pathname.slice(root.pathname.length).replace(/\/$/, '/index.html')
    return chapter.test(page) || lab.test(page) ? page : ''
  }
  const page = route(location)
  if (!page) return
  const main = document.querySelector('main')
  for (const table of main.querySelectorAll('.wide table')) {
    const headers = [...table.querySelectorAll('thead th')]
    const rows = [...table.querySelectorAll('tbody tr')]
    const frame = table.closest('.wide')
    if (headers.length < 3 || !rows.length || table.querySelector('[colspan],[rowspan]') ||
        rows.some(row => row.cells.length !== headers.length)) {
      frame.tabIndex = 0
      frame.setAttribute('role','region')
      frame.setAttribute('aria-label', table.caption?.textContent || 'Scrollable comparison')
      continue
    }
    // Preserve native table relationships, including on touch screen readers
    // that lose inferred roles when rows are stacked with CSS.
    table.classList.add('case-rows')
    table.setAttribute('role','table')
    for (const group of table.querySelectorAll('thead,tbody')) group.setAttribute('role','rowgroup')
    for (const row of table.rows) row.setAttribute('role','row')
    for (const th of headers) {
      th.scope = 'col'
      th.setAttribute('role','columnheader')
    }
    for (const row of rows) [...row.cells].forEach((cell,i) => {
      const label = document.createElement('span')
      label.className = 'field-name'
      label.setAttribute('aria-hidden','true')
      label.textContent = headers[i].textContent.trim()
      cell.prepend(label)
      if (cell.tagName === 'TH') cell.scope = 'row'
      cell.setAttribute('role',cell.tagName === 'TH' ? 'rowheader' : 'cell')
    })
  }
  const key = 'engineering-notes:next'
  const entry = history.state?.reading
  const prior = entry?.page === page ? entry : null
  const picker = main.querySelector('select#preset,select#select')
  const range = main.querySelector('input#refund[type=range]')
  const buttons = [...main.querySelectorAll(
    '.experiment .switch button, .neighbourhood button, .pick button[data-view], ' +
    '#choices button, #stage button, button#nom, button#match, button[aria-pressed]'
  )]
  const panels = [...main.querySelectorAll('details')]
  const tables = [...main.querySelectorAll('.adaptive-table')]
  const identifiers = buttons.map(button => [button.id, button.textContent.trim(),
    // 'past' is a timeline marker, not an identifier for a replay step.
    ...Object.entries(button.dataset).filter(([key])=>key !== 'past').flat()].join('|'))
  const checked = elements => elements.flatMap((el,i) => el ? [i] : [])
  const getView = () => ({
    picked: picker?.value,
    refund: range?.value,
    selected: identifiers.filter((_,i) => buttons[i].getAttribute('aria-pressed') === 'true'),
    expanded: checked(panels.map(el => el.open)),
    columns: checked(tables.map(el => el.classList.contains('compare')))
  })
  let restoring = false
  function applyView(view) {
    if (!view || !Array.isArray(view.selected) || !Array.isArray(view.expanded) || !Array.isArray(view.columns)) return
    restoring = true
    if (picker && view.picked !== 'custom' && [...picker.options].some(o => o.value === view.picked)) {
      picker.value = view.picked
      picker.dispatchEvent(new Event('change'))
    }
    if (range && Number.isFinite(Number(view.refund))) {
      range.value = view.refund
      range.dispatchEvent(new Event('input'))
    }
    const saved = new Set(view.selected || [])
    buttons.forEach((button,i) => {
      if (saved.has(identifiers[i]) && button.getAttribute('aria-pressed') !== 'true') button.click()
    })
    panels.forEach((el,i) => {
      const fallback = el.matches('.diagram-reading') && el.closest('figure')?.querySelector('.missing-image')
      el.open = Boolean(fallback || view.expanded.includes(i))
    })
    tables.forEach((el,i) => {
      if (!!view.columns?.includes(i) !== el.classList.contains('compare')) el.querySelector('button.table-layout')?.click()
    })
    restoring = false
  }
  function readNext() {
    try {
      const raw = sessionStorage.getItem(key)
      sessionStorage.removeItem(key)
      const path = raw && JSON.parse(raw)
      if (path && path.to === page && path.from !== page && Date.now() - path.time < 30000 &&
          (chapter.test(path.from) || lab.test(path.from)) &&
          (!document.referrer || route(new URL(document.referrer)) === path.from)) return path
    } catch {}
  }
  const next = readNext()
  const arriving = next?.returning ? null : (next || prior?.arriving)
  const resume = next?.returning ? next : prior
  applyView(resume?.view)
  function save(position) {
    try {
      history.replaceState({...history.state, reading: {
        page, arriving, view:getView(), position, fragment:location.hash
      }}, '')
    } catch {}
  }
  // A reload before the first click still needs the original return link.
  if (next && !next.returning) save()
  function handoff(data) {
    try { sessionStorage.setItem(key,JSON.stringify({...data,time:Date.now()})) } catch {}
  }
  const plainClick = e => !e.defaultPrevented && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
  const references = () => [...main.querySelectorAll('a[href]:not(.reading-return)')]
  function positionOf(anchor) {
    const origin = anchor?.classList.contains('peek-jump') ? document.getElementById(anchor.dataset.origin)?.nextElementSibling : anchor
    const mark = origin?.previousElementSibling
    return {
      y:Math.round(scrollY),
      index:references().indexOf(origin),
      // A search link can live in the outer rail or its keyboard preview.
      // Save only the public chapter, result kind and passage fragment.
      book:anchor?.searchHit,
      citation:mark?.matches('.citation') ? mark.id : undefined,
      top:origin && main.contains(origin) ? Math.round(origin.getBoundingClientRect().top) : undefined
    }
  }
  // A keyboard user can follow a preview and return to the exact occurrence.
  // The ordinary href still works in another tab and without history support.
  if (arriving && (chapter.test(arriving.from) || lab.test(arriving.from)) &&
      page !== 'notes/index.html' && !(arriving.from === 'cases.html' && lab.test(page))) {
    const link = document.createElement('a')
    link.className = 'reading-return'
    const ref = arriving.position?.citation
    link.href = new URL(arriving.from + (/^ref-\d+(?:-\d+)?$/.test(ref) ? '#' + ref : ''), root)
    const here = main.querySelector('.opening small')
    link.textContent = '← ' + (arriving.label || 'Return to reading')
    if (here) here.prepend(link)
    else main.prepend(link)
    link.addEventListener('click', e => {
      if (!plainClick(e)) return
      const nav = window.navigation
      const prev = nav?.entries?.()[nav.currentEntry?.index - 1]
      if (prev?.url && route(new URL(prev.url)) === arriving.from && nav.canGoBack) {
        e.preventDefault()
        history.back()
      } else {
        handoff({to:arriving.from,from:page,returning:true,position:arriving.position,view:arriving.view})
      }
    })
  }
  const label = () => {
    const number = main.querySelector('[data-note]')?.dataset.note
    if (number) return 'Back to chapter ' + String(number).padStart(2,'0')
    if (page === 'notes/index.html') return 'Back to contents'
    if (page === 'cases.html') return 'Back to the seven cases'
    return page.endsWith('/index.html') ? 'Back to the simulation' : 'Back to the guide'
  }
  const remember = () => { if (!restoring) save() }
  main.addEventListener('change', remember)
  range?.addEventListener('input', remember)
  main.addEventListener('click', e => {
    if (!restoring && e.target.closest('button,summary')) queueMicrotask(remember)
  })
  document.addEventListener('click',e=>{
    const a = e.target.closest('a[href]')
    if (!plainClick(e) || !a || a.target || a.hasAttribute('download') || a.classList.contains('reading-return')) return
    const to = route(a)
    if (to === page) return
    const position = positionOf(a)
    save(position)
    if (!to) return
    // The authored link from a guide back to its simulation resumes the same view.
    if (to === arriving?.from && !a.hash && (lab.test(to) || to==='notes/index.html')) {
      handoff({to,from:page,returning:true,position:arriving.position,view:arriving.view})
    } else if ((a.searchHit || a.matches('.wiki,.peek-jump,.refs a,.paperbar a,main a')) && !a.closest('.turn') && to !== 'notes/index.html') {
      handoff({to,from:page,label:label(),position,view:getView()})
    }
  })
  function restorePosition(position) {
    if (!position || !Number.isFinite(position.y)) return
    const ref = document.getElementById(position.citation)
    const hit = position.book && window.bookSearch?.restore(position.book)
    const origin = hit || ref?.nextElementSibling || references()[position.index]
    if (origin) {
      for (let el=origin.parentElement;el;el=el.parentElement) if (el.tagName === 'DETAILS') el.open=true
      const focus = hit || origin.closest('p,li,figcaption,td') || origin
      if (!focus.hasAttribute('tabindex') && focus !== origin) focus.tabIndex = -1
      if (hit) hit.dataset.restoring='true'
      focus.focus({preventScroll:true})
      if (hit) {
        delete hit.dataset.restoring
        hit.scrollIntoView({block:'nearest'})
      }
    }
    const target = origin?.getClientRects().length && Number.isFinite(position.top)
      ? scrollY + origin.getBoundingClientRect().top - position.top : position.y
    scrollTo({top:Math.max(0,target),behavior:'instant'})
  }
  addEventListener('pageshow', e => {
    const state = e.persisted ? history.state?.reading : resume
    if (!state || (!state.returning && state.fragment !== location.hash)) return
    if (!e.persisted && (picker || range)) applyView(state.view)
    restorePosition(state.position)
    if (state.returning) save(state.position)
  })
})()
