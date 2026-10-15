const {test}=require('node:test');const assert=require('node:assert/strict');const R=require('../routine-engine.js');
const ws=Array.from({length:12},(_,i)=>({id:String(i),word:'Terme '+i,compact:'Sens '+i,definition:'Définition '+i,examples:[{example:'Un exemple de Terme '+i,cloze:'Un exemple de […]'}],routineLevel:3}));
const make=()=>R.createSession(ws,{discover:ws.slice(0,2),review:ws.slice(2,10)},{day:'2026-10-15',zone:'Europe/Paris',now:1});
test('the session teaches new words first, freezes choices and fits its question budget',()=>{
 const s=make();assert.equal(s.questions[0].format,'discover');assert.equal(s.questions[1].format,'discover');
 assert.ok(s.questions.length<=22);assert.ok(s.questions.filter(q=>q.boss).length<=3);
 assert.ok(!s.questions.filter(q=>['0','1'].includes(q.word.id)).some(q=>q.format==='recall'));
 assert.deepEqual(JSON.parse(JSON.stringify(s)).questions,s.questions);
});
test('three errors across the whole session stop evaluation, retain the last correction and cannot reset',()=>{
 let s=make();let errors=0;
 while(s.status==='active'){
  const q=s.questions[s.index],r=R.answer(s,q.id,{ok:q.format==='discover',kind:q.kind,assisted:true});
  assert.equal(r.accepted,true);s=r.session;
  if(q.format!=='discover')errors++;
  if(errors===3){assert.equal(s.status,'stopped-errors');assert.ok(s.feedback);break;}
  s=R.advance(s);
 }
 const again=R.answer(s,s.questions[s.index].id,{ok:true});assert.equal(again.accepted,false);
 s=R.advance(JSON.parse(JSON.stringify(s)));assert.equal(s.errors,3);assert.equal(s.status,'stopped-errors');assert.equal(s.feedback,null);
});
test('double answers, aid, drafts and neutral reports survive serialization without duplicate grading',()=>{
 let s=make(),q=s.questions[0];s=R.answer(s,q.id,{ok:true}).session;
 assert.equal(R.answer(s,q.id,{ok:false}).accepted,false);s=R.advance(s);s=R.answer(s,s.questions[s.index].id,{ok:true}).session;s=R.advance(s);
 q=s.questions[s.index];s=R.edit(s,q.id,{input:'ter',hinted:true});
 s=JSON.parse(JSON.stringify(s));assert.equal(s.draft.input,'ter');assert.equal(s.draft.hinted,true);
 const result=R.answer(s,q.id,{ok:true,neutral:true});assert.equal(result.session.errors,0);assert.equal(result.session.results.at(-1).neutral,true);
});
test('wrong words get at most one delayed retry and at most two retries overall',()=>{
 let s=make();const base=s.questions.length;
 for(let i=0;i<6;i++){const q=s.questions[s.index];s=R.answer(s,q.id,{ok:i<2,assisted:true}).session;s=R.advance(s);if(s.status!=='active')break;}
 assert.ok(s.questions.length<=base+2);assert.ok(s.questions.length<=24);
 const retries=s.questions.filter(q=>q.retry);assert.equal(new Set(retries.map(q=>q.word.id)).size,retries.length);
 for(const q of retries){const i=s.questions.indexOf(q),original=s.questions.findIndex(x=>x.id===q.retryOf);assert.ok(i-original>=3);}
});
test('changing either the answer or a distractor invalidates the frozen question',()=>{
 const q={word:ws[0],options:[ws[0],ws[1]]};assert.equal(R.compatible(q,ws),true);
 const changed=ws.map(w=>w.id==='1'?{...w,definition:'Autre sens'}:w);assert.equal(R.compatible(q,changed),false);
 assert.equal(R.compatible(q,ws.slice(1)),false);
});
test('day rollover archives yesterday rather than replenishing lives inside yesterday session',()=>{
 const old={...make(),errors:2};const profile={routineSession:old,routineHistory:[]};
 const result=R.restore(profile,ws,{discover:[],review:[]},{day:'2026-10-16',now:2,zone:'Europe/Paris'});
 assert.equal(result.session.day,'2026-10-16');assert.equal(result.session.errors,0);assert.equal(result.history[0].errors,2);assert.equal(result.history[0].status,'expired');
});
test('an inconsistent or damaged imported session cannot grant fresh lives or render a broken question',()=>{
 const s=make();s.errors=3;s.status='active';
 assert.equal(R.restore({routineSession:s},ws,{}, {day:s.day,now:1,zone:s.zone}).session.status,'stopped-errors');
 s.questions[0]=null;
 const safe=R.restore({routineSession:s},ws,{}, {day:s.day,now:1,zone:s.zone}).session;
 assert.notEqual(safe.status,'active');assert.equal(safe.errors,3);assert.ok(safe.notice);
});

test('incomplete imported reducers are quarantined with their consumed lives',()=>{
 for(const mutate of [s=>delete s.retryIds,s=>s.index=s.questions.length,s=>s.draft=null,s=>s.revision='bad']){
  const s=make();s.errors=2;mutate(s);
  const safe=R.restore({routineSession:s},ws,{}, {day:s.day,now:1,zone:s.zone}).session;
  assert.equal(safe.status,'stopped-time');assert.equal(safe.errors,2);assert.ok(safe.notice);
 }
});
