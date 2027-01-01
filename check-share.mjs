// Run the isolated, fixed-revision Browser RAG example from Engineering Note 09.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const repo = process.argv[2]
assert.ok(repo, 'Usage: node check-share.mjs <portfolio checkout>')
const revisions = [
  '466bf456b225d842d229483ec2151a3d667e6162',
  '982297f89e27c223540b95943dbf66d4be7db196',
  'f3b30748ee7b69ccb8947b3a363582d62c07658e'
]
const article = readFileSync(new URL('./notes/09-structured-data-rag.html', import.meta.url), 'utf8')
const matrix = article.split('<table id="share-replay">')[1].split('</table>')[0]
const cells = [...matrix.matchAll(/<td>([^<]+)<\/td>/g)].map(m => m[1])
assert.equal(cells.length, 12)
assert.deepEqual([...matrix.matchAll(/<th scope="col">(\w+)<\/th>/g)].slice(1).map(m=>m[1]), revisions.map(s=>s.slice(0,7)))
let baseline
for (const [index, sha] of revisions.entries()) {
  const dir = mkdtempSync(join(tmpdir(), 'share-'))
  try {
    const modules = ['notebook-corpus', 'notebook-engine', 'bm25-retrieval']
    if (index === 2) modules.push('notebook-expectations')
    for (const name of modules) {
      const file = name + '.mjs'
      const source = execFileSync('git', ['--no-replace-objects','-C',repo,'show',sha+':browser-rag/'+file])
      writeFileSync(join(dir,file),source)
    }
    const load = name => import(pathToFileURL(join(dir,name+'.mjs')).href)
    const { STRUCTURED_TABLES, PRESET_QUESTIONS } = await load('notebook-corpus')
    const { runStructuredTableLookup } = await load('notebook-engine')
    const t = STRUCTURED_TABLES.find(x=>x.id==='tbl-segment-fy2025')
    const q = PRESET_QUESTIONS.find(x=>x.id==='preset-segment-fy2025').query
    const labels = t.rows.map(r=>r['Operating Segment'])
    assert.deepEqual(labels,['Data Center Compute','Edge and Campus Networking','Sovereign Cloud Systems'])
    baseline ??= structuredClone([q,t.rows])
    assert.deepEqual([q,t.rows],baseline)
    const [compute,network] = t.rows
    const inputs = [t.rows,[...t.rows].reverse(),[compute,network],[compute,network,compute]]
    for (const [i,rows] of inputs.entries()) {
      const response = runStructuredTableLookup([{...t,rows}], q)
      const [total,share] = response.computedMetrics
      let result
      if (!share) {
        assert.equal(response.evidenceIncomplete,true)
        assert.equal(response.matched,false)
        assert.equal(response.computedMetrics.length,0)
        result = 'No share'
      } else {
        const sum = rows.reduce((a,r)=>a+r['FY2025 ($M)'],0)
        assert.equal(total.value,'$'+sum.toLocaleString('en-US')+'M')
        const target = rows.find(r=>share.label.startsWith(r['Operating Segment']))
        assert.ok(target,share.label)
        assert.equal(share.value,(target['FY2025 ($M)']/sum*100).toFixed(2)+'%')
        result = target['Operating Segment'].split(' ').at(-1)+' '+share.value
      }
      assert.equal(result,cells[3*i+index])
      console.log(sha.slice(0,7),i+1,result)
    }
    if (index === 2) {
      const year = 'FY2025 ($M)'
      const copy = structuredClone(t.rows)
      assert.equal(t.pageNumber,2)
      assert.deepEqual(copy.map(row=>row[year]),[11240,2190,1390])
      ;[copy[0][year],copy[1][year]] = [copy[1][year],copy[0][year]]
      assert.deepEqual(copy.map(row=>row['Operating Segment']),labels)
      const trace = article.split('<fieldset class="money-trace">')[1].split('</fieldset>')[0]
      for (const [rows,view] of [[t.rows,'faithful'],[copy,'crossed']]) {
        const response = runStructuredTableLookup([{...t,rows}], q)
        const [total,share] = response.computedMetrics
        assert.equal(total.value,'$14,820M')
        assert.ok(share.label.startsWith(labels[0]))
        assert.equal(share.value,view === 'crossed' ? '14.78%' : '75.84%')
        const values = rows.slice(0,2).map(row=>'$'+row[year].toLocaleString('en-US'))
        const printed = [...trace.matchAll(/<b class="(faithful|crossed)">([^<]+)<\/b>/g)]
        assert.deepEqual(printed.filter(m=>m[1]===view).map(m=>m[2]),values)
        const caption = trace.split('<div class="'+view+'">')[1].split('</div>')[0]
        assert.ok(caption.includes(values[0]+' ÷ '+total.value.slice(0,-1)+' = <strong>'+share.value+'</strong>'))
        console.log(sha.slice(0,7),view,share.label,share.value)
      }
    }
  } finally {
    rmSync(dir,{recursive:true,force:true})
  }
}
