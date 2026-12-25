const {test}=require('node:test');const assert=require('node:assert/strict');
const R=require('../reminder-engine.js');
const on={enabled:true,time:'07:45'},at=(...a)=>new Date(...a).getTime();
const words=[{id:'a',word:'Aporie'},{id:'b',word:'Laconique'},{id:'c',word:'Neuf'}];
const progress={a:{seen:2,next:new Date(2026,9,10).toISOString()},b:{seen:1,next:new Date(2026,9,22).toISOString()}};
test('no reminder is planned while the setting is off',()=>{
 assert.deepEqual(R.plan({settings:{enabled:false,time:'07:45'},now:at(2026,9,20,6)}),[]);
 assert.deepEqual(R.plan({settings:null}),[]);
});
test('today is planned only before the chosen time and while the routine is not done',()=>{
 const first=o=>R.plan({settings:on,...o})[0].at.getDate();
 assert.equal(first({now:at(2026,9,20,6)}),20);
 assert.equal(first({now:at(2026,9,20,8)}),21);
 assert.equal(first({now:at(2026,9,20,6),doneDay:'2026-10-20'}),21);
 assert.equal(first({now:at(2026,9,20,6),doneDay:'2026-10-19'}),20,'a routine done yesterday must not silence today');
});
test('reminders thin out after a week and stop after two',()=>{
 const days=R.plan({settings:on,now:at(2026,9,1,6)}).map(n=>n.at.getDate());
 assert.deepEqual(days,[1,2,3,4,5,6,7,8,11,15]);
});
test('the local hour survives the daylight saving change',()=>{
 for(const n of R.plan({settings:on,now:at(2026,9,20,6)}))assert.equal(n.at.getHours()*60+n.at.getMinutes(),465);
});
test('each message counts the words due on its own day and never invents a review',()=>{
 const p=R.plan({settings:on,now:at(2026,9,20,6),words,progress});
 assert.equal(p[0].title,'Un mot à revoir');assert.match(p[0].body,/Aporie/);
 const later=p.find(n=>n.at.getDate()===22);assert.equal(later.title,'2 mots à revoir');assert.match(later.body,/« Aporie » et 1 autre commencent/);
 assert.equal(R.plan({settings:on,now:at(2026,9,20,6),words:[words[2]]})[0].title,'Ta séance du jour');
});
test('the count never exceeds the reviews one routine can hold',()=>{
 const many=Array.from({length:30},(_,i)=>({id:String(i),word:'Mot'+i})),p=Object.fromEntries(many.map(w=>[w.id,{seen:1,next:null}]));
 assert.equal(R.plan({settings:on,now:at(2026,9,20,6),words:many,progress:p})[0].title,'8 mots à revoir');
});
test('identifiers stay stable and unique so that a new plan replaces the former one',()=>{
 const ids=R.plan({settings:on,now:at(2026,9,20,6)}).map(n=>n.id);
 assert.equal(new Set(ids).size,ids.length);assert.ok(ids.every(id=>R.IDS.includes(id)));
});
test('damaged settings fall back to safe values',()=>{
 assert.deepEqual(R.normalize({enabled:1,time:'99:99'}),{enabled:true,time:'07:45'});
});
