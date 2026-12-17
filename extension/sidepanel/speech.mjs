import {createTranscript,appendSegment,timecode,toSrt,toTxt,readRecognition,speechError,MAX_SESSION_MS,LANGUAGES} from '../transcript.mjs';
import {validateCaptureTab,tabAudioConstraints,liveAudioTrack,startTrackRecognition,releaseAudio,captureDiagnostic,acquireWithTimeout} from '../tab-audio.mjs';
import {extractVideoId} from '../core.mjs';
const $=id=>document.getElementById(id);
const status=text=>{$('speechStatus').textContent=text;};
const diagnostic=text=>{$('speechDiagnostic').textContent=text;};
const Recognition=globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const supported=!!Recognition && !!chrome.tabCapture?.getMediaStreamId && !!navigator.mediaDevices?.getUserMedia;
let state=createTranscript(),session=null,mode='idle',timer=null,restartTimer=null;
let nextStart=0;
let contextVideoId='';
export function transcriptSnapshot(){return {videoId:contextVideoId,active:mode==='running',segments:state.segments.slice()};}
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
 recognition.onerror=event=>{if(session===s && s.recognition===recognition){diagnostic('Etapa: serviço de reconhecimento.');terminate('idle',speechError(event.error));}};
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
 if(!supported || mode==='running')return;
 if(!$('speechConsent').checked){status('Confirme a autorização e o processamento de áudio antes de iniciar.');return;}
 const lang=$('speechLang').value;if(!LANGUAGES.includes(lang))return;
 if(mode==='idle' && !state.segments.length){state=createTranscript();nextStart=0;}
 if(Date.now()-state.startedAt>=MAX_SESSION_MS){status('Limpe a transcrição para iniciar outra sessão de até uma hora.');return;}
 const s={lang,restarts:0,recognition:null,stream:null,context:null,source:null,tabId:null,videoId:extractVideoId($('liveUrl').value)};
 if(contextVideoId!==s.videoId){state=createTranscript();nextStart=0;render();}
 contextVideoId=s.videoId;
 session=s;mode='running';controls();diagnostic('');status('Solicitando captura de áudio da aba...');
 timer=setTimeout(()=>terminate('idle','Limite de uma hora atingido.'),MAX_SESSION_MS-(Date.now()-state.startedAt));
 let stage='reprodução';
 try{
  // Initiate AudioContext in the button gesture, before awaiting tab APIs.
  s.context=new AudioContext();
  const playbackReady=s.context.resume().then(()=>true,()=>false);
  stage='identificação da aba';
  const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
  if(session!==s)return;
  s.tabId=validateCaptureTab(tab,$('liveUrl').value);
  stage='autorização de captura';
  if(chrome.tabCapture.getCapturedTabs){
   const captures=await chrome.tabCapture.getCapturedTabs();
   if(session!==s)return;
   if(captures.some(c=>c.tabId===s.tabId && ['active','pending'].includes(c.status)))throw new Error('Captura concorrente');
  }
  const streamId=await acquireWithTimeout(chrome.tabCapture.getMediaStreamId({targetTabId:s.tabId}));
  if(session!==s)return;
  stage='abertura da trilha de áudio';
  const stream=await acquireWithTimeout(navigator.mediaDevices.getUserMedia(tabAudioConstraints(streamId)),12000,late=>releaseAudio({stream:late}));
  if(session!==s){releaseAudio({stream});return;}
  s.stream=stream;
  stage='validação da trilha';
  const track=liveAudioTrack(stream);
  track.addEventListener('ended',()=>{if(session===s)terminate('idle','O compartilhamento de áudio da aba terminou.');},{once:true});
  stage='validação da aba';
  const current=await chrome.tabs.get(s.tabId);
  if(session!==s)return;
  validateCaptureTab(current,'https://www.youtube.com/watch?v='+s.videoId);
  // Chrome tab capture redirects audio away from speakers; reconnect playback.
  stage='reprodução';
  s.source=s.context.createMediaStreamSource(stream);
  s.source.connect(s.context.destination);
  await acquireWithTimeout(playbackReady,5000);
  if(session!==s)return;
  if(s.context.state!=='running')throw new Error('Não foi possível preservar a reprodução de áudio.');
  stage='reconhecimento';
  launch(s);
 }catch(e){
  if(session===s){diagnostic(captureDiagnostic(stage,e));terminate('idle','Não foi possível iniciar a transcrição. Nenhum microfone será utilizado.');}
 }
});
$('speechPause').addEventListener('click',()=>terminate('paused','Pausado. Entrada de áudio interrompida; trecho provisório descartado.'));
$('speechStop').addEventListener('click',()=>terminate('idle','Transcrição interrompida. Trecho provisório descartado.'));
$('addTranscript').addEventListener('click',()=>{
 if(mode==='running')return;
 const manualId=extractVideoId($('liveUrl').value);
 if(!manualId){status('Informe uma URL válida para associar o trecho.');return;}
 if(!state.segments.length||contextVideoId!==manualId){state=createTranscript();nextStart=0;contextVideoId=manualId;}
 const start=Math.max(nextStart,Date.now()-state.startedAt);
 if(appendSegment(state,$('manualTranscript').value,start,start+1)){
  nextStart=start+1;$('manualTranscript').value='';render();status('Trecho manual adicionado.');
 }else status('Informe um trecho de texto.');
});
$('clearTranscript').addEventListener('click',()=>{
 terminate('idle','Transcrição apagada.');state=createTranscript();nextStart=0;contextVideoId='';$('manualTranscript').value='';$('speechConsent').checked=false;render();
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
if(!supported){status('Captura de áudio ou reconhecimento indisponível. Use Chrome 135+ ou entrada manual.');diagnostic('APIs: reconhecimento '+(Recognition?'OK':'ausente')+' · tabCapture '+(chrome.tabCapture?.getMediaStreamId?'OK':'ausente')+' · MediaDevices '+(navigator.mediaDevices?.getUserMedia?'OK':'ausente'));}
controls();render();
