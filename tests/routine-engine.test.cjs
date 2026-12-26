const {test}=require('node:test');const assert=require('node:assert/strict');
const R=require('../routine-engine.js');
const words=Array.from({length:24},(_,i)=>({id:String(i),word:'Terme '+i,compact:'Sens '+i,definition:'Définition '+i}));
const at=day=>({day,now:Date.parse(day+'T09:00:00Z'),zone:'Europe/Paris'});
test('backlog governs new words, excludes future active words and invalid content',()=>{
 for(const [count,newCount] of [[0,2],[7,2],[8,1],[11,1],[12,0]]){
  const progress=Object.fromEntries(words.slice(0,count).map(w=>[w.id,{seen:4,next:'2026-10-01T00:00:00Z'}]));
  progress['23']={seen:4,next:'2027-01-01T00:00:00Z',wrong:200,learning:{phase:'active'}};
  const s=R.select([...words,{id:'broken',word:'Incomplet'}],progress,at('2026-10-15'));
  assert.equal(s.discover.length,newCount);assert.equal(s.review.length,Math.min(8,count));
  assert.ok(!s.review.some(w=>w.id==='23'));assert.ok(!s.discover.some(w=>w.id==='broken'));
  assert.ok(s.review.length+s.discover.length<=10);
 }
});
test('overdue order dominates old errors and equal dates rotate by last exposure',()=>{
 const p={'0':{seen:3,next:'2026-10-01',wrong:0},'1':{seen:3,next:'2026-10-10',wrong:1000},'2':{seen:3,next:'2026-10-01',learning:{lastSeenDay:'2026-10-14'}}};
 assert.deepEqual(R.select(words,p,at('2026-10-15')).review.map(w=>w.id),['0','2','1']);
});
test('a word follows J0 J1 J3 J7 J14 J30 without same-day inflation',()=>{
 let p={};
 for(const [day,kind,assisted,next] of [
  ['2026-10-01','discover',true,'2026-10-02'],['2026-10-01','meaning',true,'2026-10-02'],
  ['2026-10-02','meaning',true,'2026-10-04'],['2026-10-02','recall',true,'2026-10-04'],
  ['2026-10-04','recall',false,'2026-10-08'],['2026-10-08','recall',false,'2026-10-15'],
  ['2026-10-15','recall',false,'2026-10-31'],['2026-10-31','recall',false,'2026-11-30']]){
  p=R.recordLearning(p,{ok:true,kind,assisted},at(day));
  assert.equal(p.routineLearning.dueDay,next,day+' '+kind);
  if(day==='2026-10-08')assert.equal(p.routineLearning.learned,false);
 }
 assert.equal(p.routineLearning.learned,true);assert.equal(p.routineLearning.retained,true);
});
test('help and errors interrupt independent evidence and schedule a supported next-day visit',()=>{
 const opts=at('2026-10-15');
 const original={seen:10,next:'2026-10-15',routineLearning:{startedDay:'2026-10-01',stage:3,meaningDays:{'2026-10-01':1,'2026-10-02':1},independentDays:{'2026-10-04':1,'2026-10-08':1},lastExposureDay:'2026-10-08',dueDay:'2026-10-15'}};
 for(const e of [{ok:true,kind:'recall',assisted:true},{ok:false,kind:'recall',assisted:false}]){
  const p=R.recordLearning(original,e,opts);
  assert.equal(p.routineLearning.dueDay,'2026-10-16');assert.equal(Object.keys(p.routineLearning.independentDays).length,0);assert.equal(p.routineLearning.learned,false);
 }
 assert.equal(Object.keys(original.routineLearning.independentDays).length,2);
});
test('a late answer uses the actual date, and a recent exposure prevents false long-gap mastery',()=>{
 const p={seen:8,next:'2026-10-15',correct:20,routineLearning:{startedDay:'2026-10-01',stage:3,meaningDays:{'2026-10-01':1,'2026-10-02':1},independentDays:{'2026-10-04':1,'2026-10-08':1},lastExposureDay:'2026-10-19',dueDay:'2026-10-15'}};
 const n=R.recordLearning(p,{ok:true,kind:'recall',assisted:false},at('2026-10-20'));
 assert.equal(n.routineLearning.dueDay,'2026-11-05');assert.equal(n.routineLearning.learned,false);assert.equal(n.correct,20);
});
test('legacy future dates and histories survive normalization; DST dates remain calendar days',()=>{
 const p={seen:20,correct:17,wrong:3,next:'2026-11-10T00:00:00Z',learning:{phase:'consolidated'}};
 assert.equal(R.select(words,{0:p},at('2026-10-15')).review.length,0);
 const n=R.recordLearning(p,{kind:'exposure',ok:true},at('2026-10-15'));
 assert.equal(n.next,p.next);assert.equal(n.correct,17);assert.equal(n.routineLearning.legacy,true);
 assert.equal(R.dayKey(Date.parse('2026-10-24T22:30:00Z'),'Europe/Paris'),'2026-10-25');
 assert.equal(R.addDays('2026-10-25',1),'2026-10-26');
});

test('an invalid imported due day falls back to the existing schedule',()=>{
 const progress={0:{seen:5,next:'2026-10-01',routineLearning:{dueDay:'invalid'}}};
 assert.equal(R.select(words,progress,at('2026-10-15')).review[0]?.id,'0');
 assert.equal(R.recordLearning(progress[0],{kind:'meaning',ok:true},at('2026-10-15')).routineLearning.dueDay,'2026-10-16');
});

// Joue la journée telle que la routine la compose, avec uniquement des réussites.
function playDay(progress,day){
 const word=words[0],opts=at(day),selected=R.select([word],{[word.id]:progress},opts);
 const session=R.createSession([{...word,routineLevel:R.level(progress,day)}],selected,opts);let p=progress;
 for(const q of session.questions)p=R.recordLearning(p,{ok:true,kind:q.kind,assisted:q.format!=='recall',expectedIndependent:q.expectedIndependent},opts);
 return {progress:p,formats:session.questions.map(q=>q.format)};
}
const advanced=()=>({seen:9,next:'2026-10-15T00:00:00Z',routineLearning:{startedDay:'2026-08-01',stage:5,meaningDays:{'2026-08-01':1,'2026-08-02':1},independentDays:{'2026-08-05':1,'2026-08-09':1,'2026-09-05':1},longGap:true,learned:true,lastExposureDay:'2026-09-05',dueDay:'2026-10-15'}});
test('a hint followed by an abandoned question does not lock the word in daily assisted practice',()=>{
 let p=R.recordLearning(advanced(),{kind:'exposure',assisted:true},at('2026-10-15'));
 assert.equal(p.routineLearning.learned,false);assert.equal(p.routineLearning.dueDay,'2026-10-16');
 let days=0,recalled=false;
 for(let i=1;i<=30;i++){const r=playDay(p,R.addDays('2026-10-15',i));p=r.progress;if(r.formats.length)days++;recalled||=r.formats.includes('recall');}
 assert.equal(p.routineLearning.relearning,false);assert.ok(recalled,'le rappel sans aide doit revenir');assert.ok(days<=6,`${days} jours de présence sur 30`);
});
test('a profile already locked by an abandoned hint recovers at its next success',()=>{
 const stuck=advanced();Object.assign(stuck.routineLearning,{relearning:true,learned:false,independentDays:{}});
 const p=playDay(stuck,'2026-10-15').progress;
 assert.equal(p.routineLearning.relearning,false);assert.equal(p.routineLearning.dueDay,'2026-10-17');
});
test('an inherited word recalled without help continues from its former interval',()=>{
 for(const [intervalDays,next] of [[6,'2026-10-22'],[15,'2026-10-31'],[75,'2027-01-13'],[400,'2027-01-13']]){
  const old={seen:20,correct:19,wrong:1,repetitions:4,intervalDays,next:'2026-10-15T00:00:00Z',learning:{phase:'consolidated'}};
  const day=playDay(old,'2026-10-15');assert.deepEqual(day.formats,['recall']);
  assert.equal(day.progress.routineLearning.dueDay,next,`intervalle ${intervalDays}`);
  // À l'échéance suivante, le mot est toujours demandé sans lettres.
  assert.deepEqual(playDay(day.progress,next).formats,['recall']);
 }
});
test('an inherited word that is forgotten or still being learned restarts from the beginning',()=>{
 const old={seen:20,intervalDays:75,repetitions:4,next:'2026-10-15T00:00:00Z',learning:{phase:'consolidated'}};
 const failed=R.recordLearning(old,{ok:false,kind:'recall',expectedIndependent:true},at('2026-10-15')).routineLearning;
 assert.equal(failed.stage,0);assert.equal(failed.dueDay,'2026-10-16');
 const active=R.recordLearning({...old,learning:{phase:'active'}},{ok:true,kind:'meaning',assisted:true},at('2026-10-15')).routineLearning;
 assert.equal(active.stage,0);assert.equal(active.dueDay,'2026-10-16');
});
