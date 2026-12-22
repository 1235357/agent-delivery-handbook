// Reading history stays on the device. The plain HTML works without storage.
const input = document.querySelector('#q')
const note = document.querySelector('[data-note]')
const key = 'field-notes:reading'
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
