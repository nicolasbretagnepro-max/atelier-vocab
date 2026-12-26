(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AtelierRoutine=api;})(globalThis,function(){
  'use strict';
  const DAY=86400000,INTERVALS=[1,2,4,7,16,30,30,60,90];
  const copy=x=>JSON.parse(JSON.stringify(x));
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[’']/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  function zoneName(zone){try{new Intl.DateTimeFormat('fr',{timeZone:zone}).format();return zone||Intl.DateTimeFormat().resolvedOptions().timeZone;}catch{return 'Europe/Paris';}}
  function parts(now,zone){return Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zoneName(zone),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(now)).map(p=>[p.type,p.value]));}
  function dayKey(now=Date.now(),zone){const p=parts(now,zone);return `${p.year}-${p.month}-${p.day}`;}
  function addDays(day,n){return new Date(Date.parse(day+'T12:00:00Z')+n*DAY).toISOString().slice(0,10);}
  const daysBetween=(a,b)=>a&&b?Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/DAY):0;
  function midnight(day,zone){const target=Date.parse(day+'T00:00:00Z');let time=target;for(let i=0;i<3;i++){const p=parts(time,zone);const represented=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);time+=target-represented;}return new Date(time).toISOString();}
  const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
  const validDays=value=>Object.fromEntries(Object.entries(value||{}).filter(([d,n])=>validDay(d)&&n).map(([d])=>[d,1]));
  // Un mot hérité déjà espacé reprend au palier couvert par son ancien intervalle.
  const inheritedStage=p=>p.routineLearning||p.learning?.phase!=='consolidated'?0:Math.max(0,INTERVALS.findLastIndex(n=>n<=(Number(p.intervalDays)||0)));
  function learning(p={},day){const old=p.routineLearning||{};return {...old,version:1,legacy:old.legacy??!!p.seen,
    startedDay:old.startedDay||p.learning?.startedDay||p.firstCorrectDay||day,
    // Un réapprentissage repart toujours de zéro : à un palier supérieur, les exercices aidés ne pourraient jamais en sortir.
    stage:old.relearning?0:Math.max(0,Math.min(8,Number(old.stage??inheritedStage(p))||0)),meaningDays:validDays(old.meaningDays),independentDays:validDays(old.independentDays),
    learned:!!old.learned,retained:!!old.retained,longGap:!!old.longGap,
    lastExposureDay:validDay(old.lastExposureDay)?old.lastExposureDay:null,dueDay:validDay(old.dueDay)?old.dueDay:null};}
  function usable(w){return !!(w&&String(w.word||'').trim()&&String(w.compact||w.definition||'').trim());}
  function level(p={},day){const l=learning(p,day);if(l.relearning)return 1;
    const count=Object.keys(l.meaningDays).filter(d=>d<day).length;
    if(l.legacy&&!p.routineLearning&&p.learning?.phase==='consolidated')return 3;
    if(l.legacy&&l.stage>=2)return 3;
    return count>=2?3:count>=1?2:1;
  }
  function select(words,progress={},options={}){
    const now=options.now??Date.now(),zone=zoneName(options.zone),day=options.day||dayKey(now,zone);
    const list=[...new Map((words||[]).filter(usable).map(w=>[w.id,w])).values()],p=w=>progress[w.id]||{};
    const due=w=>{const x=p(w);if(!x.seen)return false;const d=x.routineLearning?.dueDay;return validDay(d)?d<=day:!Number.isFinite(Date.parse(x.next))||Date.parse(x.next)<=now;};
    const dueDate=w=>validDay(p(w).routineLearning?.dueDay)?p(w).routineLearning.dueDay:(Number.isFinite(Date.parse(p(w).next))?String(p(w).next).slice(0,10):day);
    const dueWords=list.filter(due).sort((a,b)=>dueDate(a).localeCompare(dueDate(b))||
      String(p(b).lastWrongDay||'').localeCompare(String(p(a).lastWrongDay||''))||
      String(p(a).routineLearning?.lastExposureDay||p(a).learning?.lastSeenDay||'').localeCompare(String(p(b).routineLearning?.lastExposureDay||p(b).learning?.lastSeenDay||''))||String(a.id).localeCompare(String(b.id)));
    const configured=Math.max(0,Math.min(2,Number.isFinite(Number(options.newPerDay))?Math.round(Number(options.newPerDay)):2));
    const newLimit=Math.min(configured,dueWords.length>=12?0:dueWords.length>=8?1:2);
    const introduced=list.filter(w=>p(w).seen&&(p(w).routineLearning?.startedDay||p(w).learning?.startedDay)===day).length;
    const hash=w=>[...day+':'+w.id].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
    return {discover:list.filter(w=>!p(w).seen).sort((a,b)=>hash(a)-hash(b)).slice(0,Math.max(0,newLimit-introduced)),
      review:dueWords.slice(0,8),dueCount:dueWords.length,waiting:Math.max(0,dueWords.length-8),newLimit,
      invalid:(words||[]).filter(w=>!usable(w)).map(w=>w?.id)};
  }
  function recordLearning(progress,event,options={}){
    const p=copy(progress||{}),now=options.now??Date.now(),zone=zoneName(options.zone),day=options.day||dayKey(now,zone),l=learning(p,day);
    const priorExposure=l.lastExposureDay;
    if(event.neutral)return p;
    l.lastExposureDay=day;
    if(event.kind==='exposure'){
      if(event.assisted){l.independentDays={};l.longGap=false;l.learned=false;l.retained=false;l.relearning=true;l.stage=0;l.dueDay=addDays(day,1);p.next=midnight(l.dueDay,zone);}
      p.routineLearning=l;return p;
    }
    const independent=event.kind==='recall'&&!event.assisted&&event.ok;
    if(event.ok===false||(event.kind==='recall'&&event.assisted&&(event.expectedIndependent??l.stage>=2))){
      l.independentDays={};l.longGap=false;l.learned=false;l.retained=false;l.relearning=true;l.stage=0;
      l.dueDay=addDays(day,1);l.lastScheduledDay=day;l.lastFailureDay=event.ok===false?day:l.lastFailureDay;
    }else{
      if(event.ok&&['meaning','context'].includes(event.kind))l.meaningDays[day]=1;
      // A supported reconstruction also checks the previously introduced meaning.
      if(event.ok&&event.kind==='recall'&&event.assisted&&!event.expectedIndependent)l.meaningDays[day]=1;
      if(independent&&l.lastFailureDay!==day){l.independentDays[day]=1;if(daysBetween(priorExposure,day)>=7)l.longGap=true;}
      const due=l.dueDay?l.dueDay<=day:!(Date.parse(p.next)>now);
      if(!l.dueDay&&!l.stage){l.dueDay=addDays(day,1);l.lastScheduledDay=day;}
      else if(due&&l.lastScheduledDay!==day&&event.kind!=='discover'){
        if((l.stage===0&&event.ok)||(l.stage>=1&&independent)){
          l.stage=Math.min(8,l.stage+1);l.dueDay=addDays(day,INTERVALS[l.stage]);l.lastScheduledDay=day;l.relearning=false;
        }else if(event.kind==='recall'){
          l.dueDay=addDays(day,1);l.lastScheduledDay=day;
        }
      }
      if(Object.keys(l.meaningDays).length>=2&&Object.keys(l.independentDays).length>=3&&daysBetween(l.startedDay,day)>=14&&l.longGap){l.learned=true;}
      if(l.learned&&independent&&daysBetween(l.startedDay,day)>=30)l.retained=true;
    }
    p.routineLearning=l;if(l.dueDay)p.next=midnight(l.dueDay,zone);return p;
  }
  const fingerprint=w=>JSON.stringify([w?.id,w?.word,w?.compact,w?.definition,w?.nature,w?.examples]);
  const hash=text=>[...text].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
  function createSession(prepared,selection,options={}){
    const zone=zoneName(options.zone),day=options.day||dayKey(options.now,zone),id=`daily-${day}-${options.now??Date.now()}-${Math.random().toString(36).slice(2,8)}`;
    const byId=new Map(prepared.map(w=>[w.id,w])),get=w=>copy(byId.get(w.id)||w),questions=[];
    function add(w,format,kind,exampleIndex=0){
      if(questions.length>=22)return;
      const word=get(w),qid=`${id}:${questions.length}:${word.id}`;
      const candidates=format==='meaning'?word.routineChoices:format==='context'?word.routineContextChoices:[];
      let actual=format,choices=null;
      if(['meaning','context'].includes(format)){
        if(candidates?.length>=2)choices=[word,...candidates].map(copy).sort((a,b)=>hash(qid+a.id)-hash(qid+b.id));
        else actual='supported';
      }
      questions.push({id:qid,word,format:actual,kind,options:choices,exampleIndex,expectedIndependent:actual==='recall',boss:false});
    }
    const discover=selection.discover||[],review=selection.review||[];
    discover.forEach(w=>add(w,'discover','discover'));
    discover.forEach(w=>add(w,'meaning','meaning'));
    review.filter(w=>(byId.get(w.id)?.routineLevel||1)<3).forEach(w=>add(w,'meaning','meaning'));
    discover.forEach(w=>add(w,'context','context'));
    review.forEach(w=>add(w,(byId.get(w.id)?.routineLevel||1)>=3?'recall':'supported','recall',1));
    // The final recall uses already budgeted questions, never an extra round.
    let bosses=0;
    for(let i=questions.length-1;i>=0&&bosses<3;i--){
      const q=questions[i];if(q.format==='discover')break;
      const last=questions.slice(0,i).map(x=>x.word.id).lastIndexOf(q.word.id);
      if(last>=0&&i-last<3)break;
      if(last<0&&discover.some(w=>w.id===q.word.id))break;
      q.boss=true;bosses++;
    }
    return {version:1,id,day,zone,revision:0,index:0,errors:0,status:questions.length?'active':'empty',questions,results:[],feedback:null,draft:{},retryIds:[],activeMs:0,bonusAwarded:false,createdAt:options.now??Date.now(),invalid:selection.invalid||[]};
  }
  function answer(session,questionId,result){
    const q=session?.questions?.[session.index];
    if(!q||q.id!==questionId||session.status!=='active'||session.feedback||session.results.some(r=>r.questionId===questionId))return {session,accepted:false};
    const next=copy(session),evaluated=q.format!=='discover'&&!result.neutral;
    const r={...result,kind:q.kind,questionId,wordId:q.word.id,assisted:!!(result.assisted||q.format!=='recall'||session.draft?.hinted),expectedIndependent:q.expectedIndependent,evaluated};
    next.results.push(r);next.feedback=r;next.draft={};next.revision++;
    if(evaluated&&result.ok===false){
      next.errors++;
      if(next.errors>=3)next.status='stopped-errors';
      else if(next.retryIds.length<2&&!next.retryIds.includes(q.word.id)&&next.questions.length<24){
        const following=next.questions.slice(next.index+1,next.index+3);
        if(following.length===2&&following.every(x=>x.word.id!==q.word.id)){
          const retry={...copy(q),id:q.id+':retry',format:'supported',options:null,expectedIndependent:false,boss:false,retry:true,retryOf:q.id};
          next.questions.splice(next.index+3,0,retry);next.retryIds.push(q.word.id);
        }
      }
    }
    return {session:next,accepted:true,result:r};
  }
  function advance(session){
    if(!session.feedback)return session;
    const next=copy(session);next.feedback=null;next.index++;next.revision++;
    if(next.status==='active'&&next.index>=next.questions.length)next.status='completed';
    return next;
  }
  function edit(session,questionId,draft){
    if(session.status!=='active'||session.feedback||session.questions[session.index]?.id!==questionId)return session;
    const next=copy(session);next.draft={...next.draft,...draft};next.revision++;return next;
  }
  function tick(session,elapsedMs){const next=copy(session);next.activeMs=(next.activeMs||0)+Math.max(0,Math.min(60000,Number(elapsedMs)||0));return next;}
  function compatible(question,words){const map=new Map(words.map(w=>[w.id,w]));return [question.word,...(question.options||[])].every(w=>map.has(w.id)&&fingerprint(w)===fingerprint(map.get(w.id)));}
  function restore(profile,prepared,selection,options){
    const s=profile.routineSession,day=options.day||dayKey(options.now,options.zone);
    const valid=s?.version===1&&typeof s.id==='string'&&Number.isFinite(s.createdAt)&&Number.isInteger(s.revision)&&s.revision>=0&&
      Array.isArray(s.retryIds)&&s.retryIds.length<=2&&s.retryIds.every(id=>typeof id==='string')&&
      s.draft&&typeof s.draft==='object'&&!Array.isArray(s.draft)&&(s.draft.input===undefined||typeof s.draft.input==='string')&&(s.draft.hinted===undefined||typeof s.draft.hinted==='boolean')&&
      Number.isFinite(s.activeMs)&&s.activeMs>=0&&Array.isArray(s.questions)&&s.questions.length<=24&&
      s.questions.every(q=>q&&typeof q.id==='string'&&usable(q.word)&&['discover','meaning','context','supported','recall'].includes(q.format)&&(!q.options||Array.isArray(q.options)&&q.options.every(usable)))&&
      Array.isArray(s.results)&&s.results.length<=24&&s.results.every(r=>r&&typeof r.questionId==='string')&&
      Number.isInteger(s.index)&&s.index>=0&&s.index<=s.questions.length&&(s.status!=='active'||s.index<s.questions.length)&&
      (!s.feedback||s.feedback.questionId===s.questions[s.index]?.id)&&Number.isInteger(s.errors)&&s.errors>=0&&s.errors<=3&&
      ['active','completed','stopped-errors','empty','stopped-time'].includes(s.status);
    if(valid&&s.day===day)return {session:s.errors>=3&&s.status==='active'?{...s,status:'stopped-errors'}:s,history:profile.routineHistory||[]};
    if(s&&s.day===day&&!valid){
      const safe=createSession([],{},options);safe.status='stopped-time';safe.errors=Math.max(0,Math.min(3,Number(s.errors)||0));safe.notice='La sauvegarde de cette séance est incomplète. Tes acquis sont conservés ; les modes libres restent accessibles.';
      return {session:safe,history:profile.routineHistory||[]};
    }
    const history=[...(profile.routineHistory||[])];
    if(valid)history.push({day:s.day,status:s.status==='active'?'expired':s.status,errors:s.errors,results:s.results,activeMs:s.activeMs});
    return {session:createSession(prepared,selection,options),history:history.slice(-30)};
  }
  return {norm,zoneName,dayKey,addDays,daysBetween,midnight,usable,learning,level,select,recordLearning,fingerprint,createSession,answer,advance,edit,tick,compatible,restore};
});
