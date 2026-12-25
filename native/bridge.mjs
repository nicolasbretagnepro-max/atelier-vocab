// Pont Android : chargé uniquement dans l'application, jamais par le site web.
import {App} from '@capacitor/app';
import {Directory,Encoding,Filesystem} from '@capacitor/filesystem';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Share} from '@capacitor/share';
import Reminders from '../reminder-engine.js';

const STORE='atelier_vocab_reminder',CHANNEL='rappel-quotidien';
let snapshot=null,openRoutine=null,openPending=false,queue=Promise.resolve();

function settings(){
  try{return Reminders.normalize(JSON.parse(localStorage.getItem(STORE)));}catch{return Reminders.normalize(null);}
}
// Une replanification à la fois : deux réponses rapprochées ne doivent pas se croiser.
function reschedule(){
  queue=queue.catch(()=>{}).then(async()=>{
    await LocalNotifications.cancel({notifications:Reminders.IDS.map(id=>({id}))});
    if(!snapshot)return;
    const notifications=Reminders.plan({settings:settings(),...snapshot}).map(n=>({
      id:n.id,title:n.title,body:n.body,channelId:CHANNEL,schedule:{at:n.at,allowWhileIdle:true},
      // Par défaut, le plugin demande des alarmes exactes et ouvre les réglages d'Android à chaque programmation.
      isExactNotification:false
    }));
    if(!notifications.length||(await LocalNotifications.checkPermissions()).display!=='granted')return;
    await LocalNotifications.schedule({notifications});
  });
  return queue;
}
const quietly=promise=>promise.catch(error=>console.warn('Rappels :',error));

window.AtelierNative={
  reminder:settings,
  // Renvoie les réglages réellement appliqués : sans autorisation, le rappel reste désactivé.
  async setReminder(next){
    let value=Reminders.normalize(next),denied=false;
    if(value.enabled){
      let {display}=await LocalNotifications.checkPermissions();
      if(display!=='granted')({display}=await LocalNotifications.requestPermissions());
      if(display!=='granted'){value={...value,enabled:false};denied=true;}
    }
    localStorage.setItem(STORE,JSON.stringify(value));
    await reschedule();
    return {...value,denied};
  },
  sync(data){snapshot=data;return quietly(reschedule());},
  onOpenRoutine(callback){openRoutine=callback;if(openPending){openPending=false;callback();}},
  async exportProfile(name,text){
    const {uri}=await Filesystem.writeFile({path:name,data:text,directory:Directory.Cache,encoding:Encoding.UTF8});
    try{await Share.share({title:'Profil Atelier Vocabulaire',files:[uri]});}
    catch(error){if(!/cancel/i.test(error?.message||''))throw error;}
  }
};

quietly(LocalNotifications.createChannel({id:CHANNEL,name:'Rappel quotidien',description:'Les mots à revoir, à l’heure choisie',importance:4}));
LocalNotifications.addListener('localNotificationActionPerformed',()=>{if(openRoutine)openRoutine();else openPending=true;});
App.addListener('backButton',()=>{if(!window.AtelierBack?.())App.minimizeApp();});
// Au retour dans l'app, un rappel déjà passé ou devenu inexact est recalculé.
App.addListener('resume',()=>quietly(reschedule()));
