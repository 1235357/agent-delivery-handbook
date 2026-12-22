// A small neighbourhood, calculated from the same links as the chapter rails.
const graph = window.bookGraph
const hub = document.querySelector('.neighbourhood')
if (hub && graph) {
  const topics = [['Search',3],['Access',12],['Agents',23],['Support',35],['Video',43]]
  const menu = hub.querySelector('[role=group]')
  const frame = hub.querySelector('.map')
  function make(tag, parent, text='', cls='') {
    const e = document.createElement(tag)
    e.textContent = text
    e.className = cls
    parent.append(e)
    return e
  }
  function paint(file) {
    const data = graph[file]
    for(const b of menu.children) b.setAttribute('aria-pressed',String(b.dataset.file===file))
    frame.replaceChildren()
    function side(kind,items) {
      const col = make('div',frame,'','branch')
      make('small',col,kind)
      for(const target of items) {
        const a = make('a',col,graph[target].title)
        a.href = target+(kind==='Backlinks'?'#ref-'+data.n:'')
        a.title = graph[target].intro
      }
    }
    side('Backlinks',data.incoming)
    const center = make('a',frame,'','hub')
    center.href = file
    make('small',center,'Chapter '+String(data.n).padStart(2,'0'))
    make('strong',center,data.title)
    make('span',center,'Read →')
    side('Outgoing links',data.out)
    hub.querySelector('p').textContent=data.intro
  }
  for(const [title,index] of topics) {
    const b = make('button',menu,title)
    b.type='button'
    b.dataset.file=Object.keys(graph).find(f=>graph[f].n===index)
    b.addEventListener('click',()=>paint(b.dataset.file))
  }
  paint(menu.children[0].dataset.file)
  hub.hidden=false
  hub.closest("details").hidden=false
}
