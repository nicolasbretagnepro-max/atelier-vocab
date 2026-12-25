const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const path=require('node:path');
const esbuild=require('esbuild');
// Le vrai pont, avec des plugins Capacitor simulés.
async function bridge({permission='granted',answer=permission}={}){
 const log=[],listeners={},store=new Map();
 const plugins={
  LocalNotifications:{checkPermissions:async()=>({display:permission}),requestPermissions:async()=>{log.push(['ask']);permission=answer;return {display:answer};},
   cancel:async x=>log.push(['cancel',x.notifications.length]),schedule:async x=>log.push(['schedule',x.notifications]),createChannel:async x=>log.push(['channel',x.id]),addListener:(n,f)=>listeners[n]=f},
  App:{addListener:(n,f)=>listeners[n]=f,minimizeApp:()=>log.push(['minimize'])},
  Filesystem:{writeFile:async x=>{log.push(['write',x.path,x.data]);return {uri:'file:///cache/'+x.path};}},Directory:{Cache:'CACHE'},Encoding:{UTF8:'utf8'},
  Share:{share:async x=>log.push(['share',x.files])}};
 const stub={name:'capacitor',setup(b){b.onResolve({filter:/^@capacitor\//},a=>({path:a.path,namespace:'stub'}));
  b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:Object.keys(plugins).map(k=>`export const ${k}=globalThis.plugins.${k};`).join('\n')}));}};
 const {outputFiles}=await esbuild.build({entryPoints:[path.join(__dirname,'../native/bridge.mjs')],bundle:true,write:false,format:'iife',plugins:[stub]});
 const window={},context=vm.createContext({plugins,window,console,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
 vm.runInContext(outputFiles[0].text,context);
 return {native:window.AtelierNative,window,log,listeners,scheduled:()=>log.filter(x=>x[0]==='schedule').at(-1)?.[1]};
}
const data={words:[{id:'a',word:'Aporie'}],progress:{a:{seen:1,next:null}},doneDay:null};
test('enabling the reminder asks permission, then schedules inexact alarms that never open system settings',async()=>{
 const b=await bridge({permission:'prompt',answer:'granted'});
 await b.native.sync(data);assert.equal(b.scheduled(),undefined);
 const r=await b.native.setReminder({enabled:true,time:'22:00'});assert.equal(r.denied,false);
 assert.ok(b.scheduled().length>=9);assert.ok(b.scheduled().every(n=>n.isExactNotification===false&&n.schedule.allowWhileIdle));
});
test('a refused permission leaves the reminder off and says so',async()=>{
 const b=await bridge({permission:'prompt',answer:'denied'});await b.native.sync(data);
 const r=await b.native.setReminder({enabled:true,time:'22:00'});
 assert.equal(r.denied,true);assert.equal(r.enabled,false);assert.equal(b.native.reminder().enabled,false);assert.equal(b.scheduled(),undefined);
});
test('every new plan cancels the former one, and turning the reminder off cancels everything',async()=>{
 const b=await bridge();await b.native.sync(data);await b.native.setReminder({enabled:true,time:'22:00'});b.log.length=0;
 await Promise.all([b.native.sync(data),b.native.sync(data)]);
 assert.deepEqual(b.log.map(x=>x[0]),['cancel','schedule','cancel','schedule']);
 b.log.length=0;await b.native.setReminder({enabled:false,time:'22:00'});assert.deepEqual(b.log.map(x=>x[0]),['cancel']);
});
test('a tapped reminder opens the routine even when the app was closed',async()=>{
 const b=await bridge();let opened=0;b.listeners.localNotificationActionPerformed();b.native.onOpenRoutine(()=>opened++);assert.equal(opened,1);
 b.listeners.localNotificationActionPerformed();assert.equal(opened,2);
});
test('the back button leaves the app only from the home screen',async()=>{
 const b=await bridge();b.log.length=0;b.window.AtelierBack=()=>true;b.listeners.backButton();assert.deepEqual(b.log,[]);
 b.window.AtelierBack=()=>false;b.listeners.backButton();assert.deepEqual(b.log,[['minimize']]);
});
test('the profile export goes through the Android share sheet',async()=>{
 const b=await bridge();await b.native.exportProfile('profil.json','{}');
 assert.deepEqual(b.log.slice(-2).map(x=>x[0]),['write','share']);assert.equal(b.log.at(-1)[1][0],'file:///cache/profil.json');
});
