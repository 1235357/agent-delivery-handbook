// Reading history stays on the device. The plain HTML works without storage.
const input = document.querySelector('#q')
const note = document.querySelector('[data-note]')
const key = 'field-notes:reading'
{
  const variantKey = 'sunlit-paper-variant'
  const legacyPrefix = 'engineering-notes:'
  const variantTitle = 'Switch paper ink: Sunlit Klein / Forest Ink'
  const readVariant = () => {
    try { return localStorage.getItem(variantKey) === 'forest' ? 'forest' : 'klein' } catch { return 'klein' }
  }
  const scrubLegacy = () => {
    try { localStorage.removeItem(legacyPrefix + 'night') } catch {}
    document.documentElement.classList.remove('night')
    document.body?.classList.remove('night')
    document.documentElement.style.colorScheme = 'light'
  }
  let paperBtn = null
  let paperLbl = null
  const applyVariant = (variant, persist = false) => {
    const forest = variant === 'forest'
    scrubLegacy()
    if (forest) document.documentElement.dataset.paper = 'forest'
    else delete document.documentElement.dataset.paper
    if (persist) {
      try { localStorage.setItem(variantKey, forest ? 'forest' : 'klein') } catch {}
    }
    if (paperBtn && paperLbl) {
      paperBtn.setAttribute('aria-pressed', String(forest))
      paperBtn.setAttribute('aria-label', forest ? 'Switch paper ink to Sunlit Klein' : 'Switch paper ink to Forest Ink')
      paperBtn.title = variantTitle
      paperLbl.textContent = forest ? 'Klein' : 'Forest'
    }
  }
  if (!note) {
    const nav = document.querySelector('header.paperbar nav')
    if (nav && !nav.querySelector('.paper-variant-btn')) {
      paperBtn = document.createElement('button')
      paperBtn.type = 'button'
      paperBtn.className = 'paper-variant-btn'
      paperBtn.title = variantTitle
      const dot = document.createElement('span')
      dot.className = 'paper-variant-dot'
      dot.setAttribute('aria-hidden', 'true')
      paperLbl = document.createElement('span')
      paperLbl.className = 'paper-variant-label'
      paperBtn.append(dot, paperLbl)
      paperBtn.addEventListener('click', () => {
        applyVariant(document.documentElement.dataset.paper === 'forest' ? 'klein' : 'forest', true)
      })
      nav.append(paperBtn)
    }
  }
  applyVariant(readVariant(), false)
  addEventListener('storage', e => {
    if (!e.key || e.key === variantKey) applyVariant(readVariant(), false)
  })
}
if (input) {
  const rows = [...document.querySelectorAll('[data-search]')]
  for(const row of rows){
    const entry=window.bookGraph?.[row.querySelector('a').getAttribute('href')]
    if(entry)row.dataset.search+=' '+[entry.intro,...(entry.concept||[])].join(' ')
  }
  const parts = [...document.querySelectorAll('.contents details')]
  const openPart = () => {
    const target = document.getElementById(location.hash.slice(1))
    if (parts.includes(target)) {
      for (const part of parts) part.open = part === target
      target.scrollIntoView()
    }
  }
  addEventListener('hashchange',openPart)
  openPart()
  try {
    const last = localStorage.getItem(key)
    const found = rows.map(row => row.querySelector('a')).find(a => a.getAttribute('href') === last)
    if(found) {
      const resume = document.querySelector('#resume')
      resume.hidden=false
      resume.href = last + '?resume=1'
      resume.textContent = 'Continue · ' + found.textContent
    }
  } catch {}
  input.hidden = false
  const filter = () => {
    const search = input.value.toLowerCase().trim()
    for (const row of rows) row.hidden = !(row.textContent+' '+row.dataset.search).toLowerCase().includes(search)
    for(const part of parts) {
      part.hidden = !part.querySelector('li:not([hidden])')
      part.open = !!search
    }
    const n = rows.filter(row=>!row.hidden).length
    document.getElementById('count').textContent = search ? n ? n + ' matching chapters' : 'No match. Try another phrase.' : ''
  }
  input.addEventListener('input',filter)
  const query = new URLSearchParams(location.search)
  if (query.get('q')) {input.value=query.get('q');filter()}
}
if (note) {
  const file = location.pathname.split('/').pop()
  try {
    localStorage.setItem(key,file)
    if (!location.hash && new URLSearchParams(location.search).has('resume')) {
      const id = localStorage.getItem(key+file)
      document.getElementById(id)?.scrollIntoView()
    }
    addEventListener('pagehide',()=>{
      const headings = [...note.querySelectorAll('.prose h2[id], .prose h3[id]')]
      const last = headings.filter(h=>h.getBoundingClientRect().top<innerHeight*.3).pop()
      localStorage.setItem(key+file,last?.id||'')
    })
  } catch {}
}
