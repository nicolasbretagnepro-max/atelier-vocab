const {test}=require('node:test');const assert=require('node:assert/strict');const app=require('./app-helper.cjs');
test('the home preview uses real active due dates and reduces new words under backlog',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run("var ws=buildWords(SEED_WORDS);var s={progress:{},meta:{}};ws.slice(0,12).forEach(w=>s.progress[w.id]={...EMPTY_PROGRESS,seen:4,next:'2026-10-01'});s.progress[ws[12].id]={...EMPTY_PROGRESS,seen:4,next:addDays(10),learning:{phase:'active'}};var plan=buildDailySession(s,ws);");
 assert.equal(a.run('plan.discover.length'),0);assert.equal(a.run('plan.review.length'),8);assert.equal(a.run('plan.review.some(w=>w.id===ws[12].id)'),false);
});
test('complementary recall help interrupts new independent evidence and prevents false long-gap mastery',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run("var p={...EMPTY_PROGRESS,seen:10,next:addDays(10),routineLearning:{startedDay:'2026-10-01',stage:3,dueDay:'2026-10-25',meaningDays:{'2026-10-01':1,'2026-10-02':1},independentDays:{'2026-10-04':1,'2026-10-08':1},lastExposureDay:'2026-10-08'}};var s=gradeWord({progress:{a:p},meta:{}},'a','good','guided',0,{kind:'recall',assisted:true});");
 assert.equal(a.run('Object.keys(s.progress.a.routineLearning.independentDays).length'),0);assert.equal(a.run('s.progress.a.routineLearning.lastExposureDay'),'2026-10-15');
});
test('new learned status is based on spaced proof, while inherited mastery remains available',()=>{
 const a=app();a.run("var s={progress:{a:{...EMPTY_PROGRESS,seen:5,next:addDays(10),routineLearning:{learned:true,relearning:false}}},meta:{}};");
 assert.equal(a.run("isMasteredProgress(s,{id:'a'})"),true);
});
test('home retains access to a stopped daily bilan rather than disabling its button',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run("var ws=buildWords(SEED_WORDS);updateProfilePatch({dailyDone:localDateKey(),routineSession:{version:1,day:localDateKey(),status:'stopped-errors',errors:3,questions:[],results:[]}});");
 const tree=a.render('Dashboard({words:ws,figures:[],state:{progress:{},meta:{}},onStartDaily:()=>{}})');
 function find(t){if(!t||typeof t!=='object')return;if(t.props?.label==='Voir le bilan du jour')return t;for(const c of [t.props?.children||[]].flat(9)){const r=find(c);if(r)return r;}}
 assert.ok(find(tree));assert.ok(!find(tree).props.disabled);
});
test('a resumed home goal keeps its original word count instead of shrinking to one',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run("var ws=buildWords(SEED_WORDS).slice(0,2);var s={progress:{},meta:{}};var loaded=loadOrCreateDailyRoutine(ws,s);var ss=loaded.session;ss=commitDailyRoutine(ss,ss.questions[0].id,{ok:true},ws).session;s=loadProgress();");
 const tree=a.render('Dashboard({words:ws,figures:[],state:s,onStartDaily:()=>{}})');
 function find(t){if(!t||typeof t!=='object')return;if(t.type?.name==='DailyGoal')return t;for(const c of [t.props?.children||[]].flat(9)){const r=find(c);if(r)return r;}}
 assert.equal(find(tree).props.goal,2);assert.equal(a.run('loadProfile().progress[ss.questions[0].word.id].routineLearning.legacy'),false);
});

test('a damaged imported question still allows the home screen and safe recovery',()=>{
 const a=app('2026-10-15T09:00:00Z');a.run("var ws=buildWords(SEED_WORDS).slice(0,2);var s={progress:{},meta:{}};var loaded=loadOrCreateDailyRoutine(ws,s);loaded.session.questions[0]=null;loaded.session.errors=2;updateProfilePatch({routineSession:loaded.session});");
 assert.doesNotThrow(()=>a.render('Dashboard({words:ws,figures:[],state:s,onStartDaily:()=>{}})'));
 assert.equal(a.run('loadOrCreateDailyRoutine(ws,s).session.status'),'stopped-time');
 assert.equal(a.run('loadProfile().routineSession.errors'),2);
});

test('a neutral answer revelation counts as exposure without grading or XP',()=>{
 const a=app('2026-10-14T09:00:00Z');a.run("var p={...EMPTY_PROGRESS,seen:10,next:addDays(10),routineLearning:{startedDay:'2026-10-01',stage:3,dueDay:'2026-10-25',meaningDays:{'2026-10-01':1,'2026-10-02':1},independentDays:{'2026-10-04':1,'2026-10-08':1},lastExposureDay:'2026-10-08'}};var s=gradeWord({progress:{a:p},meta:{xp:50}},'a','good','guided',0,{kind:'recall',assisted:true,neutral:true,revealed:true});");
 assert.equal(a.run('s.progress.a.routineLearning.lastExposureDay'),'2026-10-14');
 assert.equal(a.run('s.progress.a.correct'),0);assert.equal(a.run('s.progress.a.wrong'),0);assert.equal(a.run('s.meta.xp'),50);
 a.advance(86400000);a.run("var next=gradeWord(s,'a','good','recall',10,{kind:'recall',assisted:false});");
 assert.equal(a.run('next.progress.a.routineLearning.longGap'),false);assert.equal(a.run('next.progress.a.routineLearning.learned'),false);
});
