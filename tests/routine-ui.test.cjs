const {test}=require('node:test');const assert=require('node:assert/strict');const app=require('./app-helper.cjs');
function find(t,p){if(!t||typeof t!=='object')return;if(p(t))return t;for(const c of [t.props?.children||[]].flat(9)){const r=find(c,p);if(r)return r;}}
function setup(format='supported'){const a=app('2026-10-15T09:00:00Z');a.run(`var w=buildWord({word:'Exulter',nature:'verbe',definition_courte:'Être transporté de joie',definition:'Manifester une joie intense',example_1:'Les joueurs exultent après la victoire.',example_cloze_1:'Les joueurs […] après la victoire.'});var q={id:'test',word:w,format:'${format}',kind:'recall',exampleIndex:0,expectedIndependent:${format==='recall'}};var result=null;var draft={};`);return a;}
test('a supported exercise writes the base word and a hint never becomes independent recall',()=>{
 const a=setup();const expr='RoutineExercise({question:q,draft,onDraft:n=>draft={...draft,...n},onAnswer:r=>result=r,words:[w]})';
 let t=a.render(expr);assert.ok(find(t,n=>n.type==='input'));assert.ok(find(t,n=>n.props?.['aria-label']==='Lettres du mot'));
 assert.equal(find(t,n=>n.props?.['data-clue']==='meaning').props.children.join(''),'Manifester une joie intense');
 find(t,n=>n.type==='input').props.onChange({target:{value:'exulter'}});t=a.render(expr);find(t,n=>n.props?.label==='Valider').props.onClick();
 assert.equal(a.run('result.ok'),true);assert.equal(a.run('result.assisted'),true);
});
test('an autonomous question shows no answer letters, supports a saved hint and counts direct reveal as failure',()=>{
 const a=setup('recall');const expr='RoutineExercise({question:q,draft,onDraft:n=>draft={...draft,...n},onAnswer:r=>result=r,words:[w]})';
 let t=a.render(expr);assert.equal(find(t,n=>n.props?.['aria-label']==='Lettres du mot'),undefined);
 find(t,n=>n.props?.label==='Un indice').props.onClick();assert.equal(a.run('draft.hinted'),true);
 t=a.render(expr);assert.ok(find(t,n=>n.props?.['aria-label']==='Lettres du mot'));
 find(t,n=>n.props?.label==='Je ne sais pas').props.onClick();assert.equal(a.run('result.ok'),false);
});
test('definition QCM displays the word while context choices request its base form and include its meaning',()=>{
 const a=setup('meaning');a.run("q.options=[w,{id:'b',word:'Rasséréner',compact:'Rendre sa sérénité'},{id:'c',word:'Se rengorger',compact:'Afficher sa fierté'}]");
 let t=a.render('RoutineExercise({question:q,draft,onDraft:()=>{},onAnswer:r=>result=r,words:[w]})');
 assert.ok(find(t,n=>n.type==='h2'));const choice=find(t,n=>n.type==='button'&&n.props['data-option-id']==='b');assert.ok(choice);choice.props.onClick();assert.equal(a.run('result.ok'),false);
 a.run("q.format='context';q.kind='context';q.word.routineContext=contextAnswer(w,0)");
 t=a.render('RoutineExercise({question:q,draft,onDraft:()=>{},onAnswer:r=>result=r,words:[w]})');
 assert.ok(find(t,n=>n.props?.['data-clue']==='meaning'));
});
test('the matcher cannot accept a different existing corpus word as a spelling mistake',()=>{
 const a=setup();a.run("var other=buildWord({word:'Exultes',definition:'Autre mot'});");
 assert.equal(a.run("routineAnswerMatches('exultes',w,[w,other])"),false);
 assert.equal(a.run("routineAnswerMatches('exultre',w,[w])"),true);
 assert.equal(a.run("routineAnswerMatches('EXULTER',w,[w])"),true);
});
test('a definition containing the target never exposes it in an autonomous prompt',()=>{
 const a=app();a.run("var w=buildWord({word:'Ibérique',definition_courte:'Relatif à la péninsule Ibérique',definition:'Relatif à la péninsule Ibérique, à l’Espagne ou au Portugal.'});");
 assert.equal(a.run('textContainsAnswer(routineDefinition(w),w)'),false);assert.match(a.run('routineDefinition(w)'),/Espagne/);
});

test('daily UI shows the third correction before its stopped bilan and awards no completion bonus',async()=>{
 const a=app('2026-10-15T09:00:00Z');
 a.run("var ws=buildWords(SEED_WORDS).slice(0,5);var s={progress:{},meta:{}};ws.forEach(w=>s.progress[w.id]={...EMPTY_PROGRESS,seen:4,next:'2026-10-01'});saveProgress(s);");
 const expr='DailyTab({words:ws,state:s,setState:n=>s=n,onGoQuiz:()=>{},onGoReview:()=>{}})';
 let errors=0;
 for(let i=0;i<12;i++){
  const t=a.render(expr),exercise=find(t,n=>n.type?.name==='RoutineExercise');if(!exercise)break;
  const discovery=exercise.props.question.format==='discover';await exercise.props.onAnswer({ok:discovery,assisted:true});
  if(discovery)continue;
  errors++;
  const correction=find(a.render(expr),n=>n.type?.name==='RoutineCorrection');assert.ok(correction);
  if(errors===3)assert.equal(correction.props.errors,3);
  correction.props.onContinue();if(errors===3)break;
 }
 const bilan=find(a.render(expr),n=>n.type?.name==='RoutineBilan');assert.ok(bilan);assert.equal(bilan.props.session.status,'stopped-errors');assert.equal(bilan.props.session.bonusAwarded,false);
});

test('typing stays local, saves the draft once after a pause and grades the latest text',()=>{
 const a=setup('recall');a.run('var saves=[];');
 const expr='RoutineExercise({question:q,draft,onDraft:n=>saves.push(n.input),onAnswer:r=>result=r,words:[w]})';
 const input=()=>find(a.render(expr),n=>n.type==='input');
 for(const value of ['ex','exul','exulter'])input().props.onChange({target:{value}});
 assert.equal(input().props.value,'exulter');assert.equal(a.run('saves.length'),0);
 a.timers.splice(0).forEach(fn=>fn());assert.equal(a.run('saves.join()'),'exulter');
 input().props.onKeyDown({key:'Enter'});assert.equal(a.run('result.ok'),true);assert.equal(a.run('result.input'),'exulter');
});
test('a pending draft is saved when the app goes to the background and when the exercise closes',()=>{
 for(const leave of ['hide','unmount']){
  const a=setup('recall');a.run('var saves=[];');
  const expr='RoutineExercise({question:q,draft,onDraft:(n,now)=>saves.push(n.input+now),onAnswer:()=>{},words:[w]})';
  const t=a.render(expr);const cleanups=a.effects.splice(0).map(fn=>fn());
  find(t,n=>n.type==='input').props.onChange({target:{value:'exul'}});
  if(leave==='hide'){a.run('document.hidden=true');a.listeners.filter(l=>l.type==='visibilitychange').forEach(l=>l.fn());}
  else cleanups.forEach(fn=>fn?.());
  assert.equal(a.run('saves.join()'),'exultrue',leave);
 }
});
test('a saved draft fills the field again after a reload',()=>{
 const a=setup('recall');a.run("draft={input:'exul'};");
 assert.equal(find(a.render('RoutineExercise({question:q,draft,onDraft:()=>{},onAnswer:()=>{},words:[w]})'),n=>n.type==='input').props.value,'exul');
});
test('a draft saved while leaving does not wait for the cross-tab lock',()=>{
 const a=app('2026-10-15T09:00:00Z');
 a.run("var ws=buildWords(SEED_WORDS).slice(0,1);var s={progress:{[ws[0].id]:{...EMPTY_PROGRESS,seen:4,next:'2026-10-01',routineLearning:{stage:3,dueDay:'2026-10-15',meaningDays:{'2026-10-01':1,'2026-10-02':1}}}},meta:{}};saveProgress(s);navigator.locks={request:()=>new Promise(()=>{})};");
 const exercise=find(a.render('DailyTab({words:ws,state:s,setState:n=>s=n})'),n=>n.type?.name==='RoutineExercise');
 assert.equal(exercise.props.question.format,'recall');exercise.props.onDraft({input:'ab'},true);
 assert.equal(a.run('loadProfile().routineSession.draft.input'),'ab');
});
