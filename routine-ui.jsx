// The daily UI only renders serialized questions; grading and storage live in the adapter.
function routineAnswerMatches(value,word,words) {
  const n=AtelierRoutine.norm(value),expected=AtelierRoutine.norm(word.word);
  if(n===expected)return true;
  if(n.length<7||expected.length<7||words.some(w=>AtelierRoutine.norm(w.word)===n))return false;
  const close=(a,b)=>{
    if(editDistance(a,b)<=1)return true;
    if(a.length!==b.length)return false;
    const diff=[...a].map((c,i)=>c!==b[i]?i:-1).filter(i=>i>=0);
    return diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]];
  };
  const matches=words.filter(w=>close(n,AtelierRoutine.norm(w.word)));
  return close(n,expected)&&matches.every(w=>w.id===word.id);
}
function RoutineExample({word,index=0}) {
  const source=contextAnswer(word,index),text=word.examples?.[index]?.example||word.examples?.[0]?.example||'';
  if(!text)return null;
  const term=source?.answer||word.word,at=text.toLocaleLowerCase('fr').indexOf(term.toLocaleLowerCase('fr'));
  return <p style={{fontSize:17,lineHeight:1.65,fontStyle:'italic',padding:14,borderLeft:`3px solid ${C.blue}`,background:`${C.blue}08`,margin:'12px 0'}}>
    {at<0?text:<>{text.slice(0,at)}<strong>{text.slice(at,at+term.length)}</strong>{text.slice(at+term.length)}</>}
  </p>;
}
function routineDefinition(word) {
  const choices=[word.definition,word.compact].filter(Boolean);
  const safe=choices.find(t=>!textContainsAnswer(t,word));
  if(safe)return safe;
  return String(choices[0]||'').replace(new RegExp(`(?<![\\p{L}])${escapeRegExp(word.word)}(?![\\p{L}])`,'giu'),'[…]');
}
function RoutineExercise({question:q,draft={},onDraft,onAnswer,words}) {
  // La saisie reste locale : passer par la sauvegarde asynchrone à chaque touche déplaçait le curseur et perdait des lettres.
  const [input,setInput]=useState(draft.input||'');
  const latest=useRef(input),saved=useRef(input),timer=useRef(null),save=useRef(onDraft);save.current=onDraft;
  const flush=useCallback(leaving=>{clearTimeout(timer.current);if(latest.current!==saved.current){saved.current=latest.current;save.current({input:latest.current},leaving);}},[]);
  const type=value=>{latest.current=value;setInput(value);clearTimeout(timer.current);timer.current=setTimeout(()=>flush(false),600);};
  useEffect(()=>{
    const onHide=()=>{if(document.hidden)flush(true);},onLeave=()=>flush(true);
    document.addEventListener('visibilitychange',onHide);window.addEventListener('pagehide',onLeave);
    return()=>{document.removeEventListener('visibilitychange',onHide);window.removeEventListener('pagehide',onLeave);flush(true);};
  },[flush]);
  const submitInput=()=>{const value=latest.current;if(value.trim())onAnswer({ok:routineAnswerMatches(value,word,words),assisted:q.format!=='recall'||!!draft.hinted,input:value});};
  const word=q.word,definition=routineDefinition(word),source=word.routineContext||contextAnswer(word,q.exampleIndex);
  if(q.format==='discover')return <div>
    <Pill label={word.nature||'Mot à découvrir'} color={C.purple}/>
    <h2 className="word-title" style={{fontSize:32,margin:'12px 0'}}>{word.word}</h2>
    <p style={{fontSize:18,lineHeight:1.6}}>{word.definition||word.compact}</p>
    <RoutineExample word={word}/>
    {word.memoryTip&&<p style={{lineHeight:1.6,margin:'12px 0'}}>Pour retenir : {word.memoryTip}</p>}
    <Btn label="J’ai découvert le mot · continuer" variant="primary" full onClick={()=>onAnswer({ok:true,assisted:true})}/>
  </div>;
  const isChoice=!!q.options;
  const context=q.kind==='context'&&!!source;
  return <div>
    <p style={{fontSize:14,color:C.sub,lineHeight:1.5,marginBottom:12}}>{q.format==='meaning'?'Choisis la définition qui correspond à ce mot.':context?'Retrouve le mot étudié qui correspond à ce sens.':q.format==='recall'?'Retrouve le mot étudié à partir de sa définition.':'Reconstitue le mot déjà découvert à l’aide des lettres.'}</p>
    {q.format==='meaning'&&isChoice?<h2 className="word-title" style={{fontSize:28,margin:'8px 0 18px'}}>{word.word}</h2>:
      <p data-clue="meaning" style={{fontSize:19,fontWeight:700,lineHeight:1.5,marginBottom:14}}>{definition}</p>}
    {context&&<p style={{fontSize:18,lineHeight:1.6,padding:14,background:`${C.blue}08`,borderRadius:12,marginBottom:14}}>{source.prompt}</p>}
    {isChoice?<div className="choice-grid">{q.options.map(option=><button key={option.id} data-option-id={option.id}
      onClick={()=>onAnswer({ok:option.id===word.id,chosenId:option.id,assisted:true})}
      style={{textAlign:'left',fontSize:17,lineHeight:1.5,padding:16,border:`1.5px solid ${C.border}`,borderRadius:13,background:C.solid,color:C.text,cursor:'pointer',minHeight:56}}>
      {q.format==='meaning'?option.compact||option.definition:option.word}
    </button>)}</div>:<>
      <p style={{fontSize:14,color:C.sub,margin:'0 0 10px'}}>{/verbe/i.test(word.nature)?'Écris le verbe à l’infinitif.':'Écris le mot sous sa forme de base.'} Les accents ne sont pas pénalisants.</p>
      {(q.format!=='recall'||draft.hinted)&&<p aria-label="Lettres du mot" style={{fontSize:25,letterSpacing:2,fontWeight:800,overflowWrap:'anywhere',margin:'12px 0'}}>{recallPattern(word.word,1)}</p>}
      <input aria-label="Ta réponse" value={input} onChange={e=>type(e.target.value)}
        onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent?.isComposing)submitInput();}}
        autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Écris le mot…"
        style={{width:'100%',padding:14,fontSize:18,border:`1.5px solid ${C.border}`,borderRadius:12,marginBottom:12,background:C.solid,color:C.text}}/>
      <Btn label="Valider" variant="primary" full disabled={!input.trim()} onClick={submitInput}/>
      {q.format==='recall'&&<Btn label="Un indice" variant="ghost" full disabled={draft.hinted} onClick={()=>onDraft({hinted:true})}/>}
    </>}
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:14}}>
      <Btn label="Je ne sais pas" small variant="ghost" onClick={()=>onAnswer({ok:false,assisted:!!draft.hinted,revealed:true})}/>
      <Btn label="Question ambiguë" small variant="ghost" onClick={()=>onAnswer({ok:true,neutral:true,reported:true})}/>
    </div>
  </div>;
}
function RoutineCorrection({question:q,result,onContinue,errors}) {
  if(result.reason==='content-changed')return <div><p role="status" style={{lineHeight:1.6,marginBottom:16}}>Le contenu de cette fiche a été mis à jour. Cette question est passée sans erreur ni réussite enregistrée.</p><Btn label="Continuer" variant="primary" full onClick={onContinue}/></div>;
  const chosen=q.options?.find(w=>w.id===result.chosenId);
  const difference=q.word.qcmDifferences?.find(d=>chosen&&norm(d.word)===norm(chosen.word))?.difference;
  return <div aria-live="polite">
    <p role="status" style={{fontSize:18,fontWeight:800,color:result.neutral?C.blue:result.ok?C.green:C.orange,marginBottom:12}}>
      {result.neutral?result.reason==='content-changed'?'Le contenu a changé : question passée sans notation.':'Question signalée : aucune erreur comptée.':result.ok?result.assisted?'Bien retrouvé avec de l’aide':'Retrouvé sans aide':'Reprenons ce mot ensemble'}</p>
    <h2 className="word-title" style={{fontSize:28,margin:'10px 0'}}>{q.word.word}</h2>
    <p style={{fontSize:18,lineHeight:1.6}}>{q.word.definition||q.word.compact}</p>
    {chosen&&chosen.id!==q.word.id&&<p style={{fontSize:16,lineHeight:1.6,marginTop:12}}>{difference||`« ${chosen.word} » correspond à : ${chosen.compact||chosen.definition}.`}</p>}
    <RoutineExample word={q.word} index={q.exampleIndex}/>
    {q.word.memoryTip&&<p style={{fontSize:16,lineHeight:1.6,marginBottom:12}}>Pour retenir : {q.word.memoryTip}</p>}
    {!result.ok&&errors>=3&&<p style={{margin:'12px 0',lineHeight:1.5}}>Trois erreurs ont été atteintes. Tes acquis sont conservés ; les difficultés reviendront dans une prochaine routine.</p>}
    <Btn label={errors>=3?'Voir mon bilan':'Continuer'} variant="primary" full onClick={onContinue}/>
  </div>;
}
function RoutineBilan({session,state,onGoQuiz,onGoReview}) {
  const evaluated=session.results.filter(r=>r.evaluated&&!r.neutral),discovered=new Set(session.results.filter(r=>r.kind==='discover'&&!r.neutral).map(r=>r.wordId));
  const independent=evaluated.filter(r=>r.ok&&r.kind==='recall'&&!r.assisted).length,assisted=evaluated.filter(r=>r.ok&&r.assisted).length;
  const words=[...new Map(session.questions.filter(q=>session.results.some(r=>r.wordId===q.word.id&&!r.neutral)).map(q=>[q.word.id,q.word])).values()];
  const xp=evaluated.reduce((n,r)=>n+(r.ok?r.assisted?5:10:0),0)+(session.bonusAwarded?ROUTINE_COMPLETION_BONUS:0);
  return <div style={{display:'flex',flexDirection:'column',gap:14}}>
    <Card><h2 style={{fontSize:25,marginBottom:12}}>{session.status==='stopped-errors'?'Bilan · trois erreurs atteintes':session.status==='stopped-time'?'Bilan de ta séance':session.status==='empty'?'Tes révisions sont à jour':'Routine terminée'}</h2>
      <p style={{fontSize:17,lineHeight:1.6}}>{session.legacyComplete?'Ta routine de cette journée a déjà été terminée.':`${discovered.size} mot${discovered.size>1?'s':''} découvert${discovered.size>1?'s':''} · ${independent} rappel${independent>1?'s':''} sans aide · ${assisted} réponse${assisted>1?'s':''} accompagnée${assisted>1?'s':''}.`}</p>
      <p style={{marginTop:10,color:C.sub}}>{session.errors}/3 erreurs · +{xp} XP</p>
      {session.notice&&<p role="status" style={{lineHeight:1.6,marginTop:10}}>{session.notice}</p>}
      {session.status==='stopped-errors'&&<p style={{lineHeight:1.6,marginTop:10}}>La routine évaluée s’arrête ici pour aujourd’hui. Les réponses déjà travaillées sont sauvegardées.</p>}
    </Card>
    {words.length>0&&<Card><h3 style={{marginBottom:12}}>Les mots travaillés</h3>{words.map(w=>{
      const l=state.progress[w.id]?.routineLearning;
      return <div key={w.id} style={{padding:'12px 0',borderBottom:`1px solid ${C.border}`}}>
        <strong style={{fontSize:18}}>{w.word}</strong><p style={{lineHeight:1.5,marginTop:4}}>{w.compact||w.definition}</p>
        <p style={{fontSize:14,color:C.sub,marginTop:5}}>{l?.retained?'Retenu dans la durée':l?.learned?'Appris':'En apprentissage'}{l?.dueDay?` · prochaine rencontre à partir du ${l.dueDay.split('-').reverse().join('/')}`:''}</p>
      </div>;
    })}</Card>}
    <Card><p style={{lineHeight:1.6,marginBottom:12}}>Tu peux t’arrêter ici. Les autres modes restent disponibles si tu souhaites poursuivre.</p>
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><Btn label="Révision libre" variant="ghost" onClick={onGoReview}/><Btn label="Quiz libre" variant="ghost" onClick={onGoQuiz}/></div>
    </Card>
  </div>;
}
function DailyTab({words,state,setState,onMilestone,onGoReview,onGoQuiz,onGoHome}) {
  const [view,setView]=useState(()=>loadOrCreateDailyRoutine(words,state));
  const current=useRef(view);current.current=view;
  const wordsRef=useRef(words);wordsRef.current=words;
  const anchor=useRef(null),clock=useRef(Date.now()),busy=useRef(false);
  const run=useCallback((operation,immediate=false)=>{
    const apply=()=>{
      const before=current.current;
      const next=operation(before.session);
      current.current=next;setView(next);setState(next.state);
      if(next.session?.results.length>before.session?.results.length){
        const r=next.session.results.at(-1);if(!r.neutral&&r.evaluated)haptic(r.ok?'correct':'wrong');
      }
      return next;
    };
    // En quittant la page, attendre le verrou ferait perdre l'écriture.
    if(!immediate&&navigator.locks?.request)return navigator.locks.request('atelier-vocab-daily-profile',apply);
    return apply();
  },[setState]);
  useEffect(()=>{
    const refresh=()=>{const next=loadOrCreateDailyRoutine(wordsRef.current,current.current.state);current.current=next;setView(next);setState(next.state);};
    const onStorage=e=>{if(e.key===STORE_PROFILE)refresh();};
    const flush=()=>{const now=Date.now(),elapsed=now-clock.current;clock.current=now;if(!document.hidden&&current.current.session?.status==='active')run(s=>saveDailyRoutineTime(s,elapsed,wordsRef.current));};
    const onVisibility=()=>{clock.current=Date.now();if(!document.hidden)refresh();};
    window.addEventListener('storage',onStorage);document.addEventListener('visibilitychange',onVisibility);
    const timer=setInterval(flush,5000);
    return()=>{clearInterval(timer);window.removeEventListener('storage',onStorage);document.removeEventListener('visibilitychange',onVisibility);};
  },[run,setState]);
  const s=view.session,q=s?.questions[s.index];
  useEffect(()=>{anchor.current?.scrollIntoView?.({block:'start',behavior:'auto'});},[s?.index]);
  const submit=result=>{
    if(busy.current)return;busy.current=true;
    const questionId=q?.id;
    const action=()=>run(session=>commitDailyRoutine(session,questionId,result,wordsRef.current));
    if(result.reported&&q)reportAmbiguousQcm(q.word);
    Promise.resolve(action()).finally(()=>{busy.current=false;});
  };
  if(!s)return <Card><p>Préparation de ta routine…</p></Card>;
  const error=view.error&&<p role="alert" style={{lineHeight:1.5,color:C.red,margin:'10px 0'}}>{view.error}</p>;
  if(!s.feedback&&s.status!=='active')return <>{error}<RoutineBilan session={s} state={view.state} onGoQuiz={onGoQuiz} onGoReview={onGoReview}/></>;
  const names={discover:'Découverte',meaning:'Compréhension',context:'Contexte accompagné',supported:'Rappel accompagné',recall:'Rappel autonome'};
  return <div ref={anchor} style={{display:'flex',flexDirection:'column',gap:14,scrollMarginTop:12}}>
    <Card style={{padding:16}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,marginBottom:12}}>
        <strong style={{fontSize:16}}>{q?.boss?'Boss · Dernier rappel':names[q?.format]||'Routine'}</strong>
        <span aria-label={`${3-s.errors} vie${3-s.errors>1?'s':''} restante${3-s.errors>1?'s':''} sur 3`} style={{whiteSpace:'nowrap',fontSize:19,color:C.red}}>{'♥'.repeat(Math.max(0,3-s.errors))}<span style={{color:C.ter}}>{'♡'.repeat(s.errors)}</span></span>
      </div>
      <ProgressMeter value={s.index+(s.feedback?1:0)} max={s.questions.length} label="Progression de la routine"/>
      <p style={{fontSize:13,color:C.sub,marginTop:8}}>{Math.min(s.index+1,s.questions.length)}/{s.questions.length} rencontres · {s.errors}/3 erreurs</p>
    </Card>
    {error}
    {s.activeMs>=600000&&!s.feedback&&<Card><p style={{lineHeight:1.6}}>Tu as travaillé dix minutes. Tu peux faire une pause ou consulter ton bilan.</p><Btn label="Voir mon bilan" variant="ghost" full onClick={()=>run(session=>saveDailyRoutineTime(session,0,wordsRef.current,true))}/>{onGoHome&&<Btn label="Reprendre plus tard" variant="ghost" full onClick={onGoHome}/>}</Card>}
    <Card className="question-card">
      {s.feedback?<RoutineCorrection question={q} result={s.feedback} errors={s.errors} onContinue={()=>run(session=>continueDailyRoutine(session,wordsRef.current,q?.id))}/>:
        q&&<RoutineExercise key={q.id} question={q} draft={s.draft} words={words} onDraft={(draft,leaving)=>run(session=>saveDailyRoutineDraft(session,draft,wordsRef.current,q.id),leaving)} onAnswer={submit}/>}
    </Card>
  </div>;
}
