// Planification des rappels : fonction pure, sans accès au téléphone ni au stockage.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AtelierReminders=api;})(globalThis,function(){
  'use strict';
  // Un rappel par jour la première semaine, puis deux relances, puis silence :
  // une app ignorée depuis deux semaines ne doit pas insister.
  const OFFSETS=[0,1,2,3,4,5,6,7,10,14],FIRST_ID=4100,SESSION_LIMIT=8;
  const DEFAULTS=Object.freeze({enabled:false,time:'07:45'});
  function normalize(settings){
    const time=/^([01]\d|2[0-3]):[0-5]\d$/.test(settings?.time||'')?settings.time:DEFAULTS.time;
    return {enabled:!!settings?.enabled,time};
  }
  function dueBy(words,progress,limit){
    return words.filter(w=>{const p=progress?.[w.id];if(!p?.seen)return false;const due=Date.parse(p.next);return !Number.isFinite(due)||due<=limit;})
      .sort((a,b)=>(Date.parse(progress[a.id].next)||0)-(Date.parse(progress[b.id].next)||0));
  }
  function message(due){
    if(!due.length)return {title:'Ta séance du jour',body:'De nouveaux mots t’attendent.'};
    const n=Math.min(SESSION_LIMIT,due.length),first=due[0].word;
    return n===1?{title:'Un mot à revoir',body:`« ${first} » commence à s’effacer.`}
      :{title:`${n} mots à revoir`,body:`« ${first} » et ${n-1} autre${n>2?'s':''} commencent à s’effacer.`};
  }
  const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  function plan({settings,now=Date.now(),words=[],progress={},doneDay=null}){
    const {enabled,time}=normalize(settings);if(!enabled)return [];
    const [hour,minute]=time.split(':').map(Number),today=new Date(now);
    return OFFSETS.flatMap((offset,i)=>{
      // Date locale : l'heure choisie reste la même au changement d'heure.
      const at=new Date(today.getFullYear(),today.getMonth(),today.getDate()+offset,hour,minute);
      if(at.getTime()<=now||(offset===0&&doneDay===dayKey(today)))return [];
      return [{id:FIRST_ID+i,at,...message(dueBy(words,progress,at.getTime()))}];
    });
  }
  return {DEFAULTS,IDS:OFFSETS.map((_,i)=>FIRST_ID+i),normalize,plan};
});
