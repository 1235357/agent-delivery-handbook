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
    1: ['Asked · FY25|$130,497 M', 'Quoted · FY24|$60,922 M'],
    2: ['No support|Search finished', 'Timeout|Still unknown'],
    3: ['Quarterly question', 'Annual note · Rank 1', 'Missing numbers'],
    4: ['Visible|$5,310 & $3,020', 'Cut in two|Unit line (In millions)'],
    5: ['Three months|$16,599 M', 'Six months|$31,480 M'],
    6: ['48 checks passed', 'Right passage?', 'Right answer?'],
    7: ['Search file A', 'Open file B', 'Ignore A’s reply'],
    8: ['Same name', 'Changed pages', 'Rebuild index'],
    9: ['Hand subtotal|83.69%', 'Company share|75.84%'],
    10: ['List models|~35 ms', 'Ask a question|Timed out'],
    11: ['Top three|All private', 'Fourth result|Public price'],
    12: ['Search by words', 'Search by meaning', 'Merge visible hits'],
    13: ['Role permits|Read the brief', 'Role excludes|Send a message'],
    14: ['Worker A stalls', 'B takes over', 'A returns late'],
    19: ['Rank 1 · Packaging|Thursday', 'Rank 2 · Training|Tuesday (private)'],
    20: ['Before restart|101 · Packaging', 'After restart|101 · Other team'],
    21: ['Browser tab', 'Windows bridge', 'Local file tool'],
    22: ['9 am|Access granted', 'Noon|Access revoked', '1 pm|Check again'],
    23: ['Bridge|200 · Ready', 'Browser key|403 · Rejected'],
    25: ['Reply approved', 'Connection lost', 'Delivery unclear'],
    26: ['Approved|At noon', 'Edited|At one'],
    27: ['Test draft|Preview database', 'Test draft|Live database'],
    28: ['Model file|163.3 GB', 'Graphics card|24 GiB'],
    29: ['Long log', 'Short follow-up', 'Long history'],
    30: ['First reply|55 tokens/s', 'Next request|Which model?'],
    34: ['On the screen|Destination', 'In the manual|Source file'],
    37: ['Caller reports|15.0', 'Test minimum|15.0.90'],
    39: ['Two clicks', 'One objection', 'No warning'],
    41: ['Reviewer 1|Clicks B (January)', 'Reviewer 2|Clicks A (January)'],
    43: ['Soap · clip 7|Right video', 'Salmon · clip 7|Wrong video'],
    44: ['All recordings|25,750', 'With step labels|9,986'],
    45: ['Rounded to 16 bins|Pooled votes (+2.40 pp)', 'Original times|Single best (+3.10 pp)'],
    46: ['Validation set|322 questions', 'One shared image|16 questions'],
    48: ['4 pm|Market closes', '5:30 pm|Earnings news'],
    50: ['Title|“novel” removed', 'Checker|Warning cleared']
  }
  const pair = contrasts[current.n]
  const values = {
    1: [130497, 60922],
    5: [16599, 31480],
    9: [83.69, 75.84],
    44: [25750, 9986],
    46: [322, 16],
  }[current.n]
  const opening = main.querySelector('.opening')
  // Each row carries a sender, a receiver and the item they exchange.
  // These are local illustrations. A stopped request has no outgoing tool call.
  const examples = {
    21: {
      question: 'Can this browser read a file on Windows?',
      fixed: 'The same file is in an allowed folder. The green badge only tells us that the Windows helper answered.',
      lanes: ['Browser', 'Windows bridge', 'File tool'],
      start: [[0,1,'Health check'],[1,0,'200 · Connected'],[0,1,'Read file with key']],
      options: [
        ['Old key', [[1,0,'403 · Key rejected']], 'The bridge returned invalid_extension_token. The file tool never ran. Check which browser profile holds the current key.'],
        ['Human pause', [[1,0,'423 · Paused']], 'The bridge returned bridge_paused. Leave the pause in place. Pairing this browser again would solve the wrong problem.'],
        ['Paired and active', [[1,2,'Open file'],[2,1,'File text'],[1,0,'Text reaches chat']], 'The chat shows the file text. To check how it got there, compare the reply with the new log entry below. A Linux command needs its own check.']
      ],
      cost: 'Why keep two checks? A health check works before pairing. A file check needs permission and a known file. I check both the fresh marker and the record of the read. A matching reply alone leaves the route unknown.',
      project: 'agent-continue'
    },
    11: {
      question: 'Where did the public price go?',
      fixed: 'One customer asks about the starter plan. Three private memos match better than the public FAQ. Keep the same four documents and three result slots.',
      lanes: ['Customer', 'Search', 'Room policy'],
      start: [[0,1,'Starter plan price']],
      options: [
        ['Rank first', [[1,2,'3 private hits'],[2,1,'0 allowed'],[1,0,'Empty list']], 'The FAQ ranked fourth. Removing three private hits after the cutoff leaves no price to show. The customer still sees no private text.'],
        ['Check access first', [[1,2,'Request scope'],[2,1,'Public room only'],[1,0,'FAQ ranks first']], 'Only the FAQ competes for a slot. The access rule stays the same. Its position in the keyword search changes which evidence survives.']
      ],
      cost: 'Why rank again for each reader? Reusing the first three hits saves work but loses useful answers. Check the eligible room IDs before the cutoff. A hybrid search with an earlier candidate limit needs a separate test.',
      project: 'weflow-harness'
    },
    12: {
      question: 'Can the customer find Wednesday?',
      fixed: 'One public notice and 40 private memos contain Wednesday. Same customer, same project, vectors off. Compare one local run with the revised query.',
      lanes: ['Customer', 'WeFlow', 'SQLite'],
      start: [[0,1,'Wednesday']],
      options: [
        ['Old query', [[1,2,'Any 40 hits'],[2,1,'40 private IDs'],[1,0,'No results']], 'WeFlow removes all 40 private matches. The public notice never reaches the app. SQLite could choose another batch because the query gave no order.'],
        ['Show 50 results', [[1,2,'Any 40 hits'],[2,1,'40 private IDs'],[1,0,'Still empty']], 'The customer asks for 50 results. The old database query still returns the same 40 private IDs in this run.'],
        ['Revised query', [[1,2,'Role + project'],[2,1,'1 public ID'],[1,0,'Delivery notice']], 'Back at one requested result, SQLite filters before the limit. Only the public notice qualifies. It reaches WeFlow and the customer.']
      ],
      cost: 'I would keep two public records with 40 private memos between them. Check both returned IDs. A test for any answer passes even when one is missing. Sorting eligible matches can cost more work. Time the query on a representative collection.',
      project: 'weflow-harness'
    },
    9: {
      question: 'Can the notebook show a company share?',
      fixed: 'Ask for Compute’s share of FY2025 sales. Change only the rows supplied to the browser lookup. This replay uses revision f3b3074 and a fictional company with three divisions.',
      lanes: ['Analyst', 'Lookup', 'Sample table'],
      start: [[0,1,'FY2025 share'],[1,2,'Read divisions']],
      options: [
        ['All three rows', [[2,1,'3 labels match'],[1,0,'75.84%']], 'Compute earned $11,240 million. All three divisions earned $14,820 million. The lookup can divide one by the other.'],
        ['Remove Cloud', [[2,1,'Cloud missing'],[1,0,'No share']], 'The lookup stops at the missing label. A person adding the two remaining rows gets 83.69% of their subtotal. The program leaves the company share blank.'],
        ['Replace Cloud', [[2,1,'Compute twice'],[1,0,'No share']], 'There are still three rows. Compute appears twice and Cloud is missing. Counting rows alone would pass this example.'],
        ['Reverse all rows', [[2,1,'3 labels match'],[1,0,'75.84%']], 'Cloud comes first and Compute comes last. Their labels travel with their sales. The company total stays at $14,820 million.']
      ],
      cost: 'Check the name attached to the percentage as well as the total. Reversing the rows once made the lookup return Networking’s 14.78% for a question about Compute. See the version comparison below.',
      project: 'financial-rag'
    },
    6: {
      question: 'How can a passing draft still be incomplete?',
      fixed: 'The policy question asks for two numbers and a rule about reusing a fiscal year. Keep the same draft and change the review.',
      lanes: ['Search', 'Draft', 'Reviewer'],
      start: [[0,1,'Pages 4 and 2'],[1,2,'60 seconds · 99.8%']],
      options: [
        ['Check retrieval', [[2,1,'2 of 2 values found']], 'The benchmark finds both required documents and both numbers. This checks the evidence it asked for.'],
        ['Check the whole answer', [[2,1,'2 of 3 parts answered'],[2,0,'Look for page 1']], 'The draft omits the rule on page 1. A figure for one fiscal year cannot stand in for another. The draft never received that page.']
      ],
      cost: 'What would I change? Keep the retrieval check so I can detect a search regression. Add one check per requested fact. That costs a manual review of the answer key for each question.',
      project: 'browser-rag-evidence-inspector'
    },
    30: {
      question: 'Why does a fast model keep a reader waiting?',
      fixed: 'Suppose a short question arrives at 1.5 seconds. The worker has one slot and produces 55 tokens per second. Change only the work ahead of it.',
      lanes: ['Client', 'Queue', 'Worker'],
      start: [[0,1,'1.5 s · question']],
      options: [
        ['Slot busy', [[1,2,'31.5 s · start'],[2,0,'55 tokens in 1 s']], 'The question waits 30 seconds before the worker starts. Doubling generation speed saves half a second. The wait stays the same.'],
        ['Slot free', [[1,2,'1.5 s · start'],[2,0,'55 tokens in 1 s']], 'The worker starts immediately. Both examples omit the time to process the prompt and deliver the reply.']
      ],
      cost: 'Would another slot help? It could reduce the queue but also needs memory for another request. Match arrival and start times to the same request and worker before changing capacity.',
      project: 'heterogeneous-systems'
    },
    playback: {
      question: 'Whose reply can take down the poster?',
      fixed: 'Illustration of open PR #170. Start A with sound. Change what happens before the browser answers.',
      lanes: ['Viewer', 'Player', 'Browser'],
      start: [[0,1,'Start A'],[1,2,'Play A']],
      options: [
        ['Stay on A', [[2,1,'A starts'],[1,0,'Show A']], 'The attempt and video still match. The player can replace the poster with the film.'],
        ['Switch to B', [[0,1,'Select B'],[2,1,'A starts late'],[1,0,'B poster']], 'A started, but its attempt expired when the viewer switched. B keeps its poster until the player gets a result for B.'],
        ['Sound blocked', [[2,1,'Blocked'],[1,2,'Try muted'],[2,1,'A starts'],[1,0,'A is silent']], 'The player makes one more attempt without sound. The film starts. The viewer can turn the sound back on.'],
        ['Both attempts fail', [[2,1,'Blocked'],[1,2,'Try muted'],[2,1,'Failed'],[1,0,'Offer retry']], 'The poster stays visible with a retry button. A click starts a new attempt. The player does not keep calling play on its own.']
      ],
      cost: 'Hold A’s reply until B is selected. Release A and check that B still shows its poster. Then let B start. Its own reply must still work. For a failed start, check that automatic attempts stop after the muted retry.',
      project: null
    },
    studio: {
      question: 'Did the rim change or did the light move?',
      fixed: 'Imagine a 3D phone case with the rim and lens both at 2 mm. Keep the geometry fixed and move the light.',
      lanes: ['Case model', 'Renderer', 'Viewer'],
      start: [[0,1,'Rim and lens at 2 mm']],
      options: [
        ['Overhead light', [[1,2,'Short shadow'],[0,2,'0 mm clearance']], 'The lens and rim sit at the same height in this example. The model leaves no space between the lens and a flat desk.'],
        ['Side light', [[1,2,'Long shadow'],[0,2,'0 mm clearance']], 'The longer shadow makes the rim look taller. The mesh still gives the same gap. A screenshot cannot establish that the lens clears the desk.']
      ],
      cost: 'What should the team test? Render both angles to catch lighting changes. Compare the two heights in the model for clearance. A physical sample still needs a fit check.',
      project: null
    }
  }
  function drawSequence(spec, anchor) {
    const box = $('div', '', null, 'fork-demo')
    box.setAttribute('role', 'group')
    box.setAttribute('aria-label', spec.question)
    $('span', 'System design · Illustrated sequence', box, 'brief-label')
    $('strong', spec.question, box)
    $('p', spec.fixed, box)
    const bar = $('div', '', box, 'fork-options')
    const scene = $('div', '', box, 'sequence-chart')
    const labels = $('div', '', scene, 'sequence-lanes')
    spec.lanes.forEach(label => $('b', label, labels))
    const track = $('div', '', scene, 'sequence-track')
    const result = $('p', '', box, 'fork-reason')
    result.setAttribute('role', 'status')
    const detail = $('details', '', box, 'sequence-more')
    $('summary', 'How would I test this decision?', detail)
    $('p', spec.cost, detail)
    if (spec.project) {
      link(box, 'https://1235357.github.io/projects/' + spec.project + '.html#system-design', 'Explore the components in the portfolio')
    } else {
      link(box, 'https://1235357.github.io/#universe', 'Find Studio on the project map')
    }
    const buttons = spec.options.map(([label], index) => {
      const button = $('button', label, bar)
      button.type = 'button'
      button.addEventListener('click', () => select(index))
      return button
    })
    function select(index) {
      const [, changes, explanation] = spec.options[index]
      buttons.forEach((btn,i) => btn.setAttribute('aria-pressed', String(index === i)))
      track.replaceChildren()
      for (const [step, [from, to, payload]] of [...spec.start, ...changes].entries()) {
        const row = $('div', '', track, 'sequence-hop')
        row.style.gridRow = String(step + 1)
        row.style.gridColumn = (2 * Math.min(from,to) + 2) + ' / span ' + (2 * Math.abs(to-from))
        row.dataset.direction = to > from ? 'right' : 'left'
        row.dataset.changed = String(step >= spec.start.length)
        row.setAttribute('role','img')
        row.setAttribute('aria-label', spec.lanes[from] + ' to ' + spec.lanes[to] + ', ' + payload)
        $('span',payload,row)
      }
      result.textContent = explanation
    }
    select(0)
    if (spec === examples[current.n]) {
      opening.removeAttribute('id')
      box.id = 'system-design'
    }
    anchor.after(box)
  }

  let briefEl = null
  if (current.brief && opening) {
    const b = current.brief
    const stateLabels = { ok: 'OK', warn: 'Risk', fail: 'Fail', fix: 'Fix' }
    briefEl = $('section', '', null, 'chapter-brief')
    briefEl.setAttribute('aria-label', 'Before you read')
    const kicker = $('div', '', briefEl, 'brief-kicker')
    $('span', b.project, kicker, 'brief-project')
    $('span', b.role, kicker, 'brief-role')
    const context = $('div', '', briefEl, 'brief-context')
    const sysCard = $('div', '', context, 'brief-card')
    $('span', 'What this system does', sysCard, 'brief-label')
    $('p', b.what_it_is, sysCard)
    const incCard = $('div', '', context, 'brief-card brief-card-incident')
    $('span', 'What just went wrong', incCard, 'brief-label')
    $('p', b.why_this_happened, incCard)
    if (Array.isArray(b.visual_steps) && b.visual_steps.length) {
      const flowBlock = $('div', '', briefEl, 'brief-block')
      $('span', 'Step-by-step flow', flowBlock, 'brief-label')
      const flow = $('ol', '', flowBlock, 'brief-flow')
      flow.dataset.steps = String(b.visual_steps.length)
      for (const item of b.visual_steps) {
        const li = $('li', '', flow, 'brief-step')
        li.dataset.state = item.state || 'ok'
        const head = $('div', '', li, 'brief-step-head')
        const badge = $('span', stateLabels[item.state] || 'Step', head, 'brief-badge')
        badge.setAttribute('aria-hidden', 'true')
        $('strong', item.step, head)
        $('p', item.detail, li)
      }
      const nodes = Array.from(flow.children)
      const all = $('button', 'Show every step', flowBlock, 'trace-all')
      all.type = 'button'
      const controls = []
      const activate = index => {
        const full = index === -1
        nodes.forEach((node, i) => {
          const expanded = full || i === index
          node.querySelector('p').hidden = !expanded
          controls[i].setAttribute('aria-expanded', String(expanded))
          node.dataset.active = String(expanded)
        })
        flow.classList.toggle('trace-overview', full)
        all.textContent = full ? 'Follow one step' : 'Show every step'
      }
      nodes.forEach((node, i) => {
        const detail = node.querySelector('p')
        detail.id = 'trace-detail-' + i
        const head = node.firstElementChild
        const btn = $('button', '', null, 'trace-select')
        btn.type = 'button'
        btn.setAttribute('aria-controls', detail.id)
        btn.append(...head.childNodes)
        head.replaceWith(btn)
        btn.addEventListener('click', () => activate(btn.getAttribute('aria-expanded') === 'true' && !flow.classList.contains('trace-overview') ? null : i))
        controls.push(btn)
      })
      all.addEventListener('click', () => activate(flow.classList.contains('trace-overview') ? 0 : -1))
      flow.classList.add('trace-map')
      activate(0)
      if (examples[current.n]) drawSequence(examples[current.n], flowBlock)
    }
    if (Array.isArray(b.glossary) && b.glossary.length) {
      const glossBlock = $('div', '', briefEl, 'brief-block brief-glossary-wrap')
      $('span', 'Terms in this note', glossBlock, 'brief-label')
      const dl = $('dl', '', glossBlock, 'brief-glossary')
      for (const item of b.glossary) {
        const row = $('div', '', dl)
        $('dt', item.term, row)
        $('dd', item.plain, row)
      }
    }
    if (b.tradeoff) {
      const tradeBlock = $('div', '', briefEl, 'brief-block')
      $('span', 'Engineering trade-off', tradeBlock, 'brief-label')
      const strip = $('div', '', tradeBlock, 'brief-tradeoff')
      for (const [tone, heading, copy] of [
        ['instinct', 'First instinct', b.tradeoff.instinct],
        ['rule', 'Rule enforced', b.tradeoff.rule],
        ['cost', 'Trade-off accepted', b.tradeoff.cost],
      ]) {
        const col = $('div', '', strip, 'brief-tradeoff-col')
        col.dataset.tone = tone
        $('small', heading, col)
        $('p', copy, col)
      }
    }
    opening.after(briefEl)
    const rim = main.querySelector('#camera-rim')
    if (rim && Number(current.n) === 6) drawSequence(examples.studio, rim)
    const episode = main.querySelector('#episode-switch')
    if (episode && Number(current.n) === 6) drawSequence(examples.playback, episode.nextElementSibling)
  }
  if(pair && (!current.brief || current.n === 37) && !main.querySelector('.trace,.requests,.experiment,.timing-comparison,.evidence')) {
    const compare = pair.some(s=>s.includes('|'))
    const figure = $('div','',null,compare?'contrast':'contrast flow')
    // These repeat the same data in the lead for sighted readers.
    figure.setAttribute('aria-hidden','true')
    for (const [index,point] of pair.entries()) {
      const [name,value] = point.split('|')
      const cell = $('div','',figure)
      if(value) $('small',name,cell)
      $('strong',value||name,cell)
      if (values) {
        const maximum = Math.max(...values)
        const bar = $('span','',cell,'scale')
        bar.style.setProperty('--fill', (100 * values[index] / maximum) + '%')
      }
    }
    ;(briefEl || opening).after(figure)
  }
  // Each example also works as a static illustration in the HTML.
  const demo = main.querySelector('.experiment')
  if (demo) {
    const buttons=demo.querySelectorAll('button')
    function change(i) {
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
      demo.dataset.view=i
      const display=demo.querySelector('output')
      if (current.n===9) {
        const total = 11240 + 2190 + i*1390
        const fraction = 100 * 11240 / total
        demo.style.setProperty('--share',fraction+'%')
        demo.style.setProperty('--other', (2190 * 100 / total) + '%')
        display.textContent = '$11,240 ÷ $'+total.toLocaleString('en-US')+' = '+fraction.toFixed(2)+'%'
      } else {
        if (current.n===41) {
          const left = demo.querySelector('.tickets>div:first-child span')
          left.classList.toggle('chosen',i===1)
          left.nextElementSibling.classList.toggle('chosen',i===0)
          for (const card of demo.querySelectorAll('.tickets span')) {
            if (card.classList.contains('chosen')) card.setAttribute('aria-current','true')
            else card.removeAttribute('aria-current')
          }
        }
        display.textContent=buttons[i].dataset.caption
      }
    }
    demo.querySelector('.switch').hidden=false
    buttons.forEach((button,i)=>button.addEventListener('click',()=>change(i)))
    change(0)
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
    // A collapsed compact rail must never leave keyboard focus under a floating menu.
    panel.addEventListener('focusout',e=>{
      if (!narrow.matches || !panel.open || !e.relatedTarget ||
          panel.contains(e.relatedTarget) || e.relatedTarget.closest('#preview')) return
      panel.open=false
    })
    panel.addEventListener('click',e=>{
      const a=e.target.closest('a')
      if(!e.defaultPrevented && narrow.matches && a?.hash && a.pathname===location.pathname)
        panel.open=false
    })
  }
  const two = n => String(n).padStart(2,'0')
  const passageId=(entry,topic)=>topic===entry.concept?.[2] ? 'concept' :
    'point-'+topic.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  // Keep the manuscript in source order. A line can span several paragraphs
  // and a list. A relationship exists only if the author named its target.
  const prose = main.querySelector('.prose')
  // Capture authored links before the passage builder adds a #concept permalink
  // to every chapter's idea heading. That permalink is not an inline definition.
  const conceptLinks=main.querySelectorAll('.prose a[href="#concept"], #thought a[href="#concept"]')
  const kinds = {d:'Idea', e:'Example', t:'Comparison', c:'Note'}
  const passages = new Map()
  let group
  for (const node of [...prose.children]) {
    const {kind,topic} = node.dataset
    if (kind && topic) {
      group = $('div','',null,'passage')
      group.dataset.role=kind
      group.id=passageId(current,topic)
      group.tabIndex=-1
      node.before(group)
      const bar=$('div','',group,'tagline')
      $('span',kinds[kind],bar,'tag')
      link(bar,'#'+group.id,topic).className='subject'
      passages.set(topic,{group,bar,topic,kind,to:node.dataset.for})
    } else if (!node.matches('p,ul,ol,blockquote,span:empty')) group=null
    if(group) group.append(node)
  }
  function connect(from,to,caption) {
    const a=link(from.bar,'#'+to.group.id,caption)
    a.className='relation'
    a.dataset.preview=to.topic
    a.setAttribute('aria-label','Go to '+kinds[to.kind].toLowerCase()+' · '+to.topic)
  }
  for(const entry of passages.values()){
    const idea=passages.get(entry.to)
    if(!idea || idea.kind!=='d')continue
    connect(entry,idea,'→ '+idea.topic)
    connect(idea,entry,'↳ '+entry.topic)
  }
  for(const idea of passages.values()) {
    if(idea.kind!=='d')continue
    const family=idea.bar.querySelectorAll('.relation')
    if(family.length>1){
      const group=$('details','',idea.bar,'family')
      $('summary',family.length+' related passages',group)
      group.append(...family)
    }
    if(idea.group.id==='concept') {
      const term=idea.bar.querySelector('.subject')
      term.dataset.definition='true'
      term.dataset.preview=idea.topic
    }
  }
  // A definition belongs to this chapter. Match only the exact authored term
  // in running text, once. Keep existing links, headings and code unchanged.
  if(current.concept) {
    const [name,,subject]=current.concept
    function attachDefinition(term) {
      term.dataset.definition='true'
      term.dataset.preview=subject
      term.classList.add('wiki','term')
    }
    if(conceptLinks.length) conceptLinks.forEach(attachDefinition)
    else {
      const nodes=document.createTreeWalker(main,NodeFilter.SHOW_TEXT)
      while(nodes.nextNode()){
        const node=nodes.currentNode
        if(!node.parentElement.closest('.passage p, .passage li, .prose > p, #thought') ||
           node.parentElement.closest('a,code,pre,button,svg,summary,.tagline,h1,h2,h3,h4,h5,h6,figcaption,table,.experiment,.contrast,.chapter-brief'))continue
        const offset=node.data.toLowerCase().indexOf(name.toLowerCase())
        if(offset<0 || /[a-z0-9]/i.test((node.data[offset-1]||'')+(node.data[offset+name.length]||'')))continue
        const token=node.splitText(offset)
        token.splitText(name.length)
        const term=link(null,'#concept',token.data)
        attachDefinition(term)
        token.replaceWith(term)
        break
      }
    }
  }
  // Leave small snippets inline. Longer listings open in place, including for
  // find-in-page. The text, syntax highlighting and copy targets stay intact.
  for (const pre of prose.querySelectorAll(':scope > pre')) {
    if(pre.textContent.trim().length<300)continue
    const drawer=$('details','',null,'listing')
    const code = pre.querySelector('code')
    const type = code?.className.match(/language-([\w-]+)/)?.[1]
    const label = {python:'Python',js:'JavaScript',bash:'Bash',sh:'Shell',
      powershell:'PowerShell',tex:'TeX',text:'Text',json:'JSON',console:'Console'}[type] || 'Code'
    const lines = pre.textContent.trim().split(/\r?\n/).length
    $('summary',label+' · '+lines+(lines===1?' line':' lines'),drawer)
    pre.before(drawer)
    drawer.append(pre)
  }
  const tools=$('div','',null,'type-tools')
  const setting='engineering-notes:'
  function read(name) {try{return localStorage.getItem(setting+name)}catch{return null}}
  function write(name,v) {try{localStorage.setItem(setting+name,v)}catch{}}
  const control=(el,title,caption,action)=>{
    const b=$('button',caption,el)
    b.type='button'
    b.setAttribute('aria-label',title)
    b.title=title
    b.addEventListener('click',action)
    return b
  }
  let size=Number(read('size'))||18
  const smaller=control(tools,'Smaller text','A−',()=>setSize(size-2))
  const larger=control(tools,'Larger text','A+',()=>setSize(size+2))
  function setSize(n){
    size=Math.min(26,Math.max(16,n))
    smaller.disabled=size<=16
    larger.disabled=size>=26
    main.style.setProperty('--reading-size',size+'px')
    write('size',size)
  }
  setSize(size)
  try{localStorage.removeItem(setting+'night')}catch{}
  document.documentElement.classList.remove('night')
  document.body.classList.remove('night')
  document.documentElement.style.colorScheme='light'
  const variantKey='sunlit-paper-variant'
  const variantTitle='Switch paper ink: Sunlit Klein / Forest Ink'
  const readVariant=()=>{try{return localStorage.getItem(variantKey)==='forest'?'forest':'klein'}catch{return 'klein'}}
  const paperBtn=$('button','',tools,'paper-variant-btn')
  paperBtn.type='button'
  paperBtn.title=variantTitle
  const paperDot=$('span','',paperBtn,'paper-variant-dot')
  paperDot.setAttribute('aria-hidden','true')
  const paperLbl=$('span','',paperBtn,'paper-variant-label')
  function setPaperVariant(variant,persist=false){
    const forest=variant==='forest'
    document.documentElement.classList.remove('night')
    document.body.classList.remove('night')
    document.documentElement.style.colorScheme='light'
    if(forest) document.documentElement.dataset.paper='forest'
    else delete document.documentElement.dataset.paper
    paperBtn.setAttribute('aria-pressed',String(forest))
    paperBtn.setAttribute('aria-label',forest?'Switch paper ink to Sunlit Klein':'Switch paper ink to Forest Ink')
    paperBtn.title=variantTitle
    paperLbl.textContent=forest?'Klein':'Forest'
    if(persist){try{localStorage.setItem(variantKey,forest?'forest':'klein')}catch{}}
  }
  paperBtn.addEventListener('click',()=>setPaperVariant(document.documentElement.dataset.paper==='forest'?'klein':'forest',true))
  addEventListener('storage',e=>{if(!e.key||e.key===variantKey)setPaperVariant(readVariant(),false)})
  setPaperVariant(readVariant(),false)
  const toggleFocus = () => {
    const active = page.classList.toggle('focusing')
    focusButton.setAttribute('aria-pressed', String(active))
    focusButton.title = active ? 'Show navigation' : 'Hide navigation'
    if (active && narrow.matches) list.open = nav.open = false
  }
  const focusButton=control(tools,'Focus mode','',toggleFocus)
  focusButton.className='focus-reading'
  focusButton.setAttribute('aria-pressed','false')
  focusButton.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.4" fill="none"><rect x="1.5" y="3" width="17" height="14" rx="2"/><path d="M6 3v14M14 3v14"/></svg>'
  const bar = document.querySelector('.paperbar')
  const progress = $('div','',bar,'book-progress')
  // The toolbar never uses the measured value to size itself. Its bottom
  // border would otherwise add another pixel with each ResizeObserver cycle.
  const measureBar = () => document.documentElement.style.setProperty('--bar', bar.offsetHeight+'px')
  measureBar()
  new ResizeObserver(measureBar).observe(bar)
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && page.classList.contains('focusing') &&
        !document.querySelector('dialog[open]') && !source) toggleFocus()
  })
  const shortcuts=$('div','',right,'mobile-quick')
  link(shortcuts,'../cases.html','Case Labs')
  if (current.n <= 42) link(shortcuts,'https://1235357.github.io/#universe','Agent map')
  document.querySelector('.paperbar nav').prepend(tools)

  const modes=$('div','',left,'modes')
  modes.setAttribute('role','group')
  modes.setAttribute('aria-label','Browse the book')
  const lookup=$('label','',left,'lookup')
  const find=$('input','',lookup)
  find.type='search'
  find.placeholder='Search a project or idea'
  find.setAttribute('aria-label','Search projects, chapters, ideas and passage headings')
  const resultCount=$('span','',lookup)
  resultCount.setAttribute('role','status')
  const chapters=$('div','',left,'chapter-list')
  const hits=$('div','',left,'chapter-hits')
  const trail=$('div','',left,'trail')
  const terms=$('div','',left,'terms')
  const panels=[chapters,trail,terms]
  const choices=['Chapters','Passages','Concepts'].map((name,i)=>
    control(modes,name,name,()=>selectPanel(i)))
  function selectPanel(i) {
    lookup.hidden=i!==0
    panels.forEach((p,j)=>{
      p.hidden=j!==i
      choices[j].setAttribute('aria-pressed',String(j===i))
    })
    hits.hidden=i!==0 || !find.value.trim()
    if(!hits.hidden) chapters.hidden=true
  }
  selectPanel(0)
  const filter=$('div','',trail,'filters')
  const selected=new Set()
  const byIdea=$('label','',trail,'by-idea')
  const grouped=$('input','',byIdea)
  grouped.type='checkbox'
  byIdea.append('Group by idea')
  const topics=[...passages.values()]
  const families=new Map()
  for(const p of topics) {
    if(!p.to) continue
    const members=families.get(p.to)||[]
    members.push(p)
    families.set(p.to,members)
  }
  function matches(p){return !selected.size || selected.has(p.kind)}
  function refreshTrail(){
    for(const p of topics){
      const related = grouped.checked && families.get(p.topic)?.some(matches)
      p.item.hidden = !matches(p) && !related
      p.group.classList.toggle('lit',selected.has(p.kind))
    }
  }
  grouped.addEventListener('change',()=>{
    // Move the existing links. Recreating them loses the preview listeners.
    for(const p of topics) {
      if(grouped.checked && p.to) continue
      trail.append(p.item)
      if(grouped.checked) for(const child of families.get(p.topic)||[]) trail.append(child.item)
    }
    refreshTrail()
  })
  for (const [key,name] of Object.entries(kinds)){
    const b=control(filter,name,name,()=>{
      if(selected.has(key))selected.delete(key)
      else selected.add(key)
      b.setAttribute('aria-pressed',String(selected.has(key)))
      refreshTrail()
    })
    b.setAttribute('aria-pressed','false')
    b.dataset.role=key
    if(![...passages.values()].some(p=>p.kind===key)) b.hidden=true
  }
  for(const p of passages.values()){
    p.item=link(trail,'#'+p.group.id,p.topic)
    p.item.dataset.role=p.kind
    p.item.dataset.preview=p.topic
    p.item.setAttribute('aria-label',kinds[p.kind]+' · '+p.topic)
    p.item.classList.toggle('nested',!!p.to)
    p.item.dataset.label=kinds[p.kind]
  }
  const search=$('input','',terms)
  search.type='search'
  search.placeholder='Find a concept'
  search.setAttribute('aria-label','Search terms and definitions')
  const definitions=$('div','',terms)
  const none=$('p','No matching concepts.',terms)
  none.hidden=true
  for (const [url,entry] of Object.entries(graph).filter(([,v])=>v.concept)
       .sort((a,b)=>a[1].concept[0].localeCompare(b[1].concept[0],'en'))){
    const [name,definition]=entry.concept
    const a=link(definitions,url+'#concept','')
    $('strong',name,a)
    $('span',definition,a)
    $('small',two(entry.n)+' · '+entry.title,a)
    if(entry===current)a.setAttribute('aria-current','page')
  }
  search.addEventListener('input',()=>{
    const query=search.value.trim().toLowerCase()
    for(const a of definitions.children)a.hidden=!a.textContent.toLowerCase().includes(query)
    none.hidden=!!definitions.querySelector('a:not([hidden])')
  })
  const sections = new Map()
  // Keep the reader's open section and scroll offset while searching. Use
  // real links so an exact passage can be copied or opened in another tab.
  const results=[]
  for (const [url,entry] of Object.entries(graph)) {
    if (!sections.has(entry.part)) {
      const group = $('details','',chapters)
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
    const links = [entry,entry.section].filter(Boolean).map(()=>{
      const hit=link(hits,url,entry.title)
      hit.dataset.number=two(entry.n)
      $('small','',hit)
      return hit
    })
    results.push({url,entry,links})
  }
  function searchBook() {
    const query=find.value.trim()
    if (source?.closest('.chapter-hits')) dismiss()
    chapters.hidden=!!query
    hits.hidden=!query
    resultCount.textContent=''
    let count=0,additional=0
    for(const {url,entry,links} of results){
      const found=query ? window.bookSearch.results(entry,url,query) : []
      if(found.length) count++
      if(found.length>1) additional++
      links.forEach((a,i)=>window.bookSearch.apply(a,url,entry,found[i],found.length>1))
    }
    hits.scrollTop=0
    if(query)resultCount.textContent=count ?
      (additional ? (count+additional)+' results in ' : '')+count+(count===1?' chapter':' chapters')
      : 'No matches. Try a project name or a shorter phrase.'
  }
  find.addEventListener('input',searchBook)
  find.addEventListener('keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Escape' && find.value){
      e.preventDefault()
      e.stopPropagation()
      find.value=''
      searchBook()
    } else if(e.key==='ArrowDown' && !hits.hidden){
      e.preventDefault()
      hits.querySelector('a:not([hidden])')?.focus()
    }
  })
  const active = chapters.querySelector('[aria-current]')
  function positionChapter(){
    if(!active || !list.open || chapters.hidden || !chapters.clientHeight) return
    const top = el=>el.getBoundingClientRect().top-chapters.getBoundingClientRect().top+chapters.scrollTop
    const room = chapters.clientHeight - 14
    const bottom = top(active) + active.offsetHeight
    // Leave the contents at the top when the current chapter is already visible.
    // On short screens align to a whole heading or chapter, never half a row.
    let start = 0
    if(bottom > room) {
      const candidates = [active.parentElement.querySelector('summary'),...active.parentElement.querySelectorAll('a')]
      const first = candidates.find(el=>bottom - top(el) < room * .8) || active
      start = top(first)-4
    }
    chapters.scrollTop = Math.max(0, start)
  }
  positionChapter()
  document.fonts?.ready.then(positionChapter)
  list.addEventListener('toggle',positionChapter)
  // Reflow long rows on narrow reading columns. The table keeps the same
  // cells, source links and header associations in either layout.
  for(const table of prose.querySelectorAll('table')){
    const frame=table.parentElement
    const headers=[...table.querySelectorAll('thead th')]
    const rows=[...table.querySelectorAll('tbody tr')]
    if(!frame.matches('.reading-table,.subsystem-table-wrap') || headers.length<3 ||
       rows.some(row=>row.cells.length!==headers.length))continue
    frame.classList.add('adaptive-table')
    frame.tabIndex=0
    for(const th of headers)th.scope='col'
    for(const row of rows){
      for(const [i,cell] of [...row.cells].entries()){
        const field=$('span',headers[i].textContent.trim(),null,'column-label')
        field.setAttribute('aria-hidden','true')
        cell.prepend(field)
      }
    }
    if(frame.dataset.layout==='compare')frame.classList.add('compare')
    const layout=$('button',frame.classList.contains('compare')?'Read by row':'Compare columns',null,'table-layout')
    layout.type='button'
    table.before(layout)
    layout.addEventListener('click',()=>{
      const compare=frame.classList.toggle('compare')
      layout.textContent=compare?'Read by row':'Compare columns'
      frame.scrollLeft=0
    })
  }
  $('h2','On this page',right)
  const headings = [...main.querySelectorAll('.prose h2[id], .prose h3[id], .architecture-figure[id], figure[data-outline][id]')]
  const outline = headings.map(h=>{
    const a=link(right,'#'+encodeURIComponent(h.id),h.dataset.outline || (h.querySelector('.figure-heading :is(h2,h3)')||h).textContent.trim().slice(0,110))
    if (h.matches('h3,figure')) a.className = 'subheading'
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
        if (quotes.length>1) a.setAttribute('aria-label',entry.title+' · '+desc)
        a.dataset.number = two(entry.n)
        if (quote) {a.dataset.quote = quote; a.dataset.phrase = label}
      })
    }
  }
  related('Backlinks',current.incoming,true)
  related('Outgoing links',current.out,false)
  // Reading sections span several projects. Link each chapter to its own
  // evidence, keeping the independent sky route for the portfolio map.
  const portfolio = 'https://1235357.github.io/'
  const project = (label,slug,tone,section='') => ({
    label, href:portfolio+'projects/'+slug+'.html'+section, tone, eyebrow:'Project case study ↗'
  })
  const financial = project('Financial RAG','financial-rag','rag')
  const cases = [
    [6, financial],
    [7, project('Browser RAG Evidence Inspector','browser-rag-evidence-inspector','rag')],
    [10, financial],
    [20, project('WeFlow-Harness','weflow-harness','weflow')],
    [24, project('Agent Continue','agent-continue','continue')],
    [27, {label:'Universal Email MCP', href:portfolio+'figures/universal-email-mcp-router.svg',
      tone:'continue', eyebrow:'Architecture diagram ↗'}],
    [33, project('Local LLM serving','heterogeneous-systems','serving')],
    [36, project('Forge × Zebra','zebra-techdocs','triage')],
    [38, project('CS 496 Evidence Agent','cs496-support-evidence-gate','triage')],
    [40, project('DebateEngine','debate-engine','triage')],
    [42, project('ReviewReceipt','debate-engine','triage','#reviewreceipt-blind')],
    [45, project('OSEF','osef-video-evidence','research')],
    [47, project('LLaVA-GI','llava-gi','research')],
    [49, project('NewsPulse','newspulse-cs310','research')],
    [51, {label:'Academic Research & Writing', tone:'research', eyebrow:'Source code ↗',
      href:'https://github.com/1235357/research-english-academic-paper-writing-guide'}]
  ]
  const planet = cases.find(([last])=>current.n<=last)?.[1] ||
    {label:'Portfolio', href:portfolio, tone:'rag', eyebrow:'More projects ↗'}
  const orbitCard = $('section', '', right, 'orbit-card')
  orbitCard.setAttribute('aria-label', 'Project evidence and portfolio map')
  orbitCard.dataset.planet = planet.tone
  const evidence = [planet]
  if (current.section) evidence.push(project('Qwen Tool-Call Controller · CS 461','qwen-tool-call-controller','serving'))
  for (const study of evidence) {
    const planetLink = link(orbitCard, study.href, '')
    planetLink.className = 'orbit-planet'
    $('span', '', planetLink, 'orbit-dot').setAttribute('aria-hidden', 'true')
    const planetMeta = $('span', '', planetLink, 'orbit-planet-meta')
    $('small', study.eyebrow, planetMeta, 'orbit-eyebrow')
    $('strong', study.label, planetMeta, 'orbit-badge')
  }
  const featured = current.n <= 42
  const orbitLink = link(orbitCard, portfolio + (featured ? '#sky-' + current.n : '#universe'),
    featured ? 'Explore Ch. ' + two(current.n) + ' in 3D orbit ↗' : 'Agent map ↗')
  orbitLink.className = 'orbit-action sky-entry'
  if (featured) orbitLink.setAttribute('aria-label', 'Explore Ch. ' + two(current.n) + ' in 3D orbit')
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
  // Older editions left empty anchors between sections. Passage grouping can
  // move a marker inside the preceding paragraph group. Walk in reading order
  // across wrappers and consecutive aliases, staying within the chapter.
  function bookmarkBlock(mark) {
    if (mark.matches('figure,.passage,h2,h3')) return mark
    if (!prose.contains(mark) || !mark.matches('span:empty,a:empty')) return null
    const blocks = document.createTreeWalker(prose, NodeFilter.SHOW_ELEMENT, node =>
      node.matches('h2,h3,figure,.passage,.reading-table,.math-formula')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
    blocks.currentNode = mark
    // A retired end-of-chapter link lands on the last remaining block.
    return blocks.nextNode() || blocks.previousNode()
  }
  const restore = () => {
    let fragment = location.hash.slice(1)
    try {fragment=decodeURIComponent(fragment)} catch {return}
    const mark = document.getElementById(fragment)
    if(!mark || !main.contains(mark)) return
    const citation=/^ref-\d+(?:-\d+)?$/.test(fragment)
    // Focus the enclosing paragraph for citations so a preview stays closed.
    const target=citation ? mark.closest('p,li,figcaption,td') || mark : bookmarkBlock(mark) || mark
    if(!target)return
    for(let el=target.parentElement;el;el=el.parentElement)
      if(el.tagName==='DETAILS')el.open=true
    if(narrow.matches) list.open=nav.open=false
    if(!target.hasAttribute('tabindex'))target.tabIndex=-1
    target.focus({preventScroll:true})
    const destination=citation ? mark : target
    destination.scrollIntoView({block:citation?'center':'start'})
  }
  restore()
  // Native reload may restore a desktop pixel offset after the chapter reflows.
  if (location.hash && performance.getEntriesByType?.('navigation')[0]?.type === 'reload') {
    addEventListener('pageshow', () => requestAnimationFrame(() => {
      if (document.activeElement === document.getElementById(location.hash.slice(1))) restore()
    }), {once: true})
  }
  addEventListener('hashchange',restore)
  // Visiting the current hash a second time emits no hashchange.
  page.addEventListener('click',e=>{
    const anchor=e.target.closest('a[href]')
    if (!e.defaultPrevented && anchor?.hash && anchor.href===location.href &&
        !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      e.preventDefault()
      restore()
    }
  })
  addEventListener('load',restore,{once:true})
  let queued=false
  const update = ()=>{
    queued=false
    progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')'
    let pos = headings.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.32)
    if (scrollY+innerHeight>=document.documentElement.scrollHeight-4) pos=headings.length-1
    let paragraph
    for (const item of passages.values()){
      if(item.group.getBoundingClientRect().top<=innerHeight*.45)paragraph=item
      if(item.item.hasAttribute('aria-current'))item.item.removeAttribute('aria-current')
    }
    paragraph?.item.setAttribute('aria-current','location')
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
  popup.setAttribute('role','dialog')
  const body = $('div','',popup,'peek-body')
  const head = $('div','',body,'peek-head')
  const meta = $('span','',head,'peek-meta')
  const pill = $('span','',meta,'peek-pill')
  const label = $('small','',meta,'peek-loc')
  const close = $('button','×',head,'peek-close')
  close.type='button'
  close.setAttribute('aria-label','Close preview')
  const title = $('strong','',body,'peek-title')
  const snippet = $('p','',body,'peek-snippet')
  title.id='preview-title'
  snippet.id='preview-text'
  popup.setAttribute('aria-labelledby',title.id)
  popup.setAttribute('aria-describedby',snippet.id)
  const conceptBox = $('div','',body,'peek-concept')
  conceptBox.hidden=true
  const foot = $('div','',body,'peek-foot')
  const jump = link(foot,'','Open note →')
  jump.className='peek-jump'
  $('span','Alt + ↓ to enter · Esc to close',foot,'peek-keys')
  let source, timer, revealTimer, touch=false, corridor, warmUntil=0
  const dismiss=()=>{
    clearTimeout(revealTimer)
    clearTimeout(timer)
    if(!popup.hidden) warmUntil=performance.now()+350
    source?.removeAttribute('aria-describedby')
    source?.setAttribute('aria-expanded','false')
    source=null
    corridor=null
    delete popup.dataset.side
    delete popup.dataset.instant
    popup.style.transformOrigin=''
    popup.hidden=true
  }
  const hideUnlessFocused=()=>{
    if(!popup.contains(document.activeElement) && source!==document.activeElement)dismiss()
  }
  const later=()=>{ clearTimeout(timer);timer=setTimeout(hideUnlessFocused,240) }
  const setPill=(text,role)=>{
    pill.textContent=text
    pill.dataset.role=role
  }
  const excerptOf = entry => {
    const excerpt=entry.group.querySelector('p:not(:has(>a:only-child:empty)),li')?.textContent?.trim()||''
    const end=excerpt.slice(0,225).match(/^.*[.?!](?=\s)/)
    return excerpt.length<=235 ? excerpt : (end?.[0] || excerpt.slice(0,225).replace(/\s+\S*$/,'')+'…')
  }
  const show=(a,instant=false)=>{
    const entry=resolve(a)
    const preview=passages.get(a.dataset.preview || (entry===current && a.dataset.topic))
    if(!entry || (entry===current && !preview && !a.closest('.chapter-hits')))return
    const wasVisible=!popup.hidden
    clearTimeout(revealTimer)
    clearTimeout(timer)
    if(source && source!==a) {
      source.removeAttribute('aria-describedby')
      source.setAttribute('aria-expanded','false')
    }
    source=a
    corridor=null
    if(instant || wasVisible) popup.dataset.instant='true'
    else delete popup.dataset.instant
    conceptBox.hidden=true
    conceptBox.replaceChildren()
    setPill('Chapter','chapter')
    label.textContent='Ch. '+two(entry.n)+' · '+entry.part
    title.textContent=entry.title
    snippet.textContent=a.dataset.quote ? '“'+a.dataset.quote+'”' : entry.intro
    if (a.dataset.quote && a.dataset.phrase) {
      const offset=snippet.textContent.indexOf(a.dataset.phrase)
      if (offset>=0) {
        const full=snippet.textContent
        snippet.textContent=full.slice(0,offset)
        $('mark',a.dataset.phrase,snippet)
        snippet.append(full.slice(offset+a.dataset.phrase.length))
      }
    }
    jump.textContent=a.dataset.quote || a.hash ? 'Open passage →' : 'Open note →'
    if (entry!==current && a.hash==='#concept' && entry.concept) {
      setPill('Idea','d')
      label.textContent='Concept · Ch. '+two(entry.n)
      title.textContent=entry.concept[0]
      snippet.textContent=entry.concept[1]
      jump.textContent='Open passage →'
    } else if (entry!==current && a.dataset.topic) {
      title.textContent=a.dataset.topic
      snippet.textContent=entry.snippets?.[entry.topics.indexOf(a.dataset.topic)] || entry.intro
      label.textContent='Ch. '+two(entry.n)+' · '+entry.title
      setPill('Passage','chapter')
    } else if (entry!==current && !a.dataset.quote && !a.dataset.hint && entry.concept) {
      const [termName, termDef] = entry.concept
      $('span','Key concept · '+termName,conceptBox,'peek-concept-label')
      $('span',termDef,conceptBox,'peek-concept-def')
      conceptBox.hidden=false
    }
    if(preview){
      setPill(kinds[preview.kind],preview.kind)
      label.textContent='This chapter'
      title.textContent=preview.topic
      snippet.textContent=excerptOf(preview)
      const idea=passages.get(preview.to)
      if(idea){
        $('span','Idea · '+idea.topic,conceptBox,'peek-concept-label')
        $('span',excerptOf(idea),conceptBox,'peek-concept-def')
        conceptBox.hidden=false
      }
      if(a.dataset.definition){
        setPill('Idea','d')
        label.textContent='Concept · Ch. '+two(current.n)
        title.textContent=current.concept[0]
        snippet.textContent=current.concept[1]
      }
      jump.textContent='Open passage →'
    }
    if(a.dataset.hint){
      setPill('Chapter','chapter')
      label.textContent='Ch. '+two(entry.n)+' · '+entry.part
      title.textContent=a.dataset.gloss || entry.title
      snippet.textContent=a.dataset.hint
      jump.textContent=a.hash ? 'Open passage →' : 'Open note →'
    }
    jump.href=a.href
    jump.searchHit=a.searchHit
    jump.dataset.origin=a.previousElementSibling?.matches('.citation') ? a.previousElementSibling.id : ''
    a.setAttribute('aria-describedby',snippet.id)
    a.setAttribute('aria-expanded','true')
    popup.style.width=''
    body.style.maxHeight=''
    popup.hidden=false
    body.scrollTop=0
    const r=a.getBoundingClientRect()
    const rail=!narrow.matches && a.closest('.rail')
    const edge=document.documentElement.clientWidth || innerWidth
    const vh=Math.min(innerHeight,window.visualViewport?.height || innerHeight)
    const pad=12
    const gap=8
    // Anchor sidebar links beside their rail toward the reading column without covering the row.
    if (rail) {
      const bounds=rail.getBoundingClientRect()
      const isLeftRail=rail.classList.contains('library') || bounds.left+bounds.width/2<edge/2
      const w=popup.offsetWidth
      const maxH=vh-pad*2
      if (popup.offsetHeight>maxH) body.style.maxHeight=Math.max(140,Math.floor(maxH))+'px'
      const h=popup.offsetHeight
      const rawLeft=isLeftRail ? bounds.right+10 : bounds.left-w-10
      const left=Math.max(pad,Math.min(edge-w-pad,rawLeft))
      const top=Math.max(pad,Math.min(vh-h-pad,r.top-10))
      const oy=Math.round(Math.max(14,Math.min(h-14,r.top+r.height/2-top)))
      popup.dataset.side=isLeftRail ? 'right' : 'left'
      popup.style.transformOrigin=(isLeftRail ? '0 ' : '100% ')+oy+'px'
      popup.style.left=Math.round(left)+'px'
      popup.style.top=Math.round(top)+'px'
      corridor={r,card:popup.getBoundingClientRect(),axis:'x',side:popup.dataset.side}
      return
    }
    // Obsidian-style trigger-anchored card: directly below the hovered link, flipping above if tight.
    const w=popup.offsetWidth
    let h=popup.offsetHeight
    const below=vh-r.bottom
    const above=r.top
    const placeAbove=below<h+16 && above>below
    const room=(placeAbove ? above : below)-gap-pad
    if (h>room) {
      body.style.maxHeight=Math.min(Math.max(110,Math.floor(room)),Math.max(80,vh-2*pad-2))+'px'
      h=popup.offsetHeight
    }
    const mainBox=!narrow.matches ? main.getBoundingClientRect() : null
    const minL=mainBox && mainBox.width>=w+20 ? Math.max(pad,mainBox.left+10) : pad
    const maxL=mainBox && mainBox.width>=w+20 ? Math.min(edge-w-pad,mainBox.right-w-10) : edge-w-pad
    const left=Math.max(minL,Math.min(maxL,r.left-8))
    const top=placeAbove ? Math.max(pad,r.top-h-gap) : Math.max(pad,Math.min(vh-h-pad,r.bottom+gap))
    const ox=Math.round(Math.max(14,Math.min(w-14,r.left+r.width/2-left)))
    popup.dataset.side=placeAbove ? 'above' : 'below'
    popup.style.transformOrigin=ox+'px '+(placeAbove ? '100%' : '0')
    popup.style.left=Math.round(left)+'px'
    popup.style.top=Math.round(top)+'px'
    corridor={r,card:popup.getBoundingClientRect(),axis:'y',side:popup.dataset.side}
  }
  // Keep the floating card reachable as the pointer crosses from trigger to preview card.
  document.addEventListener('pointermove',e=>{
    if (!corridor || e.pointerType!=='mouse') return
    const {r,card,axis,side}=corridor
    const x=e.clientX, y=e.clientY
    if (popup.contains(e.target) || source?.contains(e.target)) {
      clearTimeout(timer)
      return
    }
    let within=false
    if (axis==='y') {
      const yMin=side==='below' ? r.bottom-2 : card.bottom-2
      const yMax=side==='below' ? card.top+2 : r.top+2
      within=y>=yMin && y<=yMax && x>=Math.min(r.left,card.left)-14 && x<=Math.max(r.right,card.right)+14
    } else {
      const start=side==='right' ? r.right : r.left
      const end=side==='right' ? card.left : card.right
      const span=end-start
      const t=Math.abs(span)<1 ? 0.5 : (x-start)/span
      within=t>=0 && t<=1 &&
        y>=r.top+(card.top-r.top)*t-14 &&
        y<=r.bottom+(card.bottom-r.bottom)*t+14
    }
    if (within) {
      clearTimeout(timer)
      timer=setTimeout(hideUnlessFocused,700)
    } else if (!popup.contains(document.activeElement) && source!==document.activeElement) {
      // Don't keep resetting the normal hide timer when moving away.
      corridor=null
      later()
    }
  },{passive:true})
  document.addEventListener('pointerdown',e=>{
    touch=e.pointerType==='touch'||e.pointerType==='pen'
    if(!popup.contains(e.target) && !source?.contains(e.target)) dismiss()
  },true)
  for (const a of page.querySelectorAll('a[href]')) {
    if (!resolve(a) || (resolve(a)===current && !a.dataset.preview && !a.closest('.chapter-hits')) || a.closest('.terms')) continue
    a.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse' || popup.contains(document.activeElement))return
      clearTimeout(timer)
      clearTimeout(revealTimer)
      if(source===a && !popup.hidden)return
      const warm=!popup.hidden || performance.now()<warmUntil
      if(warm) show(a,true)
      else revealTimer=setTimeout(()=>show(a,false),200)
    })
    a.addEventListener('pointerleave',e=>{
      clearTimeout(revealTimer)
      if(e.pointerType==='mouse') later()
    })
    a.setAttribute('aria-keyshortcuts','Alt+ArrowDown')
    a.setAttribute('aria-haspopup','dialog')
    a.setAttribute('aria-controls','preview')
    a.addEventListener('focus',()=>{if(!touch && !a.dataset.restoring)show(a,true)})
    a.addEventListener('blur',later)
    a.addEventListener('click',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button)return
      if(touch && source!==a && (a.matches('.wiki,.relation,[data-definition]') || a.closest('.refs'))){
        e.preventDefault()
        show(a)
      } else if(source===a) dismiss()
    })
  }
  popup.addEventListener('pointerenter',()=>clearTimeout(timer))
  popup.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()})
  popup.addEventListener('focusin',()=>clearTimeout(timer))
  popup.addEventListener('focusout',later)
  function returnToText(){
    const original=source
    const focusInside=popup.contains(document.activeElement)
    dismiss()
    if(original && focusInside) {
      original.focus({preventScroll:true})
      dismiss()
    }
  }
  close.addEventListener('click',returnToText)
  jump.addEventListener('click',()=>{
    dismiss()
    if(jump.hash && jump.pathname===location.pathname && jump.hash===location.hash)restore()
  })
  document.addEventListener('keydown',e=>{
    touch=false
    if(e.key==='Escape'){
      if(source || revealTimer){
        clearTimeout(revealTimer)
        revealTimer=null
        if(source)return returnToText()
      }
      if(narrow.matches && !document.querySelector('dialog[open]')){
        const panel=[list,nav].find(el=>el.open)
        if(panel){
          panel.open=false
          panel.querySelector('summary').focus({preventScroll:true})
        }
      }
      return
    }
    const trigger=document.activeElement
    if(e.key==='ArrowDown' && e.altKey && trigger?.matches('.desk a[aria-keyshortcuts="Alt+ArrowDown"]')){
      e.preventDefault()
      if(source!==trigger) show(trigger,true)
      jump.focus({preventScroll:true})
      if(body.scrollHeight>body.clientHeight)body.scrollTop=body.scrollHeight
    } else if(e.key==='Tab' && source && popup.contains(document.activeElement) &&
            (e.shiftKey ? document.activeElement===close : document.activeElement===jump)){
      returnToText()
    }
  })
  document.addEventListener('scroll',e=>{
    if(popup.contains(e.target) || !source)return
    if(!touch && source===document.activeElement && source.matches(':focus-visible')){
      // Tabbing to an off-screen link scrolls the rail after the focus
      // event. Reposition the preview once its trigger has actually moved.
      const r=source.getBoundingClientRect()
      const box=source.closest('.chapter-list,.chapter-hits,.trail,.here nav')?.getBoundingClientRect()
      if(r.bottom>(box?.top??0) && r.top<(box?.bottom??innerHeight)){
        show(source,true)
        return
      }
    }
    dismiss()
  },{passive:true,capture:true})
  addEventListener('resize',dismiss)
  window.visualViewport?.addEventListener('resize',dismiss)
  addEventListener('pagehide',dismiss)
})()
