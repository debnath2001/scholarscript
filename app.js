'use strict';
(()=>{
const $=id=>document.getElementById(id),core=ScholarCore;
const paths={
 pen:'M14 5l5 5M4 15L16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM13 21h8',
 profiles:'M3 5h7l2 2h9v13H3zM7 11h10M7 15h6',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
 key:'M14 13a5.6 5.6 0 1 0-3-3L3 18v3h4v-3h3v-2zM16.5 7.5h.1',
 gear:'M10 2h4l.6 2.6 2.3 1.3 2.5-.8 2 3.5-1.9 1.8v3.2l1.9 1.8-2 3.5-2.5-.8-2.3 1.3L14 22h-4l-.6-2.6-2.3-1.3-2.5.8-2-3.5 1.9-1.8v-3.2L2.6 8.6l2-3.5 2.5.8 2.3-1.3zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 cloud:'M6 18a5 5 0 1 1-.4-10A7 7 0 0 1 19 10a4 4 0 0 1-1 8M8 15l3 3 5-6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 sliders:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6M16 5h6M19 17v4M17 19h4',
 file:'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h5',
 upload:'M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5',
 download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 flask:'M9 3h6m-5 0v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 bookmark:'M6 3h12v18l-6-4-6 4z',
 shield:'M12 2Q7 5 4 5v7q0 6 8 10 8-4 8-10V5q-3 0-8-3M8.5 12l2.5 2.5 5-5',
 chevron:'M5 9l7 7 7-7',plus:'M12 4v16M4 12h16',x:'M5 5l14 14M5 19L19 5',
 wand:'M2 19L15 6l3 3L5 22zM12 9l3 3M6 3v5M3.5 5.5h5M19 14v5m-2.5-2.5h5M20 2v3m-1.5-1.5h3',
 archive:'M3 3h18v5H3zM5 8v13h14V8m-9 4h4'
};
function icons(scope=document){
  scope.querySelectorAll('i[data-icon]').forEach(i=>{i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i.dataset.icon]+'"/></svg>'});
}
icons();
let ribbon='';
for(let j=0;j<38;j++){
  const t=j/37;
  ribbon+='<path fill="none" stroke="'+(j<18?'#9883ed':'#b69ae8')+'" stroke-opacity=".36" stroke-width=".9" d="M0 '+(115+70*t)+' C315 '+(40+200*t)+' 433 '+(200-220*t)+' 700 '+(86-40*t)+' S975 '+(-40+290*t)+' 1220 '+(28-125*t)+'"/>';
}
$('wave').innerHTML=ribbon;
const initial=()=>({format:'ScholarScript-1',draft:'',revision:'',profile:'default',mode:'Academic editing',level:'Balanced',model:'',profiles:[],history:[],generation:0});
const builtIn={id:'default',name:'Academic default',guide:'Use clear, restrained academic language. Lead with evidence, vary sentence length and keep the strength of each claim proportional to the evidence.',samples:''};
let state=initial(),db,key='',locked=false,writing=0,toastTimer,busy=false,controller;
let statusBefore='';
function message(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4700)}
function status(t,bad=false){$('saveText').textContent=t;$('save').classList.toggle('danger',bad);statusBefore=t}
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n}
function action(label,fn,cls){let b=node('button',label,cls);b.onclick=fn;return b}
function show(title,html){
  $('modalTitle').textContent=title;$('body').innerHTML=html+'<p role="alert" id="error" class="danger" hidden></p>';icons($('body'));
  if(!$('modal').open)$('modal').showModal();
}
function problem(msg){if(!$('modal').open)return message(msg);$('error').hidden=false;$('error').textContent=msg;$('error').scrollIntoView({block:'nearest'})}
const close=()=>$('modal').close();
$('close').onclick=close;
$('modal').onclose=()=>{if(!$('modal').open){$('body').replaceChildren();if(activeJob==='style'||activeJob==='test')controller?.abort()}};
function download(name,content,type='application/json'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function backup(){download('ScholarScript-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(state))}
$('backup').onclick=backup;
function save(){
  if(locked||!db)return;
  const expected=state.generation++;
  status('Saving…');writing++;
  try{
    const snapshot=structuredClone(state),tx=db.transaction('desk','readwrite'),table=tx.objectStore('desk'),r=table.get('workspace');
    r.onsuccess=()=>{
      if((r.result?.generation||0)!==expected){locked=true;tx.abort();return}
      table.put(snapshot,'workspace');
    };
    tx.oncomplete=()=>{if(!--writing&&!locked)status('Saved locally')};
    tx.onabort=()=>{writing--;status(locked?'Another tab changed this workspace. Back up and reload.':'Save failed. Export a backup.',true);locked=true};
  }catch{locked=true;status('Save failed. Export a backup.',true)}
}
function openDesk(){return new Promise((resolve,reject)=>{
  const r=indexedDB.open('scholarscript-studio',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('desk');
  r.onerror=reject;r.onblocked=reject;r.onsuccess=()=>{db=r.result;const q=db.transaction('desk').objectStore('desk').get('workspace');q.onerror=reject;q.onsuccess=()=>resolve(q.result)};
})}
const active=()=>state.profiles.find(p=>p.id===state.profile)||builtIn;
function updateOptions(){
  $('profile').replaceChildren(...[builtIn,...state.profiles].map(p=>new Option(p.name,p.id)),new Option('+ Create profile…','new'));
  $('profile').value=active().id;$('mode').value=state.mode;$('level').value=state.level;
  if($('verb'))$('verb').textContent=state.mode==='Notes to prose'?'Write prose':'Rewrite text';
}
function qty(n,unit){return n.toLocaleString()+' '+unit+(n===1?'':'s')}
function count(s){return qty(core.words(s).length,'word')+'   ·   '+qty(s.length,'character')}
function refresh(){
  let a=state.draft,b=state.revision;
  $('draftCount').textContent=count(a);$('revisionCount').textContent=count(b);
  $('empty').hidden=!!b;$('example').hidden=!!a;
  $('copy').disabled=$('download').disabled=!b.trim();$('clear').disabled=!a;$('record').disabled=!(a||b);
  const ready=!!(a.trim()&&b.trim()),audit=$('audit');audit.replaceChildren();
  const report=ready?core.compare(a,b):null;
  let flags=false;
  for(const k of ['citations','numbers']){
    const chip=$(k),name=k[0].toUpperCase()+k.slice(1);
    chip.className='';chip.textContent=name+'  —';
    if(!ready)continue;
    const r=report[k],changed=r.missing.length||r.added.length;
    chip.className=changed?'warn':r.count?'ok':'';
    chip.textContent=name+' · '+(changed?'Review':r.count?r.count+' matched':'None found');
    if(changed){
      flags=true;audit.append(node('strong',name));
      for(const [label,arr] of [['Missing',r.missing],['Added',r.added]])if(arr.length)audit.append(node('p',label+'  ·  '+arr.slice(0,30).join('   |   ')+(arr.length>30?' …':'')));
    }
  }
  if(!flags)audit.append(node('p',ready?'No differences found in recognized citations and numbers.':'Add original and revised text to compare citations and numbers.'));
  audit.append(node('p','This checks common author–year and bracketed citations and numeric strings, including citation years. Check units, attribution, meaning and sources yourself.','meta'));
  return flags;
}
function loadEditors(){
  $('draft').value=state.draft;$('revision').value=state.revision;updateOptions();refresh();
}
function page(id){
  document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===id);b.setAttribute('aria-pressed',b.dataset.page===id)});
  $('title').textContent={studio:'Writing studio',profiles:'Style profiles',history:'History'}[id];
  if(id==='profiles')profiles();if(id==='history')history();
  window.scrollTo(0,0);
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>page(b.dataset.page));
for(const k of ['draft','revision'])$(k).oninput=()=>{state[k]=$(k).value;refresh();save()};
for(const k of ['profile','mode','level'])$(k).onchange=()=>{
  if(k==='profile'&&$('profile').value==='new'){updateOptions();return profileDialog()}
  state[k]=$(k).value;updateOptions();save();
};
function snapshot(source){
  if(!state.draft.trim()&&!state.revision.trim())return false;
  if(state.history[0]?.draft===state.draft&&state.history[0]?.revision===state.revision)return true;
  state.history.unshift({draft:state.draft,revision:state.revision,at:Date.now(),source,mode:state.mode,profile:active().name});
  state.history.length=Math.min(state.history.length,40);return true;
}
$('record').onclick=$('savePair').onclick=()=>{if(snapshot('Manual save')){save();message('Version saved in History.');history()}else message('Enter some text first.')};
function replaceDraft(t){
  if((state.draft||state.revision)&&!confirm('Save the current text to History and replace both panels?'))return;
  snapshot('Before replacement');state.draft=t;state.revision='';loadEditors();save();$('draft').focus();
}
$('example').onclick=()=>replaceDraft('In order to assess the effect of surface cover on soil moisture, we compared mulched and bare plots over 30 days. The mulched plots had an average moisture content of 24%, compared with 19% in bare plots.\\n\\nPrevious observations suggest that surface residues may reduce evaporation (Example et al., 2024). Due to the fact that this study covered a single season, the findings may not extend to other rainfall regimes.'.replaceAll('\\n','\n'));
$('clear').onclick=()=>{if(confirm('Clear the original text? A copy will be saved in History.')){snapshot('Before clearing');state.draft='';loadEditors();save()}};
$('upload').onclick=()=>$('draftFile').click();
async function readText(file){
  if(!file||!/\.(txt|md|markdown)$/i.test(file.name)||file.size>1000000)throw Error('Choose a TXT or Markdown file up to 1 MB.');
  const t=await file.text();if(!t.trim()||t.includes('\0'))throw Error('Choose a nonempty UTF-8 text file.');return t;
}
$('draftFile').onchange=async e=>{try{replaceDraft(await readText(e.target.files[0]))}catch(err){message(err.message)}e.target.value=''};
$('download').onclick=()=>download('revision.md',state.revision,'text/markdown');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(state.revision);message('Copied revision.')}catch{$('revision').select();message('Press Ctrl+C or ⌘C to copy the selected text.')}};
function collapse(){
  document.querySelectorAll('.editor.focus').forEach(el=>{el.classList.remove('focus');const b=el.querySelector('.expand');b.title=b.getAttribute('aria-label');b.innerHTML='<i data-icon="expand"></i>';icons(b);b.focus()});
  document.querySelectorAll('header,main>div,.controls,.editor,#integrity,.under').forEach(n=>n.inert=false);
}
document.querySelectorAll('.expand').forEach(b=>b.onclick=()=>{
  const el=b.closest('.editor');if(el.classList.contains('focus'))return collapse();
  el.classList.add('focus');b.title='Close expanded editor';b.innerHTML='<i data-icon="x"></i>';icons(b);
  document.querySelectorAll('header,main>div,.controls,.editor:not(.focus),#integrity,.under').forEach(n=>n.inert=true);
  el.querySelector('textarea').focus();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open)collapse()});
function applyRevision(text,source){
  if(state.revision)snapshot('Before revision');
  state.revision=text;$('revision').value=text;snapshot(source);save();
  const flags=refresh();$('integrity').open=flags;
  if(innerWidth<=700)$('right').scrollIntoView({block:'center'});
  message(flags?'Review the flagged changes below.':source+' complete. Review the text before using it.');
}
$('quick').onclick=()=>{
  if(busy)return message('Finish or cancel the current request first.');
  if(!state.draft.trim())return message('Add a draft or try the example first.');
  const t=core.polish(state.draft);
  if(t===state.draft)return message('No basic spacing or wordiness fixes found. Connect Gemini for deeper editing.');
  applyRevision(t,'Local polish');
};
// Model selection and connection status only live in this tab.
let resolvedModel='',activeJob='';
function forgetKey(){
  controller?.abort();key='';resolvedModel='';
  if($('secret'))$('secret').value='';
  $('apiState').textContent='Connect Gemini';
}
function geminiDialog(){
  if(busy)return message('Finish or cancel the current request before changing your key.');
  show('Connect Gemini',
    '<p>Enter a restricted <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio key</a>. It stays in memory until you reload, leave this site or disconnect.</p>'+
    '<label>Gemini API key<input id="secret" type="password" autocomplete="off" placeholder="Paste your API key" spellcheck="false"></label>'+
    '<label>Model ID (optional)<input id="model" placeholder="Automatic · stable Gemini Flash" spellcheck="false"></label>'+
    '<div class="row wrap"><button class="outline link" id="testKey"><i data-icon="key"></i>Test API key</button><small>Uses one short generation</small></div>'+
    '<p class="note" id="testStatus" role="status">The test asks Gemini to reply OK. Your draft and samples stay here.</p>'+
    '<p class="meta">Requests go directly to Google. Rewriting sends your draft, guide and statistics. Analysis sends samples. Only share authorized material. Google’s <a target="_blank" rel="noopener noreferrer" href="https://ai.google.dev/gemini-api/terms">terms</a> and charges may apply.</p>'+
    '<div class="row between wrap"><button id="disconnect" class="danger">Disconnect</button><button id="useKey" class="primary">Use for this tab</button></div>');
  const input=$('secret'),model=$('model'),test=$('testKey'),use=$('useKey'),status=$('testStatus');
  const info='The test asks Gemini to reply OK. Your draft and samples stay here.';
  let verified='';
  model.value=state.model;$('disconnect').hidden=!key;
  if(key)input.placeholder='Key in memory · paste to replace';
  function feedback(text,kind='note'){status.textContent=text;status.className=kind}
  if(key&&resolvedModel)feedback('Last successful model · '+resolvedModel+'. Test again to check current access.');
  input.oninput=model.oninput=()=>{verified='';$('error').hidden=true;feedback(info)};
  function read(){
    const secret=input.value.trim()||key,m=model.value.trim();
    if(!secret||/\s/.test(secret)){feedback('Enter an API key without spaces.','danger');input.focus();return}
    if(m&&!/^gemini-[a-z0-9._-]+$/i.test(m)){feedback('Use a model ID beginning with gemini- or leave it blank.','danger');model.focus();return}
    return {secret,m};
  }
  test.onclick=async()=>{
    if(activeJob==='test'){controller.abort();return}
    if(busy)return;
    const pair=read();if(!pair)return;
    verified='';input.disabled=model.disabled=use.disabled=true;
    const start=performance.now();
    try{
      const res=await callGemini(test,'test',undefined,{key:pair.secret,model:pair.m,progress:status});
      if(!res||!test.isConnected)return;
      verified=res.model;
      feedback('✓ Key works · '+verified+' replied in '+((performance.now()-start)/1000).toFixed(1)+' s. Select “Use for this tab” to continue.','note');
    }finally{input.disabled=model.disabled=use.disabled=false}
  };
  use.onclick=()=>{
    const pair=read();if(!pair||busy)return;
    resolvedModel=verified;key=pair.secret;state.model=pair.m;input.value='';save();
    $('apiState').textContent=verified?'Gemini connected':'Gemini settings';
    close();message(verified?'Connected to '+verified+'.':'Key set for this tab. Test it anytime in Gemini settings.');
  };
  $('disconnect').onclick=()=>{forgetKey();close();message('Key removed from this tab.')};
}
$('connect').onclick=geminiDialog;
async function callGemini(button,task,payload,options={}){
  if(busy)return;
  busy=true;activeJob=task;
  const current=controller=new AbortController(),{signal}=current;
  const isTest=task==='test',start=performance.now(),limit=isTest?20:120;
  const timer=setTimeout(()=>current.abort(new DOMException('Timeout','TimeoutError')),limit*1000);
  const progress=options.progress||node('p','','note');
  if(!options.progress){
    progress.setAttribute('role','status');
    if(task==='write')document.querySelector('.controls').after(progress);
    else button.parentElement.after(progress);
  }
  const old=button.innerHTML;
  button.textContent=isTest?'Cancel test':'Cancel request';
  const cancel=()=>current.abort();
  if(!isTest)button.addEventListener('click',cancel);
  let step='Connecting to Google';
  const elapsed=()=>Math.floor((performance.now()-start)/1000);
  function paint(){
    progress.className='note';
    progress.textContent=step+' · '+elapsed()+' s of '+limit+' s time limit';
  }
  function onStage(stage,m){
    step=stage==='discover'?'Finding a Gemini model':(isTest?'Testing ':task==='style'?'Analyzing with ':'Rewriting with ')+m;
    paint();
  }
  const interval=setInterval(paint,1000);
  try{
    const result=await core.gemini({key:options.key??key,model:options.model??(resolvedModel||state.model),task,payload,signal,onStage});
    if(signal.aborted)return;
    if(!isTest){resolvedModel=result.model;$('apiState').textContent='Gemini connected'}
    return result;
  }catch(err){
    const detail=signal.aborted?(signal.reason?.name==='TimeoutError'?'No reply within '+limit+' seconds. Check your connection or try another model.':'Request cancelled.'):err.message;
    if(!isTest&&!signal.aborted){resolvedModel='';$('apiState').textContent='Gemini settings'}
    if(isTest){progress.className='danger';progress.textContent=detail}
    else if(button.isConnected)problem(detail);
  }finally{
    clearInterval(interval);clearTimeout(timer);busy=false;controller=null;activeJob='';
    button.removeEventListener('click',cancel);button.innerHTML=old;
    if(!options.progress)progress.remove();
    if(task==='write')updateOptions();
  }
}
$('rewrite').onclick=async()=>{
  if(busy)return;
  if(!state.draft.trim())return message('Add a draft or notes first.');
  if(!key)return geminiDialog();
  if(state.draft.length>40000)return message('Work in sections of 40,000 characters or fewer.');
  const p=active(),draft=state.draft,revision=state.revision,mode=state.mode,level=state.level;
  const res=await callGemini($('rewrite'),'write',{draft,guide:p.guide,measurements:p.samples?core.metrics(p.samples):undefined,mode:core.modes[state.mode],intensity:core.levels[state.level]});
  if(!res)return;
  if(state.draft!==draft||state.revision!==revision||active()!==p||state.mode!==mode||state.level!==level)return message('Your text or settings changed. Kept your edits.');
  applyRevision(res.result,res.model);
};
function profiles(){
  const root=$('profileList');root.replaceChildren();
  for(const p of [...state.profiles,builtIn]){
    const box=node('article',undefined,'panel item'),top=node('div',undefined,'row wrap'),buttons=node('div',undefined,'row wrap');
    top.append(node('h2',p.name),node('span',p.id===active().id?'Active profile':p.id==='default'?'Built in':'Saved locally','meta'));
    box.append(top,node('p',p.guide||'Uses sample statistics as style guidance.'));
    if(p.samples)box.append(node('p',stats(p.samples),'meta'));
    buttons.append(action('Use in studio',()=>{state.profile=p.id;updateOptions();save();page('studio')},'outline'));
    buttons.append(action(p===builtIn?'Customize':'Edit profile',()=>profileDialog(p)));
    buttons.append(action('Export',()=>download('ScholarScript-profile.json',JSON.stringify({format:'ScholarScript-profile-1',name:p.name,guide:p.guide,samples:p.samples}))));
    if(p!==builtIn)buttons.append(action('Delete',()=>{if(confirm('Delete this profile and its samples?')){state.profiles=state.profiles.filter(x=>x!==p);state.profile=active().id;save();updateOptions();profiles()}},'danger'));
    box.append(buttons);root.append(box);
  }
}
function stats(text){
  const m=core.metrics(text);
  return qty(m.words,'word')+' · '+qty(m.sentences,'sentence')+' · '+qty(m.paragraphs,'paragraph')+'\n'+m.mean+' words per sentence (SD '+m.sd+') · '+m.diversity+'% unique words';
}
function profileDialog(p){
  const existing=p&&p!==builtIn;
  show(existing?'Edit profile':'New style profile',
    '<label>Profile name<input maxlength="80" id="pname" placeholder="e.g. Critical soil science review"></label>'+
    '<label>Writing samples<textarea rows="5" id="samples" placeholder="Paste one or more samples, or upload files below."></textarea></label>'+
    '<div class="row between wrap"><button class="outline" id="files"><i data-icon="upload"></i>Add TXT or Markdown</button><input id="sampleFiles" type="file" hidden multiple accept=".txt,.md,.markdown"><button id="analyze" class="link"><i data-icon="spark"></i>Analyze with Gemini</button></div>'+
    '<div class="note" id="metrics"></div><label>Style guide<textarea rows="4" id="guide" placeholder="Describe the tone and style, or let Gemini analyze your samples."></textarea></label>'+
    '<p class="meta">Statistics are calculated here. Gemini analysis sends up to 40,000 characters of your samples to Google. You can save a profile without a key.</p>'+
    '<div class="row end wrap"><button id="cancelProfile">Cancel</button><button class="primary" id="saveProfile">Save and use</button></div>');
  $('pname').value=existing?p.name:p?'My academic style':'';
  $('samples').value=p?.samples||'';$('guide').value=p?.guide||'';
  const samples=$('samples'),guide=$('guide');
  function measure(){$('metrics').textContent=samples.value.trim()?stats(samples.value):'Add a sample to see sentence length, variation and vocabulary diversity.'}
  let pending;
  samples.oninput=()=>{clearTimeout(pending);pending=setTimeout(()=>{if(samples.isConnected)measure()},200)};measure();
  $('files').onclick=()=>$('sampleFiles').click();
  $('sampleFiles').onchange=async e=>{
    try{
      const files=[...e.target.files];if(files.reduce((n,f)=>n+f.size,0)>3000000)throw Error('Add up to 3 MB in one batch.');
      const values=await Promise.all(files.map(readText));if(!samples.isConnected)return;
      samples.value=[samples.value,...values].filter(Boolean).join('\n\n');measure();
    }catch(err){problem(err.message)}e.target.value='';
  };
  $('analyze').onclick=async()=>{
    if(activeJob==='style'){controller.abort();return}
    if(busy)return;
    if(!samples.value.trim())return problem('Add some writing samples first.');
    if(!key)return problem('Save this profile first, then connect Gemini and reopen the profile to analyze your samples.');
    const s=samples.value,g=guide.value;
    if(g&&!confirm('Replace the current style guide with Gemini’s analysis?'))return;
    $('error').hidden=true;
    const res=await callGemini($('analyze'),'style',{sample:s.slice(0,40000)});
    if(res&&guide.isConnected&&guide.value===g&&samples.value===s)guide.value=res.result;
  };
  $('cancelProfile').onclick=close;
  $('saveProfile').onclick=()=>{
    const name=$('pname').value.trim();
    if(!name||!(samples.value.trim()||guide.value.trim()))return problem('Give the profile a name and add samples or a guide.');
    if(busy)return problem('Wait for the request to finish or cancel it before saving.');
    const entry={id:existing?p.id:crypto.randomUUID(),name,guide:guide.value.trim(),samples:samples.value.trim()};
    if(existing)state.profiles[state.profiles.indexOf(p)]=entry;else state.profiles.unshift(entry);
    state.profile=entry.id;save();updateOptions();close();page('studio');message('Profile selected. Gemini will use it for writing.');
  };
}
$('new').onclick=()=>profileDialog();
function history(){
  const list=$('versions');list.replaceChildren();
  if(!state.history.length)list.append(node('p','No versions yet. Generate a revision or save your current draft to start a history.','panel item'));
  state.history.forEach((v,index)=>{
    const box=node('article',undefined,'panel item'),top=node('div',undefined,'row wrap'),tools=node('div',undefined,'row wrap');
    top.append(node('h2',v.source),node('span',new Date(v.at).toLocaleString(),'meta'));
    box.append(top,node('p',v.mode+' · '+v.profile,'meta'));
    const text=v.revision||v.draft;box.append(node('p',text.slice(0,300)+(text.length>300?'…':'')));
    tools.append(action('Restore',()=>{
      snapshot('Before restore');state.draft=v.draft;state.revision=v.revision;state.mode=v.mode;
      state.profile=state.profiles.find(p=>p.name===v.profile)?.id||'default';loadEditors();save();page('studio');message('Text restored.');
    },'outline'),action('Download',()=>download('version.md',v.draft+'\n\n---\n\n'+v.revision,'text/markdown')),action('Delete',()=>{if(confirm('Remove this saved version?')){state.history.splice(index,1);save();history()}},'danger'));
    box.append(tools);list.append(box);
  });
}
$('settings').onclick=()=>{
  show('Workspace settings','<p>Your draft, revision, writing profiles and history are stored in this browser on this site. They normally survive closing the tab. Clearing site data, private browsing or storage eviction can remove them.</p><div class="note" id="summary"></div><p>Export a plain JSON backup before changing browsers or devices. It contains your writing samples and manuscripts. Keep it private. Your Gemini key is excluded.</p><div class="row wrap"><button class="primary" id="export">Export backup</button><button class="outline" id="restore">Restore backup</button></div><div class="row between wrap"><button id="apiSettings" class="link">Gemini settings</button><button id="reset" class="danger">Clear local workspace</button></div>');
  $('summary').textContent=statusBefore+' · '+state.profiles.length+' custom profiles · '+state.history.length+' versions';
  $('export').onclick=backup;$('restore').onclick=()=>pick('backup');$('apiSettings').onclick=geminiDialog;
  $('reset').onclick=()=>{
    if(locked||!db)return problem('Storage unavailable or changed. Reload before clearing.');
    if(!confirm('Permanently remove this site’s drafts, history, profiles and samples from this browser?'))return;
    forgetKey();state={...initial(),generation:state.generation};save();loadEditors();close();page('studio');
  };
};
let importing;
function pick(kind){importing=kind;$('json').click()}
$('profileImport').onclick=()=>pick('profile');
function validate(v){
  const str=x=>{if(typeof x!=='string')throw Error();return x};
  const prof=x=>({id:crypto.randomUUID(),name:str(x.name).slice(0,80)||'Imported profile',guide:str(x.guide),samples:str(x.samples)});
  if(importing==='profile'&&v.format==='ScholarScript-profile-1')return prof(v);
  if(importing!=='backup'||v.format!=='ScholarScript-1'||!Object.hasOwn(core.modes,v.mode)||!Object.hasOwn(core.levels,v.level))throw Error();
  const profiles=v.profiles.map(prof),profile=profiles[v.profiles.findIndex(x=>x.id===v.profile)]?.id||'default';
  const versions=v.history.slice(0,40).map(x=>({draft:str(x.draft),revision:str(x.revision),profile:str(x.profile),source:str(x.source),at:Number(x.at),mode:Object.hasOwn(core.modes,x.mode)?x.mode:'Academic editing'}));
  return {...initial(),draft:str(v.draft),revision:str(v.revision),profile,profiles,history:versions,mode:v.mode,level:v.level,model:/^gemini-[a-z0-9._-]+$/i.test(v.model)?v.model:'',generation:state.generation};
}
$('json').onchange=async e=>{
  try{
    let file=e.target.files[0];if(!file)return;
    const data=validate(JSON.parse(await file.text()));
    if(importing==='profile'){state.profiles.unshift(data);state.profile=data.id;save();updateOptions();profiles();message('Profile imported.');return}
    if(!confirm('Replace this workspace with the backup? Export your current work first if you want to keep it.'))return;
    resolvedModel='';state=data;save();loadEditors();close();page('studio');message('Backup loaded.');
  }catch{problem('Choose a valid ScholarScript '+importing+' JSON file.')}finally{e.target.value=''}
};
window.addEventListener('pagehide',()=>{forgetKey();if($('secret'))close()});
document.body.inert=true;
openDesk().then(value=>{if(value)state=value;status(value?'Saved locally':'Autosave on')}).catch(()=>{locked=true;status('Storage unavailable. Export a backup.',true)}).finally(()=>{loadEditors();document.body.inert=false});
})();
