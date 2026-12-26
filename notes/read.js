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
// The contents page and the chapter rail share one search index. The
// manuscript supplies the visible labels, the anchors and the preview text.
window.bookSearch = (() => {
  const words = value => String(value || '').normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  const joined = value => words(value).replaceAll(' ','')
  const includes = (text,q) => words(text).includes(q)
  const aliases = names => names.flatMap(name => [words(name),joined(name)]).filter(Boolean)
  const match = (names,q) => names.some(name=>includes(name,q) || joined(name)===joined(q))
  function results(entry,file,raw) {
    const q = words(raw)
    if (!q) return []
    const project = [entry.project,...(entry.aliases || [])].filter(Boolean)
    const primary = match(project,q)
    const section = entry.section
    const answer = []
    const target = section && match([section.label,section.title,...section.names],q)
    if (target) {
      const hit = {hash:'#'+section.id,title:section.title,caption:section.label,
        summary:section.summary,kind:'section'}
      if (!primary) return [hit]
      answer.push(hit)
    }
    // A project name can qualify a passage, as in "Agent Continue pairing".
    const prefix = aliases(project).sort((a,b)=>b.length-a.length).find(name=>q.startsWith(name+' '))
    const term = prefix ? q.slice(prefix.length+1) : q
    const exact = entry.topics.find(topic=>words(topic)===q)
    const concept = exact ? exact===entry.concept[2] :
      words(entry.concept[0])===q || (!primary && entry.concept.slice(0,2).some(s=>includes(s,term)))
    const topic = exact || (concept ? entry.concept[2] : !primary && entry.topics.find(s=>includes(s,term)))
    const metadata = [String(entry.n).padStart(2,'0'), entry.title,entry.part,entry.intro,entry.keywords,file]
    if (!topic && !primary && !metadata.some(t=>includes(t,term))) return answer
    const hash = topic ? concept ? '#concept' : '#point-'+topic.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') : ''
    const caption = topic ? concept ? entry.concept[0] : topic : entry.project
    answer.unshift({hash,topic:topic || '',caption,concept,kind:topic ? 'topic' : primary ? 'project' : 'title'})
    return answer
  }

  function apply(link,file,entry,item,paired) {
    link.hidden=!item
    link.removeAttribute('aria-label')
    if (!item) {
      delete link.searchHit
      return
    }
    link.href=file+item.hash
    link.firstChild.textContent=item.title || entry.title
    link.dataset.topic=item.topic || ''
    link.dataset.hint=item.summary || ''
    link.dataset.gloss=item.summary ? item.caption : ''
    const label = link.lastElementChild
    label.textContent = item.concept && label.classList.contains('match-note')
      ? entry.concept[0]+' · '+entry.concept[1] : item.caption || (label.tagName==='SMALL' ? entry.part : '')
    label.hidden=!label.textContent
    if (item.kind) {
      const chapter='Chapter '+String(entry.n).padStart(2,'0')
      link.setAttribute('aria-label',[chapter,link.firstChild.textContent,label.textContent].filter(Boolean).join(' · '))
    }
    // Only public chapter keys cross a navigation. The original query stays
    // in the input, including during native Back with a retained document.
    link.searchHit = {file, kind:paired ? 'both' : item.kind, hash:item.hash}
  }

  function restore(saved) {
    const entry=window.bookGraph?.[saved?.file]
    if (!entry?.project) return
    const field=document.querySelector('#q,.lookup input')
    if (!field) return
    const current = () => [...document.querySelectorAll('.contents li:not([hidden]) a:not([hidden]),.chapter-hits a:not([hidden])')]
      .find(a=>a.searchHit?.file===saved.file && a.hash===saved.hash)
    const topic = entry.topics.find(name=>'#point-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===saved.hash)
    const text = {project:entry.project, title:entry.title, section:entry.section?.label,
      both:entry.section?.label.split(' ')[0], topic:saved.hash==='#concept' ? entry.concept[0] : topic}[saved.kind]
    if (typeof text!=='string')return
    document.querySelector('.modes button')?.click()
    if (!current()) {
      field.value=text
      field.dispatchEvent(new Event('input'))
    }
    return current()
  }
  return {results, apply, restore}
})()

if (input) {
  const rows = [...document.querySelectorAll('[data-search]')]
  const routes = rows.map(row=>{
    const link=row.querySelector('a')
    const file=link.getAttribute('href')
    const entry=window.bookGraph?.[file]
    const links=[link]
    if(entry?.section){
      const other=link.cloneNode(true)
      other.hidden=true
      other.className='section-result'
      row.append(other)
      links.push(other)
    }
    for(const a of links){
      const label=document.createElement('span')
      label.className='match-note'
      label.hidden=true
      a.append(label)
    }
    return {row,links,file,entry}
  })
  const parts = [...document.querySelectorAll('.contents details')]
  let savedParts
  const openPart = () => {
    const target = document.getElementById(location.hash.slice(1))
    if (parts.includes(target)) {
      if(input.value){
        input.value=''
        filter()
      }
      for (const part of parts) part.open = part === target
      target.scrollIntoView()
    }
  }
  addEventListener('hashchange',openPart)
  try {
    const last = localStorage.getItem(key)
    const found = rows.map(row => row.querySelector('a')).find(a => a.getAttribute('href') === last)
    if(found) {
      const resume = document.querySelector('#resume')
      resume.hidden=false
      resume.href = last + '?resume=1'
      resume.textContent = 'Continue · ' + found.firstChild.textContent
    }
  } catch {}
  input.hidden = false
  const filter = () => {
    const search = input.value.toLowerCase().trim()
    if(search && !savedParts) savedParts=new Set(parts.filter(part=>part.open))
    let additional=0
    for(const {row,links,file,entry} of routes){
      if (!entry) {
        row.hidden=!!search && !(row.textContent+' '+row.dataset.search).toLowerCase().includes(search)
        continue
      }
      const found=search ? window.bookSearch.results(entry,file,search) : []
      row.hidden=!!search && !found.length
      row.classList.toggle('paired-results',found.length>1)
      if(found.length>1) additional++
      links.forEach((a,i)=>{
        window.bookSearch.apply(a,file,entry,!search && !i ? {hash:''} : found[i],found.length>1)
        if(!search) delete a.searchHit
      })
    }
    for(const part of parts) {
      part.hidden = !part.querySelector('li:not([hidden])')
      if(savedParts) part.open = search ? !part.hidden : savedParts.has(part)
    }
    if(!search)savedParts=null
    const n = rows.filter(row=>!row.hidden).length
    document.getElementById('count').textContent = search ? n ? (additional ? (n+additional)+' results in ' : '') + n + (n===1 ? ' matching chapter' : ' matching chapters') : 'No match. Try another phrase.' : ''
  }
  openPart()
  input.addEventListener('input',filter)
  input.addEventListener('keydown',event=>{
    if(event.isComposing)return
    if(event.key==='Escape' && input.value) {
      event.preventDefault()
      input.value=''
      filter()
    } else if(event.key==='ArrowDown' && input.value) {
      event.preventDefault()
      document.querySelector('.contents li:not([hidden]) a:not([hidden])')?.focus()
    }
  })
  const query = new URLSearchParams(location.search)
  if (query.get('q')) {input.value=query.get('q');filter()}
}
if (note) {
  const file = location.pathname.split('/').pop()
  try {
    localStorage.setItem(key,file)
    if (!location.hash && new URLSearchParams(location.search).has('resume')) {
      const id = localStorage.getItem(key+file)
      // The reader constructs passage anchors after this script runs.
      addEventListener('load',()=>document.getElementById(id)?.scrollIntoView({block:'start'}),{once:true})
    }
    addEventListener('pagehide',()=>{
      const headings = [...note.querySelectorAll('.prose :is(h2,h3,.passage,figure)[id]')]
      const last = headings.filter(h=>h.getBoundingClientRect().top<innerHeight*.3).pop()
      try {localStorage.setItem(key+file,last?.id||'')} catch {}
    })
  } catch {}
}
