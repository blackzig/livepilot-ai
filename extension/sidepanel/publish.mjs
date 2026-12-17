import {WRITE_SCOPE,cleanMessage,messageKey,getChannel,getTarget,postApproved,reserveSend} from '../youtube-publish.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id);
const status=t=>{$('ytPublishStatus').textContent=t;};
let token=null,channel=null,busy=false;
function controls(){
 $('ytConnect').disabled=busy||!!channel;
 $('ytDisconnect').disabled=busy||!channel;
 document.querySelectorAll('[data-publish]').forEach(b=>{b.disabled=busy||!channel||b.dataset.done==='yes';});
}
export function refreshPublishControls(){controls();}
function configured(){return chrome.runtime.getManifest().oauth2?.scopes?.includes(WRITE_SCOPE);}
$('ytConnect').addEventListener('click',async()=>{
 if(busy||channel)return;
 if(!configured()){status('Configure o Client ID OAuth do Google Cloud conforme a documentação.');return;}
 busy=true;controls();
 try{
  const r=await chrome.identity.getAuthToken({interactive:true,enableGranularPermissions:true});
  const t=r.token;
  if(!t||!r.grantedScopes?.includes(WRITE_SCOPE)){if(t)await chrome.identity.removeCachedAuthToken({token:t});throw Error('Permissão de publicação não concedida.');}
  try{channel=await getChannel(t);token=t;}catch(e){await chrome.identity.removeCachedAuthToken({token:t});throw e;}
  status('Canal conectado: '+channel.title+' ('+channel.id+'). Confira se é o canal desejado.');
 }catch(e){status(e instanceof Error?e.message:'Autorização não concluída.');}
 finally{busy=false;controls();}
});
$('ytDisconnect').addEventListener('click',async()=>{
 if(busy)return;busy=true;controls();
 const old=token;token=null;channel=null;
 try{if(old)await chrome.identity.removeCachedAuthToken({token:old});status('Desconectado neste painel. Para revogar o acesso do aplicativo, use as configurações da conta Google.');}
 catch{status('Desconectado no painel. Não foi possível limpar o cache; revise o acesso na conta Google.');}
 finally{busy=false;controls();}
});
export async function publishSuggestion(item,text,button){
 if(busy||!channel||!token||button.dataset.done==='yes')return;
 busy=true;controls();
 let attempted=false;
 try{
  const approvedText=cleanMessage(text),id=extractVideoId($('liveUrl').value),account=channel,access=token;
  if(id!==item.videoId)throw Error('A sugestão pertence a outro vídeo.');
  if(!navigator.locks||!chrome.storage.session)throw Error('Controle de envio indisponível. Não será publicado.');
  const target=await getTarget(id,access);
  const actual=await getChannel(access);
  if(actual.id!==account.id)throw Error('O canal autenticado mudou. Reconecte.');
  if(extractVideoId($('liveUrl').value)!==id)throw Error('A live selecionada mudou.');
  const approved=window.confirm('Publicar UMA mensagem no YouTube?\n\nCanal: '+account.title+'\nLive: '+target.title+'\nVídeo: '+id+'\n\n'+approvedText+'\n\nConfirme somente se você deseja publicar esse texto.');
  if(!approved){status('Publicação cancelada.');return;}
  await navigator.locks.request('livepilot-youtube-publish',{ifAvailable:true},async lock=>{
   if(!lock)throw Error('Já existe outro envio em andamento.');
   if(extractVideoId($('liveUrl').value)!==id||channel!==account||token!==access)throw Error('Destino ou conta mudou. Envio cancelado.');
   const latest=await getTarget(id,access);
   if(latest.chatId!==target.chatId||latest.title!==target.title||extractVideoId($('liveUrl').value)!==id)throw Error('A live mudou. Confirme novamente.');
   const {ytSendLedger}=await chrome.storage.session.get('ytSendLedger');
   const next=reserveSend(ytSendLedger,messageKey(id,approvedText,account.id));
   // Reserve before POST; even an ambiguous outcome remains blocked.
   await chrome.storage.session.set({ytSendLedger:next});
   attempted=true;button.dataset.done='yes';
   const messageId=await postApproved(target,approvedText,access);
   status('Mensagem publicada. ID: '+messageId);
   button.textContent='Publicado';
  });
 }catch(e){status(e instanceof Error?e.message:'Operação não concluída.');if(attempted)button.textContent='Confira no chat';}
 finally{busy=false;controls();}
}
controls();
if(!configured())status('Publicação requer configuração OAuth inicial (veja docs/YOUTUBE-PUBLISH-SETUP.md).');
