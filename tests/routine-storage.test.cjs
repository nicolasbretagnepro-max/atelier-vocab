const {test}=require('node:test');const assert=require('node:assert/strict');const app=require('./app-helper.cjs');
function setup(){const a=app('2026-10-15T09:00:00Z');a.run(`var ws=buildWords([{word:'Exulter',nature:'verbe',definition_courte:'Manifester une joie intense',definition:'Manifester une joie très intense',example_1:'Les joueurs exultent après la victoire.',example_cloze_1:'Les joueurs […] après la victoire.'},{word:'Dimorphisme',definition:'Deux formes distinctes'}]);var loaded=loadOrCreateDailyRoutine(ws,{progress:{},meta:{}});var session=loaded.session;`);return a;}
test('a reload keeps the same session and grading is an atomic single-use transaction',()=>{
 const a=setup();a.run(`var q=session.questions[session.index];var once=commitDailyRoutine(session,q.id,{ok:true},ws);var twice=commitDailyRoutine(session,q.id,{ok:true},ws);`);
 assert.equal(a.run('once.error||null'),null);assert.equal(a.run('twice.session.results.length'),1);
 assert.equal(a.run('loadProfile().routineSession.results.length'),1);assert.equal(a.run('loadProfile().progress[q.word.id].seen'),1);
 assert.equal(a.run('loadOrCreateDailyRoutine(ws,once.state).session.index'),1);assert.equal(a.run('once.session.feedback'),null);
});
test('a failed storage write does not commit counters or reward, and retry grades once',()=>{
 const a=setup();a.run(`var q=session.questions[0];var original=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};var fail=commitDailyRoutine(session,q.id,{ok:true},ws);localStorage.setItem=original;`);
 assert.ok(a.run('fail.error'));assert.equal(a.run('loadProfile().routineSession.results.length'),0);assert.equal(a.run('Object.keys(fail.state.progress).length'),0);
 a.run('var retry=commitDailyRoutine(session,q.id,{ok:true},ws)');assert.equal(a.run('retry.session.results.length'),1);
});
test('a competing stale tab restores the committed state instead of consuming another life',()=>{
 const a=setup();a.run(`var s=session;for(let i=0;i<2;i++){s=commitDailyRoutine(s,s.questions[s.index].id,{ok:true},ws).session;s=continueDailyRoutine(s,ws).session;}var q=s.questions[s.index];var old=s;var first=commitDailyRoutine(s,q.id,{ok:false,assisted:true},ws);var other=commitDailyRoutine(old,q.id,{ok:false,assisted:true},ws);`);
 assert.equal(a.run('first.session.errors'),1);assert.equal(a.run('other.session.errors'),1);assert.equal(a.run('other.session.results.length'),3);
});
test('changed content is passed neutrally and never penalizes the learner',()=>{
 const a=setup();a.run(`var q=session.questions[0];var changed=ws.map(w=>w.id===q.word.id?{...w,definition:'Autre sens'}:w);var result=commitDailyRoutine(session,q.id,{ok:false},changed);`);
 assert.equal(a.run('result.session.errors'),0);assert.equal(a.run('result.session.results[0].neutral'),true);
 assert.equal(a.run('Object.keys(loadProfile().progress).length'),0);
});

test('a hint on incompatible content leaves the existing learning proof untouched',()=>{
 const a=setup();a.run(`var word=ws[0];var p={...EMPTY_PROGRESS,seen:5,next:'2026-10-15',routineLearning:{startedDay:'2026-10-01',stage:2,dueDay:'2026-10-15',meaningDays:{'2026-10-01':1,'2026-10-02':1},independentDays:{'2026-10-04':1,'2026-10-08':1},lastExposureDay:'2026-10-08'}};
 var selected={review:[word],discover:[]};var prepared=prepareRoutineWords([word],{progress:{[word.id]:p}},dailyRoutineOptions(),ws);session=AtelierRoutine.createSession(prepared,selected,dailyRoutineOptions());updateProfilePatch({routineSession:session,progress:{[word.id]:p}});
 var changed=ws.map(w=>w.id===word.id?{...w,definition:'Sens mis à jour'}:w);var hinted=saveDailyRoutineDraft(session,{hinted:true},changed);`);
 assert.equal(a.run('Object.keys(hinted.state.progress[word.id].routineLearning.independentDays).length'),2);
 assert.equal(a.run('hinted.state.progress[word.id].routineLearning.dueDay'),'2026-10-15');
 a.run('var graded=commitDailyRoutine(hinted.session,hinted.session.questions[0].id,{ok:true},changed)');
 assert.equal(a.run('graded.session.results[0].neutral'),true);
});

test('queued UI drafts and continuations remain bound to the question that triggered them',()=>{
 const a=setup();a.run(`var oldId=session.questions[0].id;var s=commitDailyRoutine(session,oldId,{ok:true},ws).session;var untouched=saveDailyRoutineDraft(s,{input:'ancien'},ws,oldId);`);
 assert.equal(a.run('untouched.session.draft.input||null'),null);
 a.run(`s=commitDailyRoutine(s,s.questions[s.index].id,{ok:true},ws).session;var q=s.questions[s.index];s=commitDailyRoutine(s,q.id,{ok:true},ws).session;var continued=continueDailyRoutine(s,ws,oldId);`);
 assert.equal(a.run('continued.session.index'),a.run('s.index'));
 assert.ok(a.run('continued.session.feedback'));
});
