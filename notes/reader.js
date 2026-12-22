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
    $('summary',label+' · '+items.length,block)
    block.open=true
    for(const name of items) {
      const a = link(block,name+(back?'#ref-'+current.n:''),graph[name].title)
      a.dataset.number = two(graph[name].n)
    }
  }
  related('Backlinks',current.incoming,true)
  related('Outgoing links',current.out,false)
  link(right,'https://1235357.github.io/#sky-'+current.n,'See this note in orbit ↗').className='sky-entry'
  const resolve = a => a?.origin===location.origin && a.pathname.split('/').slice(0,-1).join('/')===location.pathname.split('/').slice(0,-1).join('/') && graph[a.pathname.split('/').pop()]
  for(const a of main.querySelectorAll('#thought a, .prose a[href]')) {
    const dest = resolve(a)
    if(!dest || dest===current) continue
    const id = 'ref-'+dest.n
    if (!document.getElementById(id)) {
      const anchor = $('span','',null,'citation')
      anchor.id=id
      a.before(anchor)
    }
    a.classList.add('wiki')
  }
  const restore = () => {
    const fragment = location.hash.slice(1)
    if (/^ref-\d+$/.test(fragment)) document.getElementById(fragment)?.scrollIntoView({block:'center'})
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
    snippet.textContent=entry.intro
    jump.href=a.href
    a.setAttribute('aria-describedby',popup.id)
    popup.hidden=false
    const r=a.getBoundingClientRect()
    const w=popup.offsetWidth, h=popup.offsetHeight
    popup.style.left=Math.max(10,Math.min(innerWidth-w-14,r.left))+'px'
    popup.style.top=Math.max(8, r.bottom+h+16<innerHeight ? r.bottom+8 : r.top-h-8)+'px'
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
      if(touch && source!==a && a.classList.contains('wiki')){
        e.preventDefault()
        show(a)
      }
    })
  }
  popup.addEventListener('pointerenter',()=>clearTimeout(timer))
  popup.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()})
  popup.addEventListener('focusin',()=>clearTimeout(timer))
  popup.addEventListener('focusout',later)
  close.addEventListener('click',dismiss)
  document.addEventListener('keydown',e=>{
    touch=false
    if(e.key==='Escape')dismiss()
  })
  document.addEventListener('scroll',e=>{
    if (!popup.contains(e.target)) dismiss()
  },{passive:true,capture:true})
  addEventListener('resize',dismiss)
  addEventListener('pagehide',dismiss)
})()
