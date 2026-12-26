const {test}=require('node:test');const assert=require('node:assert/strict');const app=require('./app-helper.cjs');
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function find(t,p){if(!t||typeof t!=='object')return;if(p(t))return t;for(const c of [t.props?.children||[]].flat(9)){const r=find(c,p);if(r)return r;}}
const vocabulary=['Abscons','Acédie','Apophtegme'].map(word=>({word,nature:'nom',definition:`Sens de ${word}`}));
// Démarre App comme un navigateur : mots déjà en cache, réponses réseau encore en attente.
function boot(a,remote=vocabulary){
 const pending=[];a.fetch=url=>new Promise(resolve=>pending.push({url,send:data=>resolve({ok:true,json:async()=>data})}));
 a.slots.length=0;const render=()=>a.render('App()');render();a.effects.splice(0).forEach(fn=>fn());
 return {render,deliver:async()=>{for(const p of pending)if(/caf58/.test(p.url))p.send(remote);else if(/b3b44/.test(p.url))p.send([{word:'Anaphore',definition:'Répétition en tête de phrase'}]);await settle();await settle();a.effects.length=0;}};
}
const wordsOf=tree=>find(tree,n=>n.type?.name==='Dashboard').props.words;

test('answers given before the remote lists arrive survive their arrival',async()=>{
 const a=app('2026-10-15T09:00:00Z');a.run(`saveCustomWords(${JSON.stringify(vocabulary)})`);
 const page=boot(a);
 a.run("gradeWord(loadProgress(),buildWords(loadCustomWords())[0].id,'good','recog')");
 assert.equal(a.run('loadProfile().meta.xp'),10);
 await page.deliver();
 assert.equal(a.run('Object.keys(loadProfile().progress).length'),1);assert.equal(a.run('loadProfile().meta.xp'),10);
});
test('importing words never rewrites progress saved after the import window was displayed',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run(`saveCustomWords(${JSON.stringify(vocabulary)})`);
 const {onImport}=find(boot(a).render(),n=>n.type?.name==='ImportModal').props;
 a.run("gradeWord(loadProgress(),'autre','good','recog')");onImport([{word:'Zinzolin',definition:'Violet rougeâtre'}]);
 assert.equal(a.run('Object.keys(loadProfile().progress).length'),1);
});
test('progress saved by another tab replaces the state held by this one',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run(`saveCustomWords(${JSON.stringify(vocabulary)})`);const page=boot(a);
 a.run("gradeWord(loadProgress(),'autre','good','recog')");
 a.listeners.filter(l=>l.type==='storage').forEach(l=>l.fn({key:'atelier_vocab_profile'}));
 assert.equal(find(page.render(),n=>n.type?.name==='Dashboard').props.state.meta.xp,10);
});
test('an unreadable profile is copied aside before anything can overwrite it',()=>{
 for(const damaged of ['{"progress":{"abscons":{"seen":4','null','[1]']){
  const a=app();a.storage.set('atelier_vocab_profile',damaged);
  assert.equal(a.run('Object.keys(loadProgress().progress).length'),0);a.run('saveProgress(loadProgress())');
  assert.equal(a.storage.get('atelier_vocab_profile_backup'),damaged);
  assert.equal(a.run('loadProfile().type'),'atelier-vocab-profile');
 }
});
test('a second unreadable profile keeps the first copy, and a healthy one creates none',()=>{
 const a=app();a.run('saveProgress(loadProgress())');assert.ok(![...a.storage.keys()].some(k=>k.includes('backup')));
 for(const damaged of ['{premier','{second','{second']){a.storage.set('atelier_vocab_profile',damaged);a.run('loadProfile();loadProfile();saveProgress(loadProgress())');}
 assert.deepEqual([...a.storage].filter(([k])=>k.includes('backup')).map(([,v])=>v),['{premier','{second']);
});
test('an unreadable profile is still copied when the storage has no room for a second one',()=>{
 const a=app();a.storage.set('atelier_vocab_profile','{abîmé');
 a.run("var write=localStorage.setItem;localStorage.setItem=(k,v)=>{if(localStorage.getItem('atelier_vocab_profile'))throw Error('quota');write(k,v);};loadProfile();localStorage.setItem=write;");
 assert.equal(a.storage.get('atelier_vocab_profile_backup'),'{abîmé');
});
test('imported words are added to the main list and survive a restart',async()=>{
 const a=app('2026-10-15T09:00:00Z');a.run(`saveCustomWords(${JSON.stringify(vocabulary)})`);
 const modal='ImportModal({open:true,onClose:()=>{},currentCount:3,onImport:()=>{}})';
 const importWords=list=>{
  a.slots.length=0;find(a.render(modal),n=>n.type==='textarea').props.onChange({target:{value:JSON.stringify(list)}});
  find(a.render(modal),n=>n.props?.label==='Importer').props.onClick();
 };
 importWords([{word:'Zinzolin',nature:'nom',definition:'Violet rougeâtre'},{word:'abscons',nature:'nom',definition:'Doublon'}]);
 importWords([{word:'Sybarite',nature:'nom',definition:'Personne raffinée'}]);
 const page=boot(a);await page.deliver();
 const words=wordsOf(page.render());
 assert.deepEqual([...words.map(w=>w.word)],['Abscons','Acédie','Apophtegme','Zinzolin','Sybarite']);
 assert.equal(words[0].definition,'Sens de Abscons');
 assert.equal(words[3].id,a.run("stableWordId({word:'Zinzolin',nature:'nom'})"));
});
test('words imported without any downloaded list replace the demonstration words',()=>{
 const a=app();a.run("saveImportedWords([{word:'Zinzolin',definition:'Violet rougeâtre'}])");
 assert.deepEqual([...wordsOf(boot(a).render()).map(w=>w.word)],['Zinzolin']);
});
test('a profile export carries the imported words to another device',()=>{
 const a=app();a.run("saveImportedWords([{word:'Zinzolin',definition:'Violet rougeâtre'}])");
 a.run("var exported=null;Blob=class{constructor(parts){exported=parts[0];}};URL={createObjectURL:()=>'',revokeObjectURL:()=>{}};document.createElement=()=>({click:()=>{}});");
 let page=boot(a);a.slots[a.slots.indexOf('home')]='stats';
 find(page.render(),n=>n.type?.name==='StatsTab').props.onExport();
 const b=app();b.run('window.confirm=()=>true');page=boot(b);find(page.render(),n=>n.type?.name==='SyncModal').props.onImportProgress(JSON.parse(a.run('exported')));
 assert.equal(b.run('loadImportedWords()[0].word'),'Zinzolin');
});
test('progress from a version without a profile is migrated, then its copy is removed',()=>{
 for(const key of ['atelier_vocab_progress_v5','atelier_vocab_progress']){
  const a=app();a.storage.set(key,JSON.stringify({progress:{abscons:{seen:4,correct:3,mastery:3}},meta:{xp:120,streak:2,lastDay:'2026-10-04'}}));
  const loaded=JSON.parse(a.run('JSON.stringify(loadProgress())'));assert.equal(loaded.progress.abscons.correct,3);assert.equal(loaded.meta.xp,120);
  assert.equal(a.run('loadProfile().progress.abscons.seen'),4);assert.equal(a.run('loadProfile().meta.xp'),120);
  assert.equal(a.storage.has('atelier_vocab_progress'),false);
  a.run("gradeWord(loadProgress(),'abscons','good','recog')");assert.equal(a.storage.has('atelier_vocab_progress'),false);
 }
});
test('the old copy is kept while the profile cannot be written',()=>{
 const a=app();a.storage.set('atelier_vocab_progress',JSON.stringify({progress:{abscons:{seen:4}},meta:{xp:120}}));
 a.run("var write=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};var shown=loadProgress();localStorage.setItem=write;");
 assert.equal(a.run('shown.meta.xp'),120);assert.ok(a.storage.has('atelier_vocab_progress'));
 assert.equal(a.run('loadProgress().meta.xp'),120);assert.equal(a.run('loadProfile().meta.xp'),120);
});
test('answers present only in the old copy join the profile before the copy disappears',()=>{
 // Stockage plein : l'ancienne version écrivait la copie avant le profil, qui pouvait échouer seul.
 const a=app();a.run("saveProfile({...defaultProfile(),progress:{abscons:{seen:2,correct:2},acedie:{seen:9,correct:9}},meta:{xp:50,streak:1,lastDay:'2026-10-03'}})");
 a.storage.set('atelier_vocab_progress',JSON.stringify({progress:{abscons:{seen:3,correct:3},acedie:{seen:8,correct:8},zinzolin:{seen:1}},meta:{xp:60,streak:2,lastDay:'2026-10-04'}}));
 const {progress,meta}=JSON.parse(a.run('JSON.stringify(loadProgress())'));
 assert.deepEqual([progress.abscons.seen,progress.acedie.seen,progress.zinzolin.seen,meta.xp],[3,9,1,60]);
 assert.equal(a.run('loadProfile().progress.abscons.seen'),3);assert.equal(a.storage.has('atelier_vocab_progress'),false);
});
