// Local DOM-only regression. No requests or script/resource loading from the network.
const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
for(const section of ['outreach','storefront']){
  const base=path.join(__dirname,section), read=f=>fs.readFileSync(path.join(base,f),'utf8');
  const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const {window}=new JSDOM(read('index.html'),{runScripts:'dangerously',virtualConsole:vc});
  const d=window.document, $=id=>d.getElementById(id), msg=()=>$('overall-pill').textContent;
  const fx=JSON.parse(read('scenarios.json')), sel=$('preset'), matrix=fx.matrix;
  const mail=section==='outreach', fields=mail?['p','s','r','c','g']:['f','w','model','dpi','safe','rev'];
  const groups=fields.map(k=>Array.from(d.querySelectorAll('[data-'+k+']')));
  const click=(k,v)=>d.querySelector('[data-'+k+'="'+v+'"]').click();
  const choose=id=>{sel.value=id;sel.dispatchEvent(new window.Event('change',{bubbles:true}));assert.equal(sel.value,id);};
  const log=()=>console.log(section,sel.value,msg(),$('verdict-note').textContent);
  assert.deepEqual(fx,JSON.parse($('scenarios').textContent));assert.deepEqual(errors,[]);
  if(mail){
    assert.match(msg(),/Keep the address.*relay timed out.*before retrying/);log();
    click('r','opt_out');assert.match(msg(),/timed out.*unsubscribed/);assert.doesNotMatch(msg(),/retry|Keep/);log();
    click('r','buyer_spec');click('s','bounce_550');assert.match(msg(),/Stop using.*no such user/);log();
    click('s','send_unknown');assert.match(msg(),/Do not resend.*before the server confirmed/);log();
  }else{
    assert.match(msg(),/Hold printing.*no camera cutout template for the Slate-7/);log();
    click('model','Slate-6');assert.match(msg(),/All three checks passed/);
    click('w','duplicate_replay');assert.match(msg(),/duplicate order notification/);log();
    assert.equal($('b-triggered').textContent,'0 actions');assert.equal($('b-total').textContent,'1 recorded');
    click('f','region_mismatch');click('model','Slate-7');click('rev','3');
    assert.match(msg(),/EU order.*duplicate.*revision 3/);assert.doesNotMatch(msg(),/camera cutout/);log();
    click('rev','4');assert.match(msg(),/EU order.*duplicate.*camera cutout/);
  }
  let combos=0,ready=0;
  function validate(){
    const active=groups.map((buttons,i)=>{
      const chosen=buttons.filter(b=>b.getAttribute('aria-pressed')==='true');assert.equal(chosen.length,1);
      return chosen[0].dataset[fields[i]];
    });
    const out=msg(),note=$('verdict-note').textContent, raw=Object.values(JSON.parse($('raw-json').textContent));
    assert.equal(out,$('verdict-title').textContent);assert.equal(sel.selectedOptions[0].textContent,$('selection-name').textContent);
    assert.doesNotMatch(out+note,/undefined|null|ISOLATE\/BLOCK|Current:|Gate [A-C1-5] \(/);
    let ok;
    if(mail){
      const [p,s,r,c,g]=active.map((k,i)=>matrix[['prospect','smtp','reply','cohort','signoff'][i]][k]);
      assert.deepEqual(raw,[p,s,r,c,g]);ok=p.allowed&&s.allowed&&!r.suppress_recipient&&c.allow_promotion&&g.allowed;
      const relay=p.allowed&&s.mode==='socks_450'&&!r.suppress_recipient&&c.allow_promotion&&g.allowed;
      assert.equal(/Keep the address|retrying/.test(out),relay);
      assert.equal(/Skip /.test(out),!p.allowed);
      assert.equal(/mail server record check out/.test(note),p.allowed);
      assert.equal(/accepted the sample/.test(note),s.allowed);
      assert.equal(/Stop emailing/.test(out),r.suppress_recipient);
      assert.equal(/review/.test(note),!r.suppress_recipient);
      assert.equal(/adopt the draft|Stop the campaign/.test(out),!c.allow_promotion);
      assert.equal(/sample passed/.test(note),c.allow_promotion);
      assert.equal(/Hold the quote/.test(out),!g.allowed);
      assert.equal(/approved the quote/.test(note),Boolean(g.signoff_id));
      assert.equal(/needs no signoff/.test(note),!g.requires_human_signoff);
      if(!s.allowed)assert.match(out,({socks_450:/relay timed out/,bounce_550:/no such user/,throttle_451:/slower rate/,pacing_cap:/hourly slots/,send_unknown:/Do not resend/})[s.mode]);
    }else{
      const f=matrix.fulfillment[active[0]],w=matrix.webhook[active[1]],m=matrix.manifest[active.slice(2).join('|')];
      assert.deepEqual(raw,[f,w,m]);ok=f.allowed&&w.accepted&&m.approved;
      assert.equal(/Withhold the shipping estimate/.test(out),!f.allowed);
      assert.equal(/order notification/.test(out),!w.accepted);
      assert.equal(/Hold printing/.test(out),!m.approved);
      assert.equal(/shipping estimate/.test(note),f.allowed);
      assert.equal(/order notification/.test(note),w.accepted);
      assert.equal(/print file passed/.test(note),m.approved);
      if(!m.approved)assert.match(out,({rejected_revision:/revision 3/,rejected_unmodeled_shell:/camera cutout template for the Slate-7/,rejected_low_dpi:/150 DPI/,rejected_safe_area:/printable area/})[m.status]);
    }
    assert.equal($('verdict-box').dataset.kind,ok?'ready':'blocked');
    assert.equal($('overall-pill').dataset.kind,ok?'ready':'blocked');
    assert.deepEqual(errors,[]);return ok;
  }
  for(const p of fx.presets){choose(p.id);assert.equal(validate(),p.all_pass);}
  $('next-preset').click();assert.equal(sel.value,fx.presets[0].id);
  function visit(i){
    if(i===groups.length){combos++;if(validate())ready++;return;}
    for(const button of groups[i]){button.click();visit(i+1);}
  }
  visit(0);assert.equal(combos,mail?1152:480);
  console.log(section,{presets:fx.presets.length,combos,ready,errors});window.close();
}
