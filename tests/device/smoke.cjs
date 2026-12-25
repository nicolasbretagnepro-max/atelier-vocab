// Parcours réel dans l'APK d'essai, sur un Android démarré par la CI : node tests/device/smoke.cjs
const {_android}=require('playwright-core');const {execFileSync}=require('node:child_process');const assert=require('node:assert/strict');const fs=require('node:fs');
const PKG='app.ateliervocab.essai';
const adb=(...a)=>execFileSync('adb',a,{encoding:'utf8',maxBuffer:64e6});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const say=(ok,text)=>console.log(`::${ok?'notice':'error'} title=${ok?'Vérifié':'Échec'} sur Android::${String(text).replace(/\r?\n/g,' ').slice(0,900)}`);
const until=async(what,fn,ms=30000)=>{const end=Date.now()+ms;let last;while(Date.now()<end){try{last=await fn();if(last)return last;}catch(e){last=e.message;}await sleep(700);}throw new Error(`${what} (dernier état : ${last})`);};
let device;
async function open(){
 adb('shell','am','force-stop',PKG);
 // Playwright garde l'ancienne page quelques instants : s'y reconnecter ferait échouer la suite.
 await until('L’ancienne page reste connectée',()=>!device.webViews().some(v=>v.pkg()===PKG));
 adb('shell','am','start','-W','-n',`${PKG}/app.ateliervocab.MainActivity`);
 const page=await (await device.webView({pkg:PKG},{timeout:60000})).page();
 await page.waitForSelector('[role=tab]',{timeout:60000});return page;
}
async function step(name,fn){try{const detail=await fn();say(true,`${name}${detail?' — '+detail:''}`);}catch(e){say(false,`${name} : ${e.message}`);fs.mkdirSync('captures',{recursive:true});try{fs.writeFileSync('captures/echec.png',execFileSync('adb',['exec-out','screencap','-p'],{maxBuffer:64e6}));}catch{}process.exitCode=1;}}
async function playGrid(page,mode){
 await page.evaluate(()=>{window.__puzzle=null;const W=window.__Worker||(window.__Worker=window.Worker);window.Worker=function(u){const w=new W(u);w.addEventListener('message',e=>window.__puzzle=e.data.result?.puzzle);return w;};});
 await page.getByRole('button',{name:'Jouer aux mots croisés'}).click();
 const puzzle=await until('Aucune grille produite',()=>page.evaluate(()=>window.__puzzle));
 const start=page.getByRole('button',{name:'Commencer la grille'});await sleep(500);if(await start.count())await start.click();
 const cdp=mode==='composition'?await page.context().newCDPSession(page):null;
 for(let i=0;i<puzzle.entries.length;i++){
  await page.getByRole('button',{name:'Mot suivant'}).click();
  const clue=(await page.locator('#cw-clue > p').innerText()).trim(),entry=puzzle.entries.find(e=>e.clue.trim()===clue);assert.ok(entry,`indice inconnu : ${clue}`);
  // On ne choisit que la première case : l'app doit avancer seule après chaque lettre.
  const cells=page.locator('.cw-cell.is-active input');const locked=await cells.evaluateAll(x=>x.map(e=>e.readOnly));
  const order=entry.keys.map((k,n)=>n);const dom=await cells.evaluateAll(x=>x.map(e=>e.getAttribute('aria-label')));
  assert.equal(dom.length,order.length);
  await cells.nth(locked.indexOf(false)).evaluate(e=>{e.focus();e.select();});
  for(const n of order){if(locked[n])continue;const letter=entry.answer[n].toLowerCase();
   if(cdp)await cdp.send('Input.imeSetComposition',{text:letter,selectionStart:1,selectionEnd:1});else await page.keyboard.type(letter);await sleep(40);}
  assert.equal((await cells.evaluateAll(x=>x.map(e=>e.value||'_').join(''))),entry.answer,`saisie ${mode}`);
  await page.getByRole('button',{name:'Vérifier',exact:true}).click();await sleep(150);
 }
 const header=await page.locator('.cw-header p').innerText();assert.match(header,new RegExp(`^${puzzle.entries.length}/${puzzle.entries.length}`));
 return `${puzzle.entries.length} mots sur ${puzzle.entries.length}`;
}
(async()=>{
 [device]=await _android.devices();assert.ok(device,'aucun appareil');
 try{adb('shell','pm','grant',PKG,'android.permission.POST_NOTIFICATIONS');}catch{}
 let page=await open();
 await step('Chargement du corpus en ligne',async()=>`${await until('Corpus absent',()=>page.evaluate(()=>{let n=0;for(const k of Object.keys(localStorage))try{const v=JSON.parse(localStorage[k]);if(Array.isArray(v)&&v[0]?.word)n=Math.max(n,v.length);}catch{}return n>20&&n;}),60000)} entrées`);
 await step('Mots croisés, clavier classique',()=>playGrid(page,'touches'));
 page=await open();
 await step('Mots croisés, clavier Android à composition',()=>playGrid(page,'composition'));
 await step('Bouton retour : ferme la grille puis quitte l’app',async()=>{
  adb('shell','input','keyevent','4');await sleep(800);if(await page.locator('.cw-screen').count()){adb('shell','input','keyevent','4');}
  await until('La grille reste ouverte',async()=>!(await page.locator('.cw-screen').count()),5000);
  adb('shell','input','keyevent','4');await until('L’app reste au premier plan',()=>!/mCurrentFocus=.*ateliervocab/.test(adb('shell','dumpsys','window')),8000);});
 page=await open();
 await step('Rappel : programmé, reçu app fermée, ouvre la routine',async()=>{
  const now=adb('shell','date','+%H:%M:%S').trim().split(':').map(Number),at=(now[0]*60+now[1]+3)%1440,time=`${String(Math.floor(at/60)).padStart(2,'0')}:${String(at%60).padStart(2,'0')}`;
  const r=await page.evaluate(t=>AtelierNative.setReminder({enabled:true,time:t}),time);assert.equal(r.denied,false);
  await until('Aucune alarme Android',()=>adb('shell','dumpsys','alarm').includes(PKG),10000);
  adb('shell','input','keyevent','3');await sleep(1500);adb('shell','am','kill',PKG);
  // Avance l'horloge au lieu d'attendre : une alarme inexacte peut être regroupée sur plusieurs minutes.
  adb('shell','settings','put','global','auto_time','0');const epoch=Number(adb('shell','date','+%s'))+15*60;adb('shell','date',`@${epoch}`);
  const text=await until('Notification non reçue',()=>{const m=adb('shell','dumpsys','notification','--noredact');const i=m.indexOf(`pkg=${PKG}`);return i>=0&&(m.slice(i).match(/android\.title=String \(([^)]*)\)/)||[])[1];},90000);
  adb('shell','cmd','statusbar','expand-notifications');await sleep(2500);
  const b=await until('Notification introuvable à l’écran',()=>{adb('shell','uiautomator','dump','/sdcard/ui.xml');const x=adb('shell','cat','/sdcard/ui.xml');return (x.match(new RegExp(`text="${text}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`))||[]).slice(1).map(Number).length&&x.match(new RegExp(`text="${text}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`)).slice(1).map(Number);},20000);
  adb('shell','input','tap',String((b[0]+b[2])>>1),String((b[1]+b[3])>>1));
  const p=await (await device.webView({pkg:PKG},{timeout:60000})).page();
  await until('La routine ne s’ouvre pas',()=>p.evaluate(()=>/Étape|routine|Découverte|Compréhension/i.test(document.body.innerText)&&!/Jouer aux mots croisés/.test(document.body.innerText)),30000);
  return `« ${text} »`;});
 await step('Relance sans connexion',async()=>{
  adb('shell','svc','wifi','disable');adb('shell','svc','data','disable');await sleep(3000);
  const p=await open();await p.getByRole('button',{name:'Jouer aux mots croisés'}).waitFor({timeout:15000});
  assert.equal(await p.evaluate(()=>fetch('https://gist.githubusercontent.com/',{mode:'no-cors'}).then(()=>true,()=>false)),false,'le réseau est encore actif');
  const n=await p.evaluate(()=>{let n=0;for(const k of Object.keys(localStorage))try{const v=JSON.parse(localStorage[k]);if(Array.isArray(v)&&v[0]?.word)n=Math.max(n,v.length);}catch{}return n;});assert.ok(n>20);return `${n} entrées disponibles`;});
 await device.close();
})().catch(e=>{say(false,e.stack);process.exitCode=1;}).finally(()=>setTimeout(()=>process.exit(),500));
