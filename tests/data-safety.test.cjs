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
