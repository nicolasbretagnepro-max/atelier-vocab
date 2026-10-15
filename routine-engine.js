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
  const validDays=value=>Object.fromEntries(Object.entries(value||{}).filter(([d,n])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&n).map(([d])=>[d,1]));
  function learning(p={},day){const old=p.routineLearning||{};return {...old,version:1,legacy:old.legacy??!!p.seen,
    startedDay:old.startedDay||p.learning?.startedDay||p.firstCorrectDay||day,
    stage:Math.max(0,Math.min(8,Number(old.stage)||0)),meaningDays:validDays(old.meaningDays),independentDays:validDays(old.independentDays),
    learned:!!old.learned,retained:!!old.retained,longGap:!!old.longGap,
    lastExposureDay:old.lastExposureDay||null,dueDay:old.dueDay||null};}
  function usable(w){return !!(w&&String(w.word||'').trim()&&String(w.compact||w.definition||'').trim());}
  function level(p={},day){const l=learning(p,day);if(l.relearning)return 1;
    const count=Object.keys(l.meaningDays).filter(d=>d<day).length;
    if(l.legacy&&!p.routineLearning&&p.learning?.phase==='consolidated')return 3;
    return count>=2?3:count>=1?2:1;
  }
  function select(words,progress={},options={}){
    const now=options.now??Date.now(),zone=zoneName(options.zone),day=options.day||dayKey(now,zone);
    const list=[...new Map((words||[]).filter(usable).map(w=>[w.id,w])).values()],p=w=>progress[w.id]||{};
    const due=w=>{const x=p(w);if(!x.seen)return false;const d=x.routineLearning?.dueDay;return d?d<=day:!Number.isFinite(Date.parse(x.next))||Date.parse(x.next)<=now;};
    const dueDate=w=>p(w).routineLearning?.dueDay||String(p(w).next||'').slice(0,10);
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
      if(event.assisted){l.independentDays={};l.longGap=false;l.learned=false;l.retained=false;l.relearning=true;l.dueDay=addDays(day,1);p.next=midnight(l.dueDay,zone);}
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
      const due=!l.dueDay||l.dueDay<=day;
      if(!l.dueDay){l.dueDay=addDays(day,1);l.lastScheduledDay=day;}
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
  return {norm,zoneName,dayKey,addDays,daysBetween,midnight,usable,learning,level,select,recordLearning};
});
