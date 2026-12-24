// Sunlit Paper ink variant sync (shared with 1235357.github.io via localStorage['sunlit-paper-variant']).
(() => {
  const KEY = 'sunlit-paper-variant'
  const LEGACY_PREFIX = 'engineering-notes:'
  const TITLE = 'Switch paper ink: Sunlit Klein / Forest Ink'
  const read = () => {
    try { return localStorage.getItem(KEY) === 'forest' ? 'forest' : 'klein' } catch { return 'klein' }
  }
  const write = v => {
    try { localStorage.setItem(KEY, v) } catch {}
  }
  const scrubLegacy = () => {
    try { localStorage.removeItem(LEGACY_PREFIX + 'night') } catch {}
    document.documentElement.classList.remove('night')
    document.body?.classList.remove('night')
    document.documentElement.style.colorScheme = 'light'
  }
  const buttons = new Set()
  const syncButtons = variant => {
    const forest = variant === 'forest'
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(forest))
      btn.setAttribute('aria-label', forest ? 'Switch paper ink to Sunlit Klein' : 'Switch paper ink to Forest Ink')
      btn.title = TITLE
      const lbl = btn.querySelector('.paper-variant-label')
      if (lbl) lbl.textContent = forest ? 'Klein' : 'Forest'
    }
  }
  const apply = (variant, persist = false) => {
    const next = variant === 'forest' ? 'forest' : 'klein'
    scrubLegacy()
    if (next === 'forest') document.documentElement.dataset.paper = 'forest'
    else delete document.documentElement.dataset.paper
    if (persist) write(next)
    syncButtons(next)
    return next
  }
  const mount = () => {
    scrubLegacy()
    const nav = document.querySelector('header.paperbar nav')
    if (!nav || nav.querySelector('.paper-variant-btn')) return
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'paper-variant-btn'
    btn.title = TITLE
    const dot = document.createElement('span')
    dot.className = 'paper-variant-dot'
    dot.setAttribute('aria-hidden', 'true')
    const lbl = document.createElement('span')
    lbl.className = 'paper-variant-label'
    btn.append(dot, lbl)
    btn.addEventListener('click', () => {
      apply(document.documentElement.dataset.paper === 'forest' ? 'klein' : 'forest', true)
    })
    nav.append(btn)
    buttons.add(btn)
    syncButtons(read())
  }
  apply(read(), false)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true })
  else mount()
  addEventListener('storage', e => {
    if (!e.key || e.key === KEY) apply(read(), false)
  })
})()
