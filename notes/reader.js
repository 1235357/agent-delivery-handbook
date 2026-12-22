// Every link is still an ordinary anchor. The preview never replaces page navigation.
(() => {
  const graph = window.bookGraph
  const file = location.pathname.split('/').pop()
  const current = graph?.[file]
  if (!current) return
  const $ = (tag, text, parent, cls) => {
    const el = document.createElement(tag)
    if (text) el.textContent = text
    if (cls) el.className = cls
    parent?.append(el)
    return el
  }
  const link = (parent, href, title) => {
    const a = $('a', title, parent)
    a.href = href
    return a
  }
  const main = document.querySelector('main')
  // Two or three observations are enough to illustrate the change at the start of a chapter.
  // Numbers here belong to the example printed immediately above each diagram.
  const contrasts = {
    1: ['One filing', 'Reusable index', 'Many questions'],
    2: ['No support|Search finished', 'Timeout|Still unknown'],
    4: ['Net income|$5,310', 'Net income|$3,020', 'Missing|Year headings'],
    5: ['Three months|$16,599 M', 'Six months|$31,480 M'],
    6: ['48 checks passed', 'Right passage?', 'Right answer?'],
    7: ['Search file A', 'Open file B', 'Ignore A’s reply'],
    8: ['Same name', 'Changed pages', 'Rebuild index'],
    9: ['Two rows|83.69%', 'Three rows|75.84%'],
    10: ['List models|~35 ms', 'Ask a question|Timed out'],
    11: ['Top three|All private', 'Fourth result|Public price'],
    12: ['Search by words', 'Search by meaning', 'Merge visible hits'],
    13: ['Allowed|Read the brief', 'Blocked|Send a message'],
    14: ['Worker A stalls', 'B takes over', 'A returns late'],
    20: ['Before restart|101 · Packaging', 'After restart|101 · Other team'],
    22: ['9 am|Access granted', 'Noon|Access revoked', '1 pm|Check again'],
    23: ['Bridge|200 · Ready', 'Browser key|403 · Rejected'],
    25: ['Reply approved', 'Connection lost', 'Delivery unclear'],
    26: ['Approved|At noon', 'Edited|At one'],
    27: ['Test draft|Preview database', 'Test draft|Live database'],
    28: ['Model file|163.3 GB', 'Graphics card|24 GiB'],
    29: ['Long log', 'Short follow-up', 'Long history'],
    30: ['First reply|55 tokens/s', 'Next request|Which model?'],
    34: ['On the screen|Destination', 'In the manual|Source file'],
    37: ['Caller knows|15.0', 'Guide requires|15.0.90'],
    39: ['Two clicks', 'One objection', 'No warning'],
    41: ['Reader 1|B · January', 'Reader 2|A · January'],
    43: ['Soap · Bin 7|All steps correct', 'Salmon · Bin 7|Wrong recording'],
    44: ['All recordings|25,750', 'With step labels|9,986'],
    45: ['Rounded times|One winner', 'Original times|Another winner'],
    46: ['Questions|322 matches', 'Shared image|16 questions'],
    48: ['4 pm|Market closes', '5:30 pm|Earnings news'],
    50: ['Title|“novel” removed', 'Checker|Warning cleared']
  }
  const pair = contrasts[current.n]
  if(pair && !main.querySelector('.trace,.requests')) {
    const compare = pair.some(s=>s.includes('|'))
    const figure = $('div','',null,compare?'contrast':'contrast flow')
    // These repeat the same data in the lead for sighted readers.
    figure.setAttribute('aria-hidden','true')
    for(const point of pair){
      const [name,value] = point.split('|')
      const cell = $('div','',figure)
      if(value) $('small',name,cell)
      $('strong',value||name,cell)
    }
    main.querySelector('.opening').after(figure)
  }
  const list = $('details', '', null, 'rail library')
  const nav = $('details', '', null, 'rail here')
  $('summary', 'Contents', list)
  $('summary', 'Outline & links', nav)
  const left = $('nav','',list)
  const right = $('nav','',nav)
  left.setAttribute('aria-label','Book chapters')
  right.setAttribute('aria-label','Chapter outline and links')
  const page = $('div','',null,'desk')
  main.before(page)
  page.append(list,main,nav)
  const narrow = matchMedia('(max-width: 65rem)')
  function resize() {
    list.open = nav.open = !narrow.matches
  }
  resize()
  narrow.addEventListener('change',resize)
  for(const [panel,other] of [[list,nav],[nav,list]]) {
    panel.addEventListener('toggle',()=>{
      if(narrow.matches && panel.open) other.open = false
    })
    panel.addEventListener('click',e=>{
      if(narrow.matches && e.target.closest('a')?.hash && e.target.closest('a').pathname === location.pathname)
        panel.open = false
    })
  }
  const two = n => String(n).padStart(2,'0')
  const sections = new Map()
  for (const [url,entry] of Object.entries(graph)) {
    if (!sections.has(entry.part)) {
      const group = $('details','',left)
      $('summary',entry.part,group)
      group.open = entry.part === current.part
      sections.set(entry.part,group)
      group.addEventListener('toggle',()=>{
        if(group.open) for(const part of sections.values()) if(group!==part) part.open=false
      })
    }
    const item = link(sections.get(entry.part),url,entry.title)
    item.dataset.number = two(entry.n)
    if (file === url) item.setAttribute('aria-current','page')
  }
  const active = left.querySelector('[aria-current]')
  if (active) left.scrollTop = Math.max(0,active.getBoundingClientRect().top-left.getBoundingClientRect().top-left.clientHeight*.44)
  $('h2','On this page',right)
  const headings = [...main.querySelectorAll('.prose h2[id], .prose h3[id]')]
  const outline = headings.map(h=>{
    const a=link(right,'#'+encodeURIComponent(h.id),h.textContent.trim())
    if (h.tagName === 'H3') a.className = 'subheading'
    return a
  })
  const related = (label,items,back) => {
    const block = $('details','',right,'refs')
    const count = back ? items.reduce((total,f)=>total+(graph[f].context?.[file]?.length||1),0) : items.length
    $('summary',label+' · '+count,block)
    block.open=true
    for(const name of items) {
      const entry = graph[name]
      const quotes = back ? entry.context?.[file] || [''] : ['']
      quotes.forEach((mention,i)=>{
        const {quote,label} = mention || {}
        const suffix = i ? '-'+(i+1) : ''
        const target = back ? '#ref-'+current.n+suffix : ''
        const repeated = quotes.filter(item=>item.label===label).length>1
        const desc = quotes.length>1 && label ? label+(repeated?' · '+(i+1):'') : entry.title
        const a = link(block,name+target,desc)
        if (quotes.length>1) a.setAttribute('aria-label',entry.title+' — '+desc)
        a.dataset.number = two(entry.n)
        if (quote) a.dataset.quote = quote
      })
    }
  }
  related('Backlinks',current.incoming,true)
  related('Outgoing links',current.out,false)
  link(right,'https://1235357.github.io/#sky-'+current.n,'See this note in orbit ↗').className='sky-entry'
  const resolve = a => a?.origin===location.origin && a.pathname.split('/').slice(0,-1).join('/')===location.pathname.split('/').slice(0,-1).join('/') && graph[a.pathname.split('/').pop()]
  const mentions = new Map()
  for(const a of main.querySelectorAll('#thought a, .prose a[href]')) {
    const dest = resolve(a)
    if(!dest || dest===current) continue
    const count = (mentions.get(dest.n)||0)+1
    mentions.set(dest.n,count)
    const id = 'ref-'+dest.n+(count===1?'':'-'+count)
    if (!document.getElementById(id)) {
      const anchor = $('span','',null,'citation')
      anchor.id=id
      a.before(anchor)
    }
    a.classList.add('wiki')
  }
  const restore = () => {
    const fragment = location.hash.slice(1)
    if (!/^ref-\d+(?:-\d+)?$/.test(fragment)) return
    const mark = document.getElementById(fragment)
    if(!mark) return
    for(let el=mark.parentElement;el;el=el.parentElement)
      if(el.tagName==='DETAILS')el.open=true
    mark.scrollIntoView({block:'center'})
  }
  restore()
  addEventListener('hashchange',restore)
  addEventListener('load',restore,{once:true})
  let queued=false
  const update = ()=>{
    queued=false
    let pos = headings.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.32)
    if (scrollY+innerHeight>=document.documentElement.scrollHeight-4) pos=headings.length-1
    outline.forEach((a,i)=>{
      if(i===Math.max(0,pos)) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true})
  update()

  const popup = $('aside','',document.body,'peek')
  popup.id='preview'
  popup.hidden=true
  popup.setAttribute('aria-label','Note preview')
  const close = $('button','×',popup)
  close.type='button'
  close.setAttribute('aria-label','Close preview')
  const label = $('small','',popup)
  const title = $('strong','',popup)
  const snippet = $('p','',popup)
  const jump = link(popup,'','Open note →')
  let source, timer, touch=false
  const dismiss=()=>{
    clearTimeout(timer)
    source?.removeAttribute('aria-describedby')
    source=null
    popup.hidden=true
  }
  const later=()=>{ clearTimeout(timer);timer=setTimeout(dismiss,240) }
  const show=a=>{
    const entry=resolve(a)
    if(!entry || entry===current) return
    dismiss()
    source=a
    label.textContent=two(entry.n)+' / '+entry.part
    title.textContent=entry.title
    snippet.textContent=a.dataset.quote ? '“'+a.dataset.quote+'”' : entry.intro
    jump.textContent=a.dataset.quote ? 'Read this passage →' : 'Open note →'
    jump.href=a.href
    a.setAttribute('aria-describedby',popup.id)
    popup.hidden=false
    const r=a.getBoundingClientRect()
    const w=popup.offsetWidth, h=popup.offsetHeight
    const beside = a.closest('.here') && r.left > w+30
    popup.style.left=(beside ? r.left-w-8 : Math.max(10,Math.min(innerWidth-w-14,r.left)))+'px'
    popup.style.top=Math.max(8, beside ? Math.min(r.top-18,innerHeight-h-10) : r.bottom+h+16<innerHeight ? r.bottom+8 : r.top-h-8)+'px'
  }
  document.addEventListener('pointerdown',e=>{
    touch=e.pointerType==='touch'||e.pointerType==='pen'
    if(!popup.contains(e.target) && !source?.contains(e.target)) dismiss()
  },true)
  for (const a of page.querySelectorAll('a[href]')) {
    if (!resolve(a) || resolve(a)===current) continue
    a.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse')return
      clearTimeout(timer)
      timer=setTimeout(()=>show(a),235)
    })
    a.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()})
    a.addEventListener('focus',()=>{if(!touch)show(a)})
    a.addEventListener('blur',later)
    a.addEventListener('click',e=>{
      if(touch && source!==a && (a.classList.contains('wiki') || a.closest('.refs'))){
        e.preventDefault()
        show(a)
      }
    })
  }
  popup.addEventListener('pointerenter',()=>clearTimeout(timer))
  popup.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()})
  popup.addEventListener('focusin',()=>clearTimeout(timer))
  popup.addEventListener('focusout',later)
  function returnToText(){
    const original=source
    dismiss()
    if(original && document.activeElement!==original) {
      original.focus({preventScroll:true})
      dismiss()
    }
  }
  close.addEventListener('click',returnToText)
  document.addEventListener('keydown',e=>{
    touch=false
    if(e.key==='Escape' && source) returnToText()
    if(e.key==='ArrowDown' && e.altKey && source && source===document.activeElement){
      e.preventDefault()
      jump.focus()
    } else if(e.key==='Tab' && source && popup.contains(document.activeElement) &&
            (e.shiftKey ? document.activeElement===close : document.activeElement===jump)){
      returnToText()
    }
  })
  document.addEventListener('scroll',e=>{
    if (!popup.contains(e.target)) dismiss()
  },{passive:true,capture:true})
  addEventListener('resize',dismiss)
  addEventListener('pagehide',dismiss)
})()
