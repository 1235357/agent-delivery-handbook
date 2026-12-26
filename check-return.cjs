// Run with the same external jsdom as check-reader.cjs. Each page has its own
// document, navigation state and URL. No HTTP server or network access is used.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {JSDOM,VirtualConsole} = require('jsdom')
const base = new URL('https://example.test/agent-delivery-handbook/')
const text = element => element?.textContent.replace(/\s+/g,' ').trim()
// These controls have explicit labels or plain text. Check both before and
// after each change. A browser and an actual screen reader are separate checks.
function label(el) {
  const id = el.getAttribute('aria-labelledby')
  if (id) return id.split(/\s+/).map(s=>text(el.ownerDocument.getElementById(s))).join(' ')
  if (el.hasAttribute('aria-label')) return el.getAttribute('aria-label')
  if (el.labels?.length) return text(el.labels[0])
  const copy=el.cloneNode(true)
  for(const hidden of copy.querySelectorAll('[aria-hidden=true]')) hidden.remove()
  return text(copy)
}
const ticket = 'engineering-notes:next'
const read = url => fs.readFileSync(path.join(__dirname, url.pathname.slice(base.pathname.length)), 'utf8')
const graph = JSON.parse(read(new URL('notes/network.js',base)).split(' = ').slice(1).join(' = '))
const chapter = n => 'notes/' + Object.keys(graph).find(key=>graph[key].n===n)
function load(page, {state, handoff, denied=false, narrow=false, referrer, historyNavigation}={}) {
  const url = new URL(page,base)
  assert.equal(url.origin,base.origin)
  assert.ok(url.pathname.startsWith(base.pathname))
  const errors = []
  const vc = new VirtualConsole()
  vc.on('jsdomError',err=>errors.push(String(err.detail || err)))
  const dom = new JSDOM(read(url),{url,referrer,runScripts:'outside-only',virtualConsole:vc})
  const w = dom.window
  const d = w.document
  const get = selector => d.querySelector(selector)
  const all = selector => [...d.querySelectorAll(selector)]
  w.HTMLElement.prototype.scrollIntoView = function(){w.mark=this}
  w.scrollTo = ({top})=>{w.scrollY=top}
  w.ResizeObserver = class {observe(){} disconnect(){}}
  w.matchMedia = query=>({matches:narrow && /max-width/.test(query),addEventListener(){}})
  w.requestAnimationFrame = fn=>{fn(0);return 1}
  w.cancelAnimationFrame = ()=>{}
  if (state) w.history.replaceState(state,'')
  if (historyNavigation) w.navigation=historyNavigation
  if (handoff) w.sessionStorage.setItem(ticket,handoff)
  if (denied) for (const key of ['sessionStorage','localStorage']) Object.defineProperty(w,key,{
    get(){throw new w.DOMException('Storage disabled','SecurityError')}
  })
  for (const script of all('script:not([type]),script[type="text/javascript"]').sort((a,b)=>a.defer-b.defer)) {
    if (script.src) {
      const src = new URL(script.src)
      assert.ok(src.href.startsWith(base.href))
      w.eval(read(src))
    } else w.eval(script.textContent)
  }
  w.dispatchEvent(new w.Event('pageshow'))
  // Disable jsdom's synthetic navigation only after the reader handles a click.
  w.addEventListener('click',e=>{if (e.target.closest('a[href]')) e.preventDefault()})
  const close=()=>{w.close();assert.deepEqual(errors,[],page)}
  function follow(a) {
    const href=a.href
    a.click()
    return load(href,{handoff:w.sessionStorage.getItem(ticket),referrer:url.href,narrow})
  }
  const refresh=()=>load(w.location.href,{state:w.history.state,narrow})
  const press=(el,name)=>{
    assert.ok(el, name || 'missing control')
    if (name) assert.equal(label(el),name,page)
    const before=label(el)
    const y=w.scrollY
    el.focus({preventScroll:true})
    assert.equal(d.activeElement,el,page+' focused control')
    el.click()
    assert.equal(w.scrollY,y,page+' retained reading position')
    assert.equal(d.activeElement,el,page+' retained focus')
    assert.equal(label(el),before,page+' stable label')
    assert.equal(el.getAttribute('aria-pressed'),'true',page+' selected control')
  }
  return {w,d,get,all,close,follow,refresh,press}
}

// Three consecutive changes per example, including the round trip to the
// original option. Each switch has a name and announces a specific result.
for (const [number,terms] of [
  [1, ['130,497','60,922']], [4,['missing','millions of dollars']],
  [9, ['83.69%','75.84%']], [12,['one result','no results','again']],
  [41,['January draft','votes split']], [45,['1/7','1/4','below half']]
]) {
  const t=load(chapter(number))
  const controls=t.all('.experiment .switch button')
  const output=t.get('.experiment output')
  assert.equal(controls.length,terms.length)
  assert.ok(label(t.get('.experiment .switch')))
  const name=label(output)
  assert.ok(output.hasAttribute('aria-label') && name)
  assert.equal(output.getAttribute('aria-live'),'polite')
  t.w.scrollY=751
  for (const i of [0,1,terms.length-1,0,1]) {
    t.press(controls[i])
    assert.equal(t.all('.experiment [aria-pressed=true]').length,1)
    assert.equal(t.get('.experiment').dataset.view,String(i))
    assert.equal(label(output),name)
    assert.ok(text(output).includes(terms[i]),chapter(number)+' '+text(output))
    if (number===41) {
      assert.deepEqual(t.all('.tickets [aria-current=true]').map(text),i?['ASummer','AJanuary']:['BJanuary','AJanuary'])
    }
  }
  const link=t.get('#thought a.wiki')
  link.focus()
  const jump=t.get('.peek-jump')
  assert.equal(link.getAttribute('aria-expanded'),'true')
  assert.equal(link.getAttribute('aria-controls'),'preview')
  assert.equal(jump.href,link.href)
  if(number===1) {
    assert.match(text(t.get('.peek-title')),/a second question/)
    assert.match(text(t.get('.peek-snippet')),/year changes/)
  }
  const to=t.follow(jump)
  if(link.hash) assert.ok(to.w.mark,chapter(number)+' missing target')
  const back=to.get('a.reading-return')
  assert.equal(text(back),'← Back to chapter '+String(number).padStart(2,'0'))
  assert.equal(back.hash,'#'+link.previousElementSibling.id)
  const returned=to.follow(back)
  assert.equal(returned.d.activeElement.id,'thought')
  assert.equal(returned.w.scrollY,751)
  assert.equal(returned.get('.experiment').dataset.view,'1')
  assert.equal(text(returned.get('.experiment output')),text(output))
  assert.equal(returned.get('#preview').hidden,true)
  returned.close()
  to.close()
  t.close()
}

{
  const t=load('notes/index.html#part-2')
  const q=t.get('#q')
  q.value='Waiting for a slot'
  q.dispatchEvent(new t.w.Event('input'))
  q.dispatchEvent(new t.w.KeyboardEvent('keydown',{key:'ArrowDown'}))
  const a=t.d.activeElement
  assert.equal(a.href,new URL(chapter(31)+'#concept',base).href)
  assert.match(text(a),/Admission time/)
  const found=t.follow(a)
  assert.equal(found.d.activeElement.id,'concept')
  assert.ok(!t.w.sessionStorage.getItem(ticket).includes(q.value))
  const back=found.follow(found.get('.reading-return'))
  assert.equal(back.d.activeElement.closest('li').querySelector('a').pathname,a.pathname)
  assert.ok(back.d.activeElement.closest('details').open)
  q.dispatchEvent(new t.w.KeyboardEvent('keydown',{key:'Escape'}))
  assert.equal(q.value,'')
  assert.equal(t.all('.contents li:not([hidden])').length,51)
  assert.ok(t.get('#part-2').open)
  back.close()
  found.close()
  t.close()
}

{
  const t=load(chapter(43))
  const images=t.all('.diagram-scroll-frame img')
  assert.ok(images.length)
  for(const img of images){
    img.dispatchEvent(new t.w.Event('error'))
    const fig=img.closest('figure')
    const transcript=fig.querySelector('details.diagram-reading')
    assert.ok(transcript?.open)
    assert.ok(fig.querySelector('.diagram-scroll-frame.missing-image'))
    assert.ok(text(transcript).length>60)
    assert.match(text(transcript.querySelector('summary')),/Image unavailable/)
  }
  t.close()
}

// Two distinct histories can look identical after a restart. The landing
// page must carry both the chosen case and step into the full replay.
for (const [b,key,calls,end] of [
  ['Before the call','before_call',0,'Unknown'],['After the call','lost_reply',1,'Receipt verified']
]) {
  const t=load('cases.html')
  t.w.scrollY=43
  t.press(t.get('[data-view="'+key+'"]'),b)
  const link=t.get('#trace-notice')
  assert.equal(new URL(link.href).searchParams.get('case'),key)
  assert.equal(Number(text(t.get('#calls'))),calls)
  const replay=t.follow(link)
  const stage=()=>replay.get('#stage button[aria-pressed=true]')
  assert.equal(label(stage()),'Restart')
  assert.equal(text(replay.get('#group')),'Unknown')
  assert.equal(Number(text(replay.get('#groupCount'))),calls)
  for(const i of [3,4,5]){
    replay.press(replay.all('#stage button')[i])
    assert.equal(label(stage()),['Reserve','Confirm','Reconcile'][i-3])
    assert.ok(text(replay.get('#replay-status')).includes(label(stage())))
  }
  assert.equal(text(replay.get('#group')),end)
  const guide=replay.follow(replay.get('main a[href="engineering-note.html"]'))
  const fromGuide=guide.follow(guide.get('.reading-return'))
  assert.equal(text(fromGuide.get('#replay-status')),text(replay.get('#replay-status')))
  const back=replay.follow(replay.get('a[href="../cases.html"]'))
  assert.equal(label(back.get('.pick [aria-pressed=true]')),b)
  assert.equal(back.w.scrollY,43)
  for(const doc of [back,fromGuide,guide,replay,t]) doc.close()
}

{
  const t=load('payments/index.html')
  const refund=t.get('#refund')
  t.press(t.get('#match'),'Check payments')
  assert.equal(text(t.get('#total')),'120.00')
  assert.equal(label(t.get('#total')),'To reconcile')
  for(const [amount,margin] of [[0,'35.00'],[120,'-73.00'],[20,'17.00'],[0,'35.00']]){
    refund.focus()
    refund.value=String(amount)
    refund.dispatchEvent(new t.w.Event('input',{bubbles:true}))
    assert.equal(label(refund),'Refund on the fifth order')
    assert.equal(refund.getAttribute('aria-valuetext'),amount+'.00 refunded')
    assert.equal(text(t.get('#margin')),margin)
    assert.equal(label(t.get('#margin')),'Contribution')
    assert.equal(t.d.activeElement,refund)
  }
  const guide=t.follow(t.get('main a[href="guide.html"]'))
  const back=guide.follow(guide.get('.reading-return'))
  assert.equal(back.get('#refund').value,'0')
  assert.equal(text(back.get('#margin')),'35.00')
  assert.equal(label(back.get('#total')),'To reconcile')
  back.close()
  guide.close()
  t.close()
}

{
  const t=load('renders/index.html')
  const selected=t.get('#select')
  for(const [value,result] of [['caption','Review the change'],['channel','Review the change'],['partial','Wait for output']]){
    t.get('#next').focus()
    t.get('#next').click()
    assert.equal(t.d.activeElement,t.get('#next'))
    assert.equal(selected.value,value)
    assert.equal(label(selected),'Change the handoff')
    assert.equal(text(t.get('#decision')),result)
  }
  selected.dispatchEvent(new t.w.Event('change',{bubbles:true}))
  const reload=t.refresh()
  assert.equal(reload.get('#select').value,'partial')
  assert.equal(text(reload.get('#decision')),'Wait for output')
  reload.close()
  t.close()
}

for(const dir of ['cua','storefront','outreach','governance']){
  const t=load(dir+'/index.html')
  const menu=t.get('#preset')
  const select=i=>{
    menu.focus()
    menu.selectedIndex=i
    menu.dispatchEvent(new t.w.Event('change',{bubbles:true}))
    assert.equal(t.d.activeElement,menu)
    assert.equal(label(menu),'Scenario')
    assert.equal(text(menu.selectedOptions[0]),text(t.get('#selection-name')))
  }
  const view=doc=>[doc.get('#preset').value,text(doc.get('#verdict-title')),
    text(doc.get('#raw-json')),...doc.all('main button[aria-pressed=true]').map(label)]
  const start=view(t)
  select(0)
  const first=view(t)
  assert.notEqual(first[1],start[1])
  select(1)
  assert.notDeepEqual(view(t),first)
  select(0)
  assert.deepEqual(view(t),first)
  for(const group of t.all('main [role=group]').slice(0,2)){
    assert.ok(label(group))
    const b=group.querySelector('button[aria-pressed=false]')
    if(!b)continue
    t.press(b)
    assert.equal(group.querySelectorAll('button[aria-pressed=true]').length,1)
  }
  const current=view(t)
  assert.notDeepEqual(current,first)
  const guide=t.follow(t.get('main a[href="guide.html"]'))
  assert.ok(guide.all('.case-rows').length>0)
  for(const cell of guide.all('.case-rows tbody td')){
    const title=cell.closest('table').tHead.rows[0].cells[cell.cellIndex]
    assert.equal(text(cell.querySelector('.field-name')),text(title))
    assert.equal(title.scope,'col')
  }
  const back=guide.follow(guide.get('.reading-return'))
  assert.deepEqual(view(back),current,dir+' exact controls and result after return')
  const reload=back.refresh()
  assert.deepEqual(view(reload),current,dir+' exact controls and result after reload')
  for(const doc of [reload,back,guide,t]) doc.close()
}

{
  const forged=JSON.stringify({from:'//example.invalid/path',to:chapter(9),time:Date.now()})
  const t=load(chapter(9),{handoff:forged})
  assert.equal(t.get('.reading-return'),null)
  t.close()
  const disabled=load(chapter(9),{denied:true,narrow:true})
  disabled.press(disabled.all('.experiment button')[1])
  assert.match(text(disabled.get('.experiment output')),/75.84%/)
  disabled.get('#thought a.wiki').click()
  assert.ok(disabled.w.history.state.reading)
  disabled.close()
}
// Simulate the native Back branch alongside the explicit-link return above.
{
  const from=chapter(9), next=chapter(5)
  const a=load(from)
  a.w.scrollY=845
  a.press(a.all('.experiment button')[1])
  const link=a.get('#thought .wiki')
  link.focus()
  a.get('.peek-jump').click()
  const source=new URL(from,base).href
  const b=load(next,{handoff:a.w.sessionStorage.getItem(ticket),referrer:source,historyNavigation:{
    currentEntry:{index:1},entries(){return [{url:source},{url:new URL(next,base).href}]},canGoBack:true
  }})
  let backs=0
  b.w.history.back=()=>backs++
  b.get('.reading-return').click()
  assert.equal(backs,1)
  assert.equal(b.w.sessionStorage.getItem(ticket),null)
  a.w.scrollY=0
  a.w.dispatchEvent(new a.w.PageTransitionEvent('pageshow',{persisted:true}))
  assert.equal(a.w.scrollY,845)
  assert.equal(a.d.activeElement.id,'thought')
  assert.equal(a.get('.experiment').dataset.view,'1')
  b.close();a.close()
}
let tables=0, rows=0, cells=0
for (const file of ['case-study.html','notices/guide.html','notices/engineering-note.html','payments/lesson.html','cua/guide.html','outreach/guide.html','governance/guide.html','storefront/guide.html']) {
 const doc=load(file,{narrow:true})
 for (const t of doc.all('table')) {
   assert.equal(t.getAttribute('role'),'table',file)
   tables++
   for(const row of t.tBodies[0].rows){
     rows++
     for (const cell of row.cells) {
       cells++
       assert.equal(text(cell.querySelector('.field-name')),text(t.tHead.rows[0].cells[cell.cellIndex]))
     }
   }
 }
 doc.close()
}
console.log('Simulated navigation history, pageshow, and all lab table labels passed.',{tables,rows,cells})
console.log('Verified six chapter examples, previews, return position, search, diagram fallback and seven offline simulations.')

// Projects can span several chapters. Chapter 30 also contains a second
// independent project with a permanent, authored heading.
const trace='#worked-trace-frozen-qwen25-3b-0-7-7-7'
const lookupTests = [
  ['Agent Continue',[21,22,23,24]],
  ['AgentContinue',[21,22,23,24]],
  ['agent-continue',[21,22,23,24]],
  ['We Flow',[11,12,13,14,15,16,17,18,19,20]],
  ['WeFlow-Harness',[11,12,13,14,15,16,17,18,19,20]],
  ['Forge',[17,32,34,35,36,37]],
  ['Forge × Zebra',[34,35,36,37]],
  ['CS496',[37,38]],
  ['Qwen Tool Controller',[30]],
  ['Qwen2.5-3B Tool-Call Controller',[30]],
  ['QwenToolCallController',[30]],
  ['Qwen Tool',[30]],
  ['Qwen2.5',[30]],
  ['Qwen2.5-3B',[30]],
  ['Qwen 2.5',[30]],
  ['Tool-Call Controller',[30]],
  ['CS 461',[30]],
  ['cs461',[30]],
  ['Qwen',[30,30]],
  ['Queue delay',[30]],
  ['Unrelated text with no matches',[]],
]
const runSearch=(t,raw)=>{
  const q=t.get('#q,.lookup input')
  q.value=raw
  q.dispatchEvent(new t.w.Event('input'))
  return t.all('.contents li:not([hidden]) a:not([hidden]),.chapter-hits a:not([hidden])')
}
for (const page of ['notes/index.html#part-3',chapter(21)]) {
  const t=load(page,{narrow:true})
  const q=t.get('#q,.lookup input')
  const rail=t.get('.rail.library')
  if (rail) rail.open=true
  q.focus()
  const initialName=label(q)
  assert.match(initialName,/projects/)
  for (const [raw,numbers] of lookupTests) {
    const links=runSearch(t,raw)
    assert.equal(t.d.activeElement,q)
    assert.equal(label(q),initialName)
    assert.deepEqual(links.map(a=>graph[a.pathname.split('/').pop()].n),numbers,page+' '+raw)
    for (const [i,a] of links.entries()) {
      assert.ok(label(a).startsWith('Chapter '+String(numbers[i]).padStart(2,'0')+' · '))
    }
    if(numbers.length===1 && numbers[0]===30) {
      assert.equal(links[0].hash,raw==='Queue delay'?'#concept':trace,page+' '+raw)
      if(links[0].hash===trace)assert.match(label(links[0]),/Qwen Tool-Call Controller.*CS 461/)
    }
    if (raw==='Qwen') {
      assert.deepEqual(links.map(a=>a.hash),['',trace])
      assert.match(label(links[0]),/standby/)
      assert.match(label(links[1]),/One cost per item or per order/)
      assert.match(text(t.get('#count,.lookup [role=status]')), /2 results in 1/)
    }
    if (!numbers.length) assert.match(text(t.get('#count,.lookup [role=status]')), /No match/)
  }
  if (rail) {
    const before=runSearch(t,'Qwen')[1]
    before.focus()
    assert.equal(t.get('.peek-jump').hash,trace)
    q.focus()
    const after=runSearch(t,'Agent Continue')
    assert.ok(t.get('#preview').hidden)
    q.dispatchEvent(new t.w.KeyboardEvent('keydown',{key:'ArrowDown'}))
    assert.equal(t.d.activeElement,after[0])
    assert.notEqual(t.get('.peek-jump').hash,trace)
    assert.match(label(t.d.activeElement),/Agent Continue/)
    q.focus()
  }
  q.dispatchEvent(new t.w.KeyboardEvent('keydown',{key:'Escape'}))
  assert.equal(q.value,'')
  assert.equal(t.all(rail?'.chapter-list a':'.contents li:not([hidden]) a:not([hidden])').length,51)
  t.close()
}
for (const [page,preview,query] of [
  ['notes/index.html#part-4',false,'Qwen'],
  [chapter(21),false,'CS461'],
  [chapter(23),true,'Qwen'],
  [chapter(21),true,'Tool-Call Controller'],
]) {
  const t=load(page,{narrow:true})
  const rail=t.get('.rail.library')
  if (rail) rail.open=true
  t.w.scrollY=842
  const links=runSearch(t,query)
  const result=links.at(-1)
  assert.equal(result.hash,trace)
  result.focus()
  if (rail) {
    assert.ok(!t.get('#preview').hidden)
    assert.match(text(t.get('.peek-title')), /Qwen Tool-Call Controller/)
    assert.match(text(t.get('.peek-snippet')), /CS 461.*Python tools/)
    assert.doesNotMatch(text(t.get('.peek-snippet')), /55 tokens/)
    assert.equal(t.get('.peek-jump').hash,trace)
  }
  const found=t.follow(preview?t.get('.peek-jump'):result)
  assert.equal(found.w.location.hash,trace)
  assert.equal(found.d.activeElement.id,trace.slice(1))
  assert.match(text(found.d.activeElement), /One cost per item or per order/)
  const cases=found.all('.orbit-planet')
  assert.equal(cases.length,2)
  assert.equal(cases[0].pathname,'/projects/heterogeneous-systems.html')
  assert.equal(cases[1].href,'https://1235357.github.io/projects/qwen-tool-call-controller.html')
  assert.match(label(cases[1]),/Qwen Tool-Call Controller/)
  const refresh=found.refresh()
  assert.equal(refresh.d.activeElement.id,trace.slice(1))
  assert.equal(refresh.w.location.hash,trace)
  const saved=JSON.parse(t.w.sessionStorage.getItem(ticket)).position.book
  assert.deepEqual(Object.keys(saved).sort(),['file','hash','kind'])
  assert.equal(saved.hash,trace)
  const back=refresh.follow(refresh.get('.reading-return'))
  assert.equal(back.w.scrollY,842)
  assert.equal(back.d.activeElement.hash,trace)
  assert.match(label(back.d.activeElement),/Qwen Tool-Call Controller/)
  assert.equal(back.get('.rail.library,.contents li.paired-results a')?.hidden,false)
  if(rail) {
    assert.ok(back.get('.rail.library').open)
    assert.ok(back.get('#preview').hidden)
    assert.equal(back.get('.modes button').getAttribute('aria-pressed'),'true')
  }
  const again=back.refresh()
  assert.equal(again.d.activeElement.hash,trace)
  assert.equal(again.w.scrollY,842)
  for (const doc of [again,back,refresh,found,t]) doc.close()
}
console.log('Checked %d project and concept queries on both surfaces plus four return and reload sequences.',lookupTests.length)
