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
