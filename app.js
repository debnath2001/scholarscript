'use strict';
(()=>{
const $=id=>document.getElementById(id),core=ScholarCore;
const paths={
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 split:'M3 4h7v16H3zM14 4h7v16h-7z',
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
const initial=()=>({format:'ScholarScript-1',draft:'',revision:'',profile:'default',mode:'Academic editing',level:'Balanced',model:'',engine:'flash',routerModel:'',profiles:[],history:[],generation:0});
const builtIn={id:'default',name:'Academic default',guide:'Use clear, restrained academic language. Lead with evidence, vary sentence length and keep the strength of each claim proportional to the evidence.',samples:''};
let state=initial(),db,locked=false,writing=0,toastTimer,busy=false,controller;
let statusBefore='';
function message(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4700)}
function status(t,bad=false){$('saveText').textContent=t;$('save').classList.toggle('danger',bad);statusBefore=t}
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n}
function action(label,fn,cls){let b=node('button',label,cls);b.onclick=fn;return b}
function show(title,html){
  $('modal').classList.remove('wide');
  $('modalTitle').textContent=title;$('body').innerHTML=html+'<p role="alert" id="error" class="danger" hidden></p>';icons($('body'));
  if(!$('modal').open)$('modal').showModal();
}
function problem(msg){if(!$('modal').open)return message(msg);$('error').hidden=false;$('error').textContent=msg;$('error').scrollIntoView({block:'nearest'})}
const close=()=>$('modal').close();
$('close').onclick=close;
$('modal').onclose=()=>{if(!$('modal').open){$('body').replaceChildren();if(activeJob==='style'||activeJob==='test'||activeJob==='compare')controller?.abort()}};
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
  syncModels();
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
  document.querySelectorAll('header,main>div,.toolbox,.editor,#integrity,.under').forEach(n=>n.inert=false);
}
document.querySelectorAll('.expand').forEach(b=>b.onclick=()=>{
  const el=b.closest('.editor');if(el.classList.contains('focus'))return collapse();
  el.classList.add('focus');b.title='Close expanded editor';b.innerHTML='<i data-icon="x"></i>';icons(b);
  document.querySelectorAll('header,main>div,.toolbox,.editor:not(.focus),#integrity,.under').forEach(n=>n.inert=true);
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
  if(t===state.draft)return message('No basic spacing or wordiness fixes found. Choose a model for deeper editing.');
  applyRevision(t,'Local polish');
};
// Only non-secret model preferences enter the persistent workspace.
const {providers,catalog,modelSpec}=core;
const keys=new Map(),verified=new Map();
let activeJob='',comparison=null;
const providerOf=id=>catalog[id][0];
function modelName(id){
  try{return modelSpec(id,state).label}catch{return catalog[id][1]}
}
function modelOptions(target,selected,filter){
  target.replaceChildren();
  for(const [pid,provider] of Object.entries(providers)){
    if(filter&&filter!==pid)continue;
    const group=node('optgroup');group.label=provider.name;
    for(const [id,[owner,name]] of Object.entries(catalog))if(pid===owner)
      group.append(new Option(filter?name:modelName(id),id));
    target.append(group);
  }
  target.value=selected;
}
function syncModels(){
  if(!Object.hasOwn(catalog,state.engine))state.engine='flash';
  modelOptions($('engine'),state.engine);
  const provider=providers[providerOf(state.engine)].name;
  $('apiState').textContent='API keys'+(keys.size?' · '+keys.size:'');
  $('keyHint').textContent=provider+' · '+(verified.has(state.engine)?'Verified':keys.has(providerOf(state.engine))?'Key set':'Add key');
  $('keyHint').title='Manage '+provider+' connection';
}
function selectModel(id){
  state.engine=id;syncModels();save();
}
function forgetKey(){
  controller?.abort();keys.clear();verified.clear();comparison=null;
  if($('secret'))$('secret').value='';
  syncModels();
}
function clearProvider(pid){
  keys.delete(pid);
  for(const id of verified.keys())if(providerOf(id)===pid)verified.delete(id);
}
function configuration(id,secret,settings){
  const provider=providerOf(id);
  const key=secret??keys.get(provider);
  if(!key||/\s/.test(key))throw Error('Add your '+providers[provider].name+' key first.');
  const guessed=/^gsk_/.test(key)?'groq':/^sk-or-/.test(key)?'router':/^AIza/.test(key)?'google':null;
  if(guessed&&guessed!==provider)throw Error('This looks like a '+providers[guessed].name+' key. Check the provider.');
  const config=settings||{model:id==='flash'?(verified.get(id)||state.model):state.model,routerModel:state.routerModel};
  modelSpec(id,config);
  return {id,settings:config,key};
}
function connectionDialog(start=state.engine,back=false){
  if(busy)return message('Finish or cancel the current request before changing keys.');
  show('API keys',
    '<p class="meta">Add one key per provider. Keys stay in this tab until you reload, leave or disconnect. Use a trusted device.</p>'+
    '<div class="pair"><label>Provider<select id="provider"></select></label><label>Model<select id="keyModel"></select></label></div>'+
    '<label id="modelRow">Model ID<input id="model" autocomplete="off" spellcheck="false"></label>'+
    '<label><span class="row between"><span id="keyName"></span><a id="keyLink" target="_blank" rel="noopener noreferrer">Get a key</a></span><input id="secret" type="password" autocomplete="off" spellcheck="false"></label>'+
    '<div class="row wrap"><button class="outline link" id="testKey"><i data-icon="key"></i>Test API key</button><small>Uses one short generation</small></div>'+
    '<p class="note" id="testStatus" role="status"></p><p class="meta" id="terms"></p>'+
    '<div class="row between wrap"><button id="disconnect" class="danger">Disconnect</button><button id="useKey" class="primary">Use for this tab</button></div>');
  const input=$('secret'),model=$('model'),test=$('testKey'),use=$('useKey'),feedback=$('testStatus'),pid=$('provider'),choice=$('keyModel');
  let tested='';
  for(const [id,p] of Object.entries(providers))pid.add(new Option(p.name+(keys.has(id)?' · Key set':''),id));
  function notify(text,kind='note'){feedback.textContent=text;feedback.className=kind}
  function clearTest(){
    tested='';
    notify('The test asks for a short reply. It never sends your writing.');
  }
  function changeModel(){
    clearTest();
    const id=choice.value;
    $('modelRow').hidden=id!=='other'&&id!=='flash';
    model.placeholder=id==='other'?'organization/model:free':'Optional · automatic Flash selection';
    model.value=(id==='other'?state.routerModel:state.model)||'';
    if(verified.has(id)&&!input.value)notify('Last successful request · '+verified.get(id));
  }
  function switchProvider(id){
    const owner=providerOf(id),p=providers[owner];
    pid.value=owner;modelOptions(choice,id,owner);
    input.value='';input.placeholder=keys.has(owner)?'Key saved in this tab · paste to replace':'Paste your '+p.name+' API key';
    $('keyName').textContent=p.name+' API key';$('keyLink').href=p.url;
    $('disconnect').hidden=!keys.has(owner);
    $('terms').textContent=({google:'Gemini Flash is selected automatically unless you specify a model.',groq:'One Groq key works for Qwen and both GPT-OSS models, subject to account limits.',kimi:'Kimi uses the paid international Moonshot API. A chat subscription does not cover these calls.',router:'OpenRouter sends text to downstream providers. Free router can select a different model on each request. Custom models may cost money.'})[owner]+' Requests go directly from your browser and may use paid quota.';
    changeModel();
  }
  switchProvider(start);
  pid.onchange=()=>switchProvider(Object.keys(catalog).find(id=>providerOf(id)===pid.value));
  choice.onchange=changeModel;
  input.oninput=model.oninput=clearTest;
  function read(){
    try{
      const id=choice.value;
      const settings={model:id==='flash'?model.value.trim():state.model,routerModel:id==='other'?model.value.trim():state.routerModel};
      return configuration(id,input.value.trim()||undefined,settings);
    }catch(e){notify(e.message,'danger')}
  }
  test.onclick=async()=>{
    if(activeJob==='test'){controller.abort();return}
    if(busy)return;
    const config=read();if(!config)return;
    tested='';input.disabled=model.disabled=pid.disabled=choice.disabled=use.disabled=true;
    const start=performance.now();
    try{
      const res=await single(test,'test',undefined,config,feedback);
      if(!res||!test.isConnected)return;
      tested=res.model;
      notify('✓ Key works · '+tested+' replied in '+((performance.now()-start)/1000).toFixed(1)+' s. Choose “Use for this tab” to save this connection.');
    }finally{input.disabled=model.disabled=pid.disabled=choice.disabled=use.disabled=false}
  };
  use.onclick=()=>{
    const config=read();if(!config||busy)return;
    const owner=pid.value,id=config.id;
    if(config.key!==keys.get(owner))clearProvider(owner);
    if(state.model!==config.settings.model||state.routerModel!==config.settings.routerModel){verified.delete(id);comparison=null}
    Object.assign(state,config.settings);keys.set(owner,config.key);
    if(tested)verified.set(id,tested);
    input.value='';selectModel(id);if(back){if(!lastPicks.includes(id))lastPicks.push(id);return showChooser()}close();message(providers[owner].name+' key set. You can add another provider under API keys.');
  };
  $('disconnect').onclick=()=>{
    controller?.abort();clearProvider(pid.value);input.value='';syncModels();close();message('Key removed from this tab.');
  };
}
$('connect').onclick=$('keyHint').onclick=()=>connectionDialog();
$('engine').onchange=()=>{
  const id=$('engine').value;
  if(id==='other'&&!state.routerModel){syncModels();connectionDialog(id);return}
  selectModel(id);
};
function setBusy(task){
  activeJob=task;busy=!!task;
  for(const id of ['engine','keyHint','connect','compareModels'])$(id).disabled=busy;
}
async function timed(config,task,payload,parent,paint){
  const start=performance.now(),limit=task==='test'?20:120,current=new AbortController();
  const stop=()=>current.abort();
  if(parent.aborted)stop();else parent.addEventListener('abort',stop,{once:true});
  const timeout=setTimeout(()=>current.abort(new DOMException('Timeout','TimeoutError')),limit*1000);
  let step='Connecting';
  const tick=()=>paint(step+' · '+Math.floor((performance.now()-start)/1000)+' s / '+limit+' s');
  const interval=setInterval(tick,1000);
  function onStage(stage,m){
    step=stage==='discover'?'Finding a Gemini model':(task==='test'?'Testing ':task==='style'?'Analyzing with ':'Rewriting with ')+m;
    tick();
  }
  try{
    const res=await core.generate({...config,task,payload,signal:current.signal,onStage});
    current.signal.throwIfAborted();
    if(task!=='test'){verified.set(config.id,res.model);syncModels()}
    return {...res,seconds:((performance.now()-start)/1000).toFixed(1)};
  }catch(err){
    if(current.signal.aborted)throw Error(current.signal.reason?.name==='TimeoutError'?'No reply within '+limit+' seconds. Try shorter text or another model.':'Request cancelled.');
    if(task!=='test'){verified.delete(config.id);syncModels()}
    throw err;
  }finally{clearTimeout(timeout);clearInterval(interval);parent.removeEventListener('abort',stop)}
}
async function single(button,task,payload,config,progress){
  if(busy)return;
  try{config=config||configuration(state.engine)}catch(e){problem(e.message);return}
  setBusy(task);controller=new AbortController();
  const info=progress||node('p','','note');
  if(!progress){
    info.setAttribute('role','status');
    if(task==='write')document.querySelector('.toolbox').after(info);
    else button.parentElement.after(info);
  }
  const old=button.innerHTML;button.textContent=task==='test'?'Cancel test':'Cancel request';
  try{
    return await timed(config,task,payload,controller.signal,t=>{info.className='note';info.textContent=t});
  }catch(e){
    if(progress){info.className='danger';info.textContent=e.message}
    else if(button.isConnected)problem(e.message);
  }finally{
    setBusy('');controller=null;button.innerHTML=old;
    if(!progress)info.remove();
    if(task==='write')updateOptions();
  }
}
function makeInput(){
  const p=active(),draft=state.draft,revision=state.revision,mode=state.mode,level=state.level;
  return {payload:{draft,guide:p.guide,measurements:p.samples?core.metrics(p.samples):undefined,mode:core.modes[mode],intensity:core.levels[level]},
    current:()=>state.draft===draft&&active()===p&&state.mode===mode&&state.level===level,
    revision};
}
function ready(){
  if(!state.draft.trim()){message('Add a draft or notes first.');$('draft').focus();return false}
  if(state.draft.length>40000){message('Work in sections of 40,000 characters or fewer.');return false}
  return true;
}
$('rewrite').onclick=async()=>{
  if(activeJob==='write'){controller.abort();return}
  if(busy||!ready())return;
  if(!keys.has(providerOf(state.engine)))return connectionDialog();
  const request=makeInput(),owner=providers[providerOf(state.engine)].name;
  const res=await single($('rewrite'),'write',request.payload);
  if(!res)return;
  if(!request.current()||state.revision!==request.revision)return message('Your text or settings changed. Kept your edits.');
  applyRevision(res.result,owner+' · '+res.model);
};
let lastPicks=[];
function showChooser(){
  if(busy)return;
  show('Compare models',
    '<p>Choose two or more models. Each gets the same draft, style guide, sample statistics and editing instructions.</p>'+
    '<div class="choices" id="choices"></div>'+
    '<div class="note" id="cost" role="status"></div>'+
    '<div class="row between wrap"><button id="backResults">Last results</button><button id="run" class="primary">Compare</button></div>');
  $('modal').classList.remove('wide');
  const available=Object.keys(catalog).filter(id=>id!=='other'||state.routerModel);
  const enabled=available.filter(id=>keys.has(providerOf(id)));
  const picks=new Set(lastPicks.length?lastPicks.filter(id=>enabled.includes(id)):[state.engine].filter(id=>enabled.includes(id)));
  const checks=[];
  const selected=()=>checks.filter(c=>c.checked&&!c.disabled).map(c=>c.value);
  function update(){
    const ids=selected();
    const names=[...new Set(ids.map(id=>providers[providerOf(id)].name))];
    const models=ids.map(id=>{const spec=modelSpec(id,state);return spec.provider+'/'+spec.model});
    const duplicate=new Set(models).size<models.length;
    $('run').disabled=ids.length<2||duplicate;
    $('run').textContent=ids.length>=2?'Compare '+ids.length+' models':'Compare';
    $('cost').textContent=duplicate?'Select distinct model IDs.':enabled.length<2?'Add a provider key to enable its models. One Groq key can run all three Groq models.':ids.length<2?'Select at least two models with keys set.':
      qty(core.words(state.draft).length,'word')+' · '+ids.length+' requests to '+names.join(', ')+'. Each uses quota and may cost money. '+(names.includes('OpenRouter')?'OpenRouter also forwards the draft to its model providers. ':'')+'Only send material you can share.';
  }
  for(const [pid,p] of Object.entries(providers)){
    const group=node('div',undefined,'choiceGroup'),top=node('div',undefined,'row between');
    top.append(node('strong',p.name),action(keys.has(pid)?'Manage key':'Add key',()=>{
      lastPicks=selected();
      connectionDialog(available.find(id=>providerOf(id)===pid),true);
    },'link'));
    group.append(top);
    for(const id of available.filter(id=>providerOf(id)===pid)){
      const row=node('label',undefined,'modelChoice'),check=node('input');
      check.type='checkbox';check.value=id;check.disabled=!enabled.includes(id);check.checked=picks.has(id);
      check.onchange=update;checks.push(check);
      row.append(check,node('span',modelName(id)+(id==='kimi'?' · Paid':'')));
      group.append(row);
    }
    $('choices').append(group);
  }
  $('backResults').hidden=!comparison?.input.current();
  $('backResults').onclick=()=>renderResults(comparison);
  $('run').onclick=()=>{
    if(!state.draft.trim())return problem('Enter a draft in the studio before comparing models.');
    if(state.draft.length>40000)return problem('Compare a section of up to 40,000 characters.');
    lastPicks=selected();startComparison(lastPicks);
  };
  update();
}
$('compareModels').onclick=()=>comparison?.input.current()?renderResults(comparison):showChooser();
function fillCard(entry,session){
  const card=entry.card;
  card.replaceChildren();
  const header=node('div',undefined,'row between wrap');
  header.append(node('h2',modelName(entry.id)),node('small',providers[providerOf(entry.id)].name));
  card.append(header);
  if(entry.error){card.append(node('p',entry.error,'danger'));return}
  if(!entry.response){entry.line=node('p','Waiting…','note');card.append(entry.line);return}
  const {result,seconds,model}=entry.response;
  const report=core.compare(session.input.payload.draft,result);
  card.append(node('small',model+' · '+seconds+' s · '+qty(core.words(result).length,'word')));
  const flags=node('div',undefined,'results');
  const detail=node('details');detail.append(node('summary','Review changes'));
  let changed=false;
  for(const k of ['citations','numbers']){
    const r=report[k],name=k==='citations'?'Citations':'Numbers',diff=r.missing.length+r.added.length;
    flags.append(node('span',name+' · '+(diff?'Review':r.count?r.count+' matched':'None'),diff?'warn':r.count?'ok':''));
    if(diff){
      changed=true;
      for(const [title,values] of [['Missing',r.missing],['Added',r.added]])if(values.length)detail.append(node('p',name+' · '+title+' · '+values.slice(0,25).join(' | ')+(values.length>25?' …':'')));
    }
  }
  card.append(flags);
  if(changed)card.append(detail);
  const prose=node('div',result,'compareText');prose.tabIndex=0;
  card.append(prose,action('Use this revision',()=>{
    if(!session.input.current())return problem('The original or settings changed. Run a new comparison.');
    if(busy)controller.abort();
    if($('makeDefault').checked)selectModel(entry.id);
    close();applyRevision(result,providers[providerOf(entry.id)].name+' · '+model);
  },'primary'));
}
function renderResults(session){
  show('Compare revisions',
    '<div class="row between wrap"><p id="runStatus" role="status"></p><button class="outline" id="newComparison">Choose models</button></div>'+
    '<details class="sourceText"><summary id="sourceLabel"></summary><div class="compareText" id="sourceText"></div></details>'+
    '<div class="compareGrid" id="grid"></div>'+
    '<label class="modelChoice"><input type="checkbox" id="makeDefault" checked>Use the chosen model for future edits</label>'+
    '<small>Checks compare recognized strings only. Verify meaning, units and attribution. Picking a revision or closing this window stops pending requests. Completed alternatives remain available in this tab while the draft and settings match.</small>');
  $('modal').classList.add('wide');
  $('sourceLabel').textContent='Original · '+qty(core.words(session.input.payload.draft).length,'word')+' · '+state.mode+' · '+active().name;
  $('sourceText').textContent=session.input.payload.draft;
  $('grid').classList.toggle('two',session.entries.length===2||session.entries.length===4);
  for(const entry of session.entries){
    entry.card=node('article',undefined,'resultCard');
    $('grid').append(entry.card);
    fillCard(entry,session);
  }
  paintCount(session);
}
function paintCount(session){
  if(!$('runStatus')||session!==comparison)return;
  const done=session.entries.filter(e=>e.response).length,failed=session.entries.filter(e=>e.error).length;
  const pending=session.entries.length-done-failed;
  $('runStatus').textContent=done+' ready · '+pending+' pending'+(failed?' · '+failed+' unavailable':'');
  $('newComparison').textContent=pending?'Stop pending':'Choose models';
  $('newComparison').onclick=()=>pending?controller?.abort():showChooser();
}
async function startComparison(ids){
  if(busy)return;
  let entries;
  try{entries=ids.map(id=>{configuration(id);return {id}})}catch(e){return problem(e.message)}
  const session=comparison={entries,input:makeInput()};
  setBusy('compare');controller=new AbortController();
  const signal=controller.signal;
  renderResults(session);
  try{
    await core.compareModels(ids,async id=>{
      const entry=entries.find(e=>e.id===id);
      try{entry.response=await timed(configuration(id),'write',session.input.payload,signal,t=>{entry.line.textContent=t})}
      catch(e){entry.error=e.message}
      if(comparison===session&&entry.card.isConnected){fillCard(entry,session);paintCount(session)}
    });
  }finally{setBusy('');controller=null;paintCount(session)}
}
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
    '<div class="row between wrap"><button class="outline" id="files"><i data-icon="upload"></i>Add TXT or Markdown</button><input id="sampleFiles" type="file" hidden multiple accept=".txt,.md,.markdown"><button id="analyze" class="link"><i data-icon="spark"></i>Analyze style</button></div>'+
    '<div class="note" id="metrics"></div><label>Style guide<textarea rows="4" id="guide" placeholder="Describe the tone and style, or let the selected model analyze your samples."></textarea></label>'+
    '<p class="meta">Statistics are calculated here. <span id="analysisRecipient"></span> You can save a profile without a key.</p>'+
    '<div class="row end wrap"><button id="cancelProfile">Cancel</button><button class="primary" id="saveProfile">Save and use</button></div>');
  $('pname').value=existing?p.name:p?'My academic style':'';
  $('samples').value=p?.samples||'';$('guide').value=p?.guide||'';
  $('analysisRecipient').textContent='Analysis sends up to 40,000 characters of samples to '+providers[providerOf(state.engine)].name+' using '+modelName(state.engine)+'.';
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
    if(!keys.has(providerOf(state.engine)))return problem('Save this profile first, then add a key under API keys and reopen the profile.');
    const s=samples.value,g=guide.value;
    if(g&&!confirm('Replace the current style guide with the selected model’s analysis?'))return;
    $('error').hidden=true;
    const res=await single($('analyze'),'style',{sample:s.slice(0,40000)});
    if(res&&guide.isConnected&&guide.value===g&&samples.value===s)guide.value=res.result;
  };
  $('cancelProfile').onclick=close;
  $('saveProfile').onclick=()=>{
    const name=$('pname').value.trim();
    if(!name||!(samples.value.trim()||guide.value.trim()))return problem('Give the profile a name and add samples or a guide.');
    if(busy)return problem('Wait for the request to finish or cancel it before saving.');
    const entry={id:existing?p.id:crypto.randomUUID(),name,guide:guide.value.trim(),samples:samples.value.trim()};
    if(existing)state.profiles[state.profiles.indexOf(p)]=entry;else state.profiles.unshift(entry);
    state.profile=entry.id;save();updateOptions();close();page('studio');message('Profile selected. Your chosen model will use it for writing.');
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
  show('Workspace settings','<p>Your draft, revision, writing profiles and history are stored in this browser on this site. They normally survive closing the tab. Clearing site data, private browsing or storage eviction can remove them.</p><div class="note" id="summary"></div><p>Export a plain JSON backup before changing browsers or devices. It contains your writing samples and manuscripts. Keep it private. All API keys are excluded.</p><div class="row wrap"><button class="primary" id="export">Export backup</button><button class="outline" id="restore">Restore backup</button></div><div class="row between wrap"><button id="apiSettings" class="link">API keys</button><button id="reset" class="danger">Clear local workspace</button></div>');
  $('summary').textContent=statusBefore+' · '+state.profiles.length+' custom profiles · '+state.history.length+' versions';
  $('export').onclick=backup;$('restore').onclick=()=>pick('backup');$('apiSettings').onclick=()=>connectionDialog();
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
  return {...initial(),draft:str(v.draft),revision:str(v.revision),profile,profiles,history:versions,engine:typeof v.engine==='string'&&Object.hasOwn(catalog,v.engine)?v.engine:'flash',routerModel:typeof v.routerModel==='string'&&/^[\w~.-]+\/[\w.:-]{1,128}$/.test(v.routerModel)?v.routerModel:'',mode:v.mode,level:v.level,model:/^gemini-[a-z0-9._-]+$/i.test(v.model)?v.model:'',generation:state.generation};
}
$('json').onchange=async e=>{
  try{
    let file=e.target.files[0];if(!file)return;
    const data=validate(JSON.parse(await file.text()));
    if(importing==='profile'){state.profiles.unshift(data);state.profile=data.id;save();updateOptions();profiles();message('Profile imported.');return}
    if(!confirm('Replace this workspace with the backup? Export your current work first if you want to keep it.'))return;
    forgetKey();state=data;save();loadEditors();close();page('studio');message('Backup loaded.');
  }catch{problem('Choose a valid ScholarScript '+importing+' JSON file.')}finally{e.target.value=''}
};
window.addEventListener('pagehide',()=>{forgetKey();if($('modal').open)close()});
document.body.inert=true;
openDesk().then(value=>{if(value)state=value;status(value?'Saved locally':'Autosave on')}).catch(()=>{locked=true;status('Storage unavailable. Export a backup.',true)}).finally(()=>{loadEditors();document.body.inert=false});
})();
