// DOM regression test. Install jsdom@26.1.0 outside the published tree and
// point NODE_PATH at that node_modules directory, then run node check-reader.cjs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')

const read = name => fs.readFileSync(path.join(__dirname, 'notes', name), 'utf8')
const network = read('network.js')
const reader = read('reader.js')
const chapters = JSON.parse(read('concepts.json'))
let checked = 0
let citations = 0
let links = 0
let passages = 0
let related = 0
let matched = 0
let figures = 0
let tables = 0
let legacyBookmarks = 0
let figureBookmarks = 0
const savedLinks = {
  'qwen-serving-cutover.html': ['point-a-column-of-prices', 'point-one-book-and-three'],
  'blog-strata-06-serving-identity.html': ['follow-the-request-from-name-to-result', '1-visual-contrast-planned-vs-receipt-bound-accounting'],
  'blog-newspulse-cs310.html': ['newspulse-walkforward-window-figure', 'newspulse-walkforward-window-figure'],
  'blog-universal-email-mcp.html': ['dual-transport-router-map-pillar-5-series-navigation', 'email-mcp-9stdio-27cloud-figure'],
  'blog-academic-writing-skill.html': ['1-architecture-four-zero-dependency-diagnostic-passes-before-revision', 'change-one-word'],
  'blog-ac-02-security-relay.html': ['quick-unseen-self-check', 'point-following-a-refusal'],
  'blog-zebra-02-versioned-triage.html': ['which-edition-answers-the-ticket', 'point-why-the-manual-looks-empty'],
  'blog-cs496-evidence-agent.html': ['2-worked-execution-trace-three-inputs-three-distinct-gate-decisions', 'three-valued-gate-unknown-unmet-and-met'],
}
{
  const {window}=new JSDOM(read('index.html'),{url:'https://example.test/notes/index.html#part-2', runScripts:'outside-only'})
  try{
    window.HTMLElement.prototype.scrollIntoView=()=>{}
    window.eval(network)
    window.eval(read('read.js'))
    const {document}=window
    const input=document.querySelector('#q')
    const query=s=>{input.value=s;input.dispatchEvent(new window.Event('input'))}
    const part=n=>document.querySelector('#part-'+n)
    assert.ok(part(2).open)
    query('not-an-index-entry')
    assert.ok(part(2).hidden)
    query('')
    assert.ok(!part(2).hidden && part(2).open)
    query('not-an-index-entry')
    window.history.replaceState(null,'','#part-1')
    window.dispatchEvent(new window.Event('hashchange'))
    assert.ok(!input.value && !part(1).hidden && part(1).open && !part(2).open)
  } finally {window.close()}
}
for (const file of fs.readdirSync(path.join(__dirname, 'notes'))) {
  if (!file.endsWith('.html') || file === 'index.html') continue
  const saved = savedLinks[file]
  const { window } = new JSDOM(read(file), {
    url: 'https://example.test/notes/' + file + (saved ? '#' + saved[0] : ''),
    runScripts: 'outside-only'
  })
  try {
    const { document } = window
    window.ResizeObserver = class { observe() {} }
    const media={matches:false, addEventListener(){}}
    window.matchMedia=()=>media
    // Collect the authored aliases before the reader creates citation spans.
    const aliases = [...document.querySelectorAll('.prose span[id]:empty, .prose a[id]:empty')]
    let scrolled
    window.HTMLElement.prototype.scrollIntoView = function(options) { scrolled = { target: this, block: options?.block } }
    window.eval(network)
    window.eval(read('read.js'))
    window.eval(reader)
    const checkBookmark = (id, expected) => {
      const key = file + '#' + id
      assert.equal(window.location.hash, '#' + id, key)
      assert.ok(document.getElementById(id), key)
      const focused = document.activeElement
      if (expected) assert.equal(focused.id, expected, key)
      assert.ok(focused.matches('.prose :is(h2,h3,figure,.passage,.reading-table,.math-formula)'), key)
      assert.ok(scrolled?.target === focused && scrolled.block === 'start', key)
    }
    if (saved) {
      checkBookmark(...saved)
      scrolled = null
      window.dispatchEvent(new window.Event('load'))
      checkBookmark(...saved)
    }
    for(const pre of document.querySelectorAll('pre > code')){
      const code=pre.textContent.trim()
      const lines=code.split(/\r?\n/).length
      if(lines>4)assert.ok(/\S[^\n]*\n[^\n]*\S/.test(code),file+' has doubled line breaks')
      const drawer=pre.closest('details.listing')
      if(drawer)assert.ok(drawer.querySelector('summary').textContent.endsWith(' · '+lines+(lines===1?' line':' lines')))
    }
    if(file==='blog-zebra-02-versioned-triage.html'){
      const article = document.querySelector('article')
      assert.ok(article.querySelector('a[href="https://1235357.github.io/#forge-docs"]'))
      assert.ok(article.querySelector('a[href="https://1235357.github.io/projects/zebra-techdocs.html#case-state-1"]'))
      assert.ok(!article.textContent.includes('15.0.90'), 'The sample minimum does not establish OCR support')
      const sources = [...article.querySelectorAll('tbody th[scope=row]')].map(cell=>cell.textContent)
      assert.match(sources[1],/11\.2/)
      assert.match(sources[2],/15\.0/)
    }
    if(file==='blog-cs496-evidence-agent.html'){
      const lead=document.querySelector('#thought').textContent
      assert.match(lead,/CS 496/)
      assert.match(lead,/test[^.]*15\.0\.90/i)
      assert.match(document.querySelector('.contrast').textContent,/Test minimum15\.0\.90/)
      assert.ok(document.querySelector('.prose a[href="blog-zebra-02-versioned-triage.html"]'))
      const verdicts=[...document.querySelectorAll('.adaptive-table tbody tr')].map(row=>
        row.cells[1].querySelector('code').textContent)
      assert.deepEqual(verdicts,['UNKNOWN','UNMET','MET'])
    }
    if(file==='blog-weflow-02-rbac-ledger.html'){
      assert.match(read('edition.css'), /\.experiment button\[aria-pressed\]\{transition-property:transform\}/)
      const scan=document.querySelector('.notice-scan')
      assert.equal(scan.querySelectorAll('.scan-grid i').length,40)
      assert.ok(!scan.querySelector('.switch').hidden)
      const choices=scan.querySelectorAll('.switch button')
      assert.equal(choices.length,3)
      for(const i of [0,1,2,0]){
        choices[i].click()
        assert.equal(scan.dataset.view,String(i))
        assert.equal(scan.querySelectorAll('button[aria-pressed=true]').length,1)
        assert.equal(choices[i].getAttribute('aria-pressed'),'true')
        assert.ok(scan.querySelector('output').textContent.includes(['one result','no results','sees it again'][i]))
      }
    }
    if(file==='blog-osef-03-reference-sensitivity.html'){
      const clock=document.querySelector('.clip-clock')
      const choices=clock.querySelectorAll('button')
      assert.equal(choices.length,3)
      assert.ok(!clock.querySelector('.switch').hidden)
      for(const i of [1,2,0]){
        choices[i].click()
        assert.equal(clock.dataset.view,String(i))
        assert.equal(clock.querySelectorAll('[aria-pressed=true]').length,1)
        assert.equal(choices[i].getAttribute('aria-pressed'),'true')
        assert.ok(clock.querySelector('output').textContent.includes(['short cut covers half','long cut now covers half','Both fall below half'][i]))
      }
    }
    // jsdom has no native modal lifecycle. Check content and focus here.
    // Fit, pinch and actual dialog behavior still need a visual pass.
    window.HTMLDialogElement.prototype.showModal=function(){this.open=true}
    window.HTMLDialogElement.prototype.close=function(){
      this.open=false
      this.dispatchEvent(new window.Event('close'))
    }
    window.eval(read('lens.js'))
    for(const img of document.querySelectorAll('.diagram-scroll-frame a img')){
      assert.ok(img.width>0 && img.height>0)
      const target=img.closest('a')
      target.click()
      const lens=document.querySelector('.zoom-sheet')
      const words=lens.querySelector('[aria-controls=figure-reading]')
      const text=lens.querySelector('.zoom-reading')
      assert.ok(lens.open && !words.hidden && text.hidden)
      assert.ok(lens.querySelector('.zoom-legend p').textContent.trim())
      assert.equal(lens.querySelector('.zoom-original').href,target.href)
      words.click()
      assert.ok(!text.hidden && lens.querySelector('.zoom-canvas').hidden)
      assert.equal(text.textContent,img.closest('figure').querySelector('.figure-transcript').textContent)
      words.click()
      assert.ok(text.hidden && !lens.querySelector('.zoom-canvas').hidden)
      lens.querySelector('.zoom-close').click()
      assert.ok(!lens.open && document.activeElement===target)
      figures++
    }
    const note = window.bookGraph[file]
    if (note.n === 21) {
      const box = document.querySelector('.audit-pair')
      assert.ok(box && document.getElementById('read-receipt'))
      for (const id of ['one', 'two', 'other', 'none', 'one']) {
        box.querySelector('#' + id).click()
        assert.equal(box.querySelector(':checked').id, id)
      }
      assert.match(box.querySelector('.audit-stop .match').textContent, /read-correlated/)
      for (const cls of ['duplicate', 'different', 'empty'])
        assert.match(box.querySelector('.audit-stop .' + cls).textContent, /unconfirmed/)
      assert.ok(document.querySelector('a[href$="agent-continue.html#read-receipt"]'))
      assert.match(document.body.textContent, /clientIdentityVerified/)
    }
    for(const frame of document.querySelectorAll('.adaptive-table')){
      const headers=[...frame.querySelectorAll('thead th')].map(th=>th.textContent.trim())
      for(const row of frame.querySelectorAll('tbody tr')){
        const labels=[...row.querySelectorAll('.column-label')].map(el=>el.textContent)
        assert.deepEqual(labels,headers)
      }
      const toggle=frame.querySelector('.table-layout')
      const compare=frame.dataset.layout==='compare'
      for (const step of [0, 1, 2]) {
        if (step) toggle.click()
        const expected = step === 1 ? !compare : compare
        assert.equal(frame.classList.contains('compare'),expected)
        assert.equal(toggle.textContent,expected?'Read by row':'Compare columns')
      }
      tables++
    }
    const term = document.querySelector('main .wiki.term[href="#concept"]')
    assert.ok(term, file + ' must link its concept in the prose')
    const popup = document.querySelector('#preview')
    const jump = popup.querySelector('.peek-jump')
    term.focus()
    assert.equal(popup.hidden, false, file)
    assert.equal(popup.querySelector('.peek-snippet').textContent, chapters[note.n][1], file)
    assert.equal(jump.hash, '#concept', file)
    const key = (key, altKey = false) =>
      document.dispatchEvent(new window.KeyboardEvent('keydown', { key, altKey }))
    for (let i = 0; i < 2; i++) {
      key('ArrowDown', true)
      assert.equal(document.activeElement, jump, file)
      key('Escape')
      assert.ok(popup.hidden && document.activeElement === term, file)
    }
    // The entry paragraph connects two situations. Its preview explains
    // the shared decision and retains the original destination.
    for (const a of document.querySelectorAll('#thought a.wiki:not(.term)')) {
      assert.ok(a.dataset.hint, file + ' needs an explanation for ' + a.textContent)
      a.focus()
      assert.equal(popup.querySelector('.peek-snippet').textContent, a.dataset.hint)
      assert.equal(jump.href, a.href)
      key('Escape')
      links++
    }

    for(const a of document.querySelectorAll('.refs a')){
      a.focus()
      assert.ok(!popup.hidden && jump.href===a.href,file+' '+a.href)
      if(a.hash.startsWith('#ref-')){
        assert.ok(a.dataset.quote && popup.querySelector('mark')?.textContent===a.dataset.phrase)
      }
      key('ArrowDown',true)
      assert.equal(document.activeElement,jump)
      key('Escape')
      assert.ok(popup.hidden && document.activeElement===a)
      related++
    }
    const find=document.querySelector('.lookup input')
    const query=s=>{find.value=s;find.dispatchEvent(new window.Event('input'))}
    const open=document.querySelector('.chapter-list details[open]')
    query(note.concept[0])
    const result=document.querySelector('.chapter-hits a[data-number="'+String(note.n).padStart(2,'0')+'"]')
    assert.ok(!result.hidden && result.hash==='#concept')
    for(const topic of note.topics){
      query(topic)
      assert.ok(!result.hidden,file+' '+topic)
      assert.equal(document.getElementById(result.hash.slice(1))?.querySelector('.subject')?.textContent,topic,file+' '+topic)
      matched++
    }
    query('not-an-index-entry')
    assert.ok(!document.querySelector('.chapter-hits a:not([hidden])'))
    query('')
    assert.ok(open.open && !document.querySelector('.chapter-list').hidden)
    const rail = document.querySelector('.trail')
    const order = () => [...rail.querySelectorAll('a[data-role]')]
    const original = order()
    assert.equal(original.length, document.querySelectorAll('.prose [data-kind]').length,
      file + ' has tagged prose outside the passage index')
    const group = rail.querySelector('.by-idea input')
    const example = rail.querySelector('.filters button[data-role=e]')
    const ideaLinks = new Map(original.map(a => [a.hash, a]))
    document.querySelectorAll('.modes button')[1].click()
    assert.equal(rail.hidden, false)
    example.click()
    assert.ok(original.every(a => a.hidden === (a.dataset.role !== 'e')))
    group.click()
    const seen = new Set()
    let parent
    for (const a of order()) {
      assert.ok(a.dataset.label)
      const passage = document.getElementById(a.hash.slice(1))
      assert.equal(passage.dataset.role, a.dataset.role)
      const related = passage.querySelector('.relation')
      if (a.dataset.role === 'd') parent = a
      if (a.dataset.role === 'e' || a.dataset.role === 't') {
        assert.equal(ideaLinks.get(related.hash), parent, file + ' ' + a.hash)
        const idea = document.getElementById(parent.hash.slice(1))
        assert.ok([...idea.querySelectorAll('.relation')].some(link => link.hash === a.hash))
        if (a.dataset.role === 'e') {
          assert.ok(!a.hidden && !parent.hidden)
          seen.add(parent)
        }
      }
      passages++
    }
    assert.ok(order().every(a => !a.hidden === (a.dataset.role === 'e' || seen.has(a))))
    const firstExample = order().find(a => a.dataset.role === 'e')
    if (firstExample) {
      firstExample.focus()
      assert.ok(!popup.hidden)
      assert.equal(jump.hash, firstExample.hash)
      const support = popup.querySelector('.peek-concept')
      assert.ok(!support.hidden && support.querySelector('.peek-concept-def').textContent.trim())
      key('Escape')
    }
    group.click()
    example.click()
    assert.deepEqual(order(), original, file + ' restored reading order')
    assert.ok(original.every(a => !a.hidden))
    document.querySelectorAll('.modes button')[0].click()
    const proof = document.querySelector('.orbit-planet')
    assert.ok(proof.href.startsWith('https://') && !proof.href.endsWith('github.io/'), file)
    if (process.env.PORTFOLIO_DIST && proof.hostname === '1235357.github.io') {
      const target = path.join(process.env.PORTFOLIO_DIST, proof.pathname)
      assert.ok(fs.statSync(target).isFile(), file + ' missing project evidence ' + target)
      if (proof.hash) assert.ok(fs.readFileSync(target,'utf8').includes('id="'+proof.hash.slice(1)+'"'), file + ' missing project section ' + proof.hash)
    }
    if (note.n===41 || note.n===42) assert.equal(proof.hash, '#reviewreceipt-blind')
    const entry=document.querySelector('.sky-entry')
    assert.equal(entry.hash, note.n<=42 ? '#sky-' + note.n : '#universe')
    if (note.n>42) assert.equal(entry.textContent,'Agent map ↗')
    const pane=document.querySelector('.rail.here')
    media.matches=true
    document.querySelector('.rail.library').open=false
    pane.open=true
    const backlink=pane.querySelector('.refs a')
    backlink.focus()
    key('Escape')
    assert.ok(pane.open && popup.hidden)
    key('Escape')
    assert.ok(!pane.open && document.activeElement===pane.querySelector('summary'))
    const touch = new window.Event('pointerdown', { bubbles: true })
    touch.pointerType = 'touch'
    term.dispatchEvent(touch)
    const tap = new window.MouseEvent('click', { bubbles: true, cancelable: true })
    term.dispatchEvent(tap)
    assert.ok(tap.defaultPrevented && !popup.hidden, file)
    jump.click()
    assert.ok(popup.hidden, file)
    for (const mark of [...aliases, ...document.querySelectorAll('.prose figure[id]')]) {
      const figure = mark.matches('figure')
      scrolled = null
      pane.open = true
      window.history.replaceState(null, '', '#' + mark.id)
      window.dispatchEvent(new window.Event('hashchange'))
      checkBookmark(mark.id, figure ? mark.id : saved?.[0] === mark.id ? saved[1] : null)
      assert.ok(!pane.open && popup.hidden, file + '#' + mark.id)
      if (figure) figureBookmarks++
      else legacyBookmarks++
    }
    for (const [dest, quotes] of Object.entries(note.context)) {
      const n = window.bookGraph[dest].n
      quotes.forEach(({ label }, i) => {
        const id = 'ref-' + n + (i ? '-' + (i + 1) : '')
        const link = document.getElementById(id)?.nextElementSibling
        assert.equal(link?.pathname, '/notes/' + dest, file + '#' + id)
        assert.equal(link.textContent.trim().replace(/\s+/g, ' '), label, file + '#' + id)
        window.history.replaceState(null,'','#'+id)
        window.dispatchEvent(new window.Event('hashchange'))
        assert.ok(document.activeElement.contains(link) || document.activeElement.id===id)
        assert.ok(popup.hidden)
        citations++
      })
    }
    checked++
  } finally {
    window.close()
  }
}
assert.equal(checked, Object.keys(chapters).length)
console.log('Concept previews passed in %d chapters, %d citation anchors verified.', checked, citations)
console.log('Checked %d linked passages and %d opening previews.', passages, links)
console.log('Checked keyboard previews for %d related links and search targets for %d headings.',related,matched)
console.log('Checked caption, text mode and return focus for %d zoomable figures.',figures)
console.log('Checked both layouts and column labels for %d wide tables.',tables)
console.log('Checked focus, scroll destination and URL for %d legacy bookmarks and %d figures.', legacyBookmarks, figureBookmarks)
