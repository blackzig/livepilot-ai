import {createTranscript,appendSegment,timecode,toSrt,toTxt,readRecognition,speechError,MAX_SESSION_MS,LANGUAGES} from '../transcript.mjs';
import {validateCaptureTab,tabAudioConstraints,liveAudioTrack,startTrackRecognition,releaseAudio} from '../tab-audio.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id);
const status=text=>{$('speechStatus').textContent=text;};
const Recognition=globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const supported=!!Recognition && !!chrome.tabCapture?.getMediaStreamId && !!navigator.mediaDevices?.getUserMedia;
let state=createTranscript(),session=null,mode='idle',timer=null,restartTimer=null;
let nextStart=0;
function render(){
 const fragment=document.createDocumentFragment();
 for(const s of state.segments.slice().reverse()){
  const article=document.createElement('article');article.className='chat-row';
  const time=document.createElement('small');time.textContent=timecode(s.startMs,'.');
  const p=document.createElement('p');p.textContent=s.text;article.append(time,p);fragment.append(article);
 }
 $('transcriptRows').replaceChildren(fragment);
 $('transcriptCount').textContent=state.segments.length+' trechos'+(state.dropped?' · '+state.dropped+' antigos removidos':'');
 for(const id of ['exportTxt','exportSrt']) $(id).disabled=!state.segments.length;
}
function controls(){
 $('speechStart').disabled=!supported || mode==='running';
 $('speechStart').textContent=mode==='paused'?'Retomar':'Transcrever áudio da aba';
 $('speechPause').disabled=mode!=='running';
 $('speechStop').disabled=mode==='idle';
 $('speechLang').disabled=mode!=='idle';
 $('speechConsent').disabled=mode!=='idle';
 $('addTranscript').disabled=mode==='running';
}
function terminate(target,message){
 const old=session;session=null;
 clearTimeout(timer);clearTimeout(restartTimer);timer=null;restartTimer=null;
 mode=target;
 try{old?.recognition?.abort();}catch{}
 releaseAudio(old);
 $('speechInterim').textContent='';
 status(message);controls();
}
function launch(s){
 if(session!==s || mode!=='running')return;
 const recognition=new Recognition();
 s.recognition=recognition;
 const seen=new Set();let begun=Date.now();let hadSpeech=false;
 recognition.lang=s.lang;recognition.continuous=true;recognition.interimResults=true;
 recognition.onstart=()=>{if(session===s){begun=Date.now();status('Transcrevendo áudio da aba (sem microfone)...');}};
 recognition.onresult=event=>{
  if(session!==s || s.recognition!==recognition)return;
  const {finals,interim}=readRecognition(event,seen);
  for(const text of finals){
   hadSpeech=true;
   const end=Math.max(nextStart+1,Date.now()-state.startedAt);
   appendSegment(state,text,Math.max(nextStart,begun-state.startedAt),end);
   nextStart=end;begun=Date.now();
  }
  $('speechInterim').textContent=interim;render();
 };
 recognition.onerror=event=>{if(session===s && s.recognition===recognition)terminate('idle',speechError(event.error));};
 recognition.onend=()=>{
  if(session!==s || s.recognition!==recognition)return;
  s.recognition=null;
  $('speechInterim').textContent='';
  if(!hadSpeech){terminate('idle','Reconhecimento encerrado sem fala. Inicie novamente.');return;}
  if(++s.restarts>60){terminate('idle','Limite de reconexões atingido.');return;}
  status('Reconectando reconhecimento...');
  restartTimer=setTimeout(()=>{try{launch(s);}catch{terminate('idle','Não foi possível retomar o reconhecimento.');}},750);
 };
 startTrackRecognition(recognition,s.stream);
}
$('speechStart').addEventListener('click',async()=>{
 if(!Recognition || mode==='running')return;
 if(!$('speechConsent').checked){status('Confirme a autorização e o processamento de áudio antes de iniciar.');return;}
 const lang=$('speechLang').value;if(!LANGUAGES.includes(lang))return;
 if(mode==='idle' && !state.segments.length){state=createTranscript();nextStart=0;}
 if(Date.now()-state.startedAt>=MAX_SESSION_MS){status('Limpe a transcrição para iniciar outra sessão de até uma hora.');return;}
 const s={lang,restarts:0,recognition:null,stream:null,context:null,source:null,tabId:null,videoId:extractVideoId($('liveUrl').value)};
 session=s;mode='running';controls();status('Solicitando captura de áudio da aba...');
 timer=setTimeout(()=>terminate('idle','Limite de uma hora atingido.'),MAX_SESSION_MS-(Date.now()-state.startedAt));
 try{
  const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
  if(session!==s)return;
  s.tabId=validateCaptureTab(tab,$('liveUrl').value);
  const streamId=await chrome.tabCapture.getMediaStreamId({targetTabId:s.tabId});
  if(session!==s)return;
  const stream=await navigator.mediaDevices.getUserMedia(tabAudioConstraints(streamId));
  if(session!==s){releaseAudio({stream});return;}
  s.stream=stream;
  const track=liveAudioTrack(stream);
  track.addEventListener('ended',()=>{if(session===s)terminate('idle','O compartilhamento de áudio da aba terminou.');},{once:true});
  const current=await chrome.tabs.get(s.tabId);
  if(session!==s)return;
  validateCaptureTab(current,'https://www.youtube.com/watch?v='+s.videoId);
  // Chrome tab capture redirects audio away from speakers; reconnect playback.
  s.context=new AudioContext();
  s.source=s.context.createMediaStreamSource(stream);
  s.source.connect(s.context.destination);
  await s.context.resume();
  if(session!==s)return;
  if(s.context.state!=='running')throw new Error('Não foi possível preservar a reprodução de áudio.');
  launch(s);
 }catch(e){
  if(session===s)terminate('idle','Não foi possível capturar o áudio. Abra a live, clique no ícone do LivePilot AI na barra do Chrome e tente novamente. Confira permissões e versão do navegador. Nenhum microfone será utilizado.');
 }
});
$('speechPause').addEventListener('click',()=>terminate('paused','Pausado. Entrada de áudio interrompida; trecho provisório descartado.'));
$('speechStop').addEventListener('click',()=>terminate('idle','Transcrição interrompida. Trecho provisório descartado.'));
$('addTranscript').addEventListener('click',()=>{
 if(mode==='running')return;
 if(!state.segments.length){state=createTranscript();nextStart=0;}
 const start=Math.max(nextStart,Date.now()-state.startedAt);
 if(appendSegment(state,$('manualTranscript').value,start,start+1)){
  nextStart=start+1;$('manualTranscript').value='';render();status('Trecho manual adicionado.');
 }else status('Informe um trecho de texto.');
});
$('clearTranscript').addEventListener('click',()=>{
 terminate('idle','Transcrição apagada.');state=createTranscript();nextStart=0;$('manualTranscript').value='';$('speechConsent').checked=false;render();
});
function download(text,ext){
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='livepilot-transcricao.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('exportTxt').addEventListener('click',()=>download(toTxt(state),'txt'));
$('exportSrt').addEventListener('click',()=>download(toSrt(state),'srt'));
chrome.tabs.onUpdated.addListener((tabId,change)=>{
 const s=session;
 if(s?.tabId===tabId && change.url && extractVideoId(change.url)!==s.videoId)terminate('idle','A aba mudou de vídeo. Captura encerrada.');
});
chrome.tabs.onRemoved.addListener(tabId=>{if(session?.tabId===tabId)terminate('idle','A aba foi fechada.');});
window.addEventListener('pagehide',()=>terminate('idle','Painel fechado.'));
if(!supported)status('Captura de áudio ou reconhecimento de trilha indisponível. Use Chrome 135+ ou entrada manual.');
controls();render();
