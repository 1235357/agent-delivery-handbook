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
for (const file of fs.readdirSync(path.join(__dirname, 'notes'))) {
  if (!file.endsWith('.html') || file === 'index.html') continue
  const { window } = new JSDOM(read(file), {
    url: 'https://example.test/notes/' + file,
    runScripts: 'outside-only'
  })
  try {
    const { document } = window
    window.ResizeObserver = class { observe() {} }
    window.matchMedia = () => ({ matches: false, addEventListener() {} })
    window.HTMLElement.prototype.scrollIntoView = () => {}
    window.eval(network)
    window.eval(reader)
    const note = window.bookGraph[file]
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
    }
    assert.equal(document.querySelector('.sky-entry').hash, '#sky-' + note.n)
    const touch = new window.Event('pointerdown', { bubbles: true })
    touch.pointerType = 'touch'
    term.dispatchEvent(touch)
    const tap = new window.MouseEvent('click', { bubbles: true, cancelable: true })
    term.dispatchEvent(tap)
    assert.ok(tap.defaultPrevented && !popup.hidden, file)
    jump.click()
    assert.ok(popup.hidden, file)
    for (const [dest, quotes] of Object.entries(note.context)) {
      const n = window.bookGraph[dest].n
      quotes.forEach(({ label }, i) => {
        const id = 'ref-' + n + (i ? '-' + (i + 1) : '')
        const link = document.getElementById(id)?.nextElementSibling
        assert.equal(link?.pathname, '/notes/' + dest, file + '#' + id)
        assert.equal(link.textContent.trim().replace(/\s+/g, ' '), label, file + '#' + id)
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
