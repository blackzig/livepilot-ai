import {createTranscript,appendSegment,timecode,toSrt,toTxt,readRecognition,speechError,MAX_SESSION_MS,LANGUAGES} from '../transcript.mjs';
const $=id=>document.getElementById(id);
const status=text=>{$('speechStatus').textContent=text;};
const Recognition=globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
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
 $('speechStart').disabled=!Recognition || mode==='running';
 $('speechStart').textContent=mode==='paused'?'Retomar':'Iniciar transcrição';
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
 $('speechInterim').textContent='';
 status(message);controls();
}
function launch(s){
 if(session!==s || mode!=='running')return;
 const recognition=new Recognition();
 s.recognition=recognition;
 const seen=new Set();let begun=Date.now();let hadSpeech=false;
 recognition.lang=s.lang;recognition.continuous=true;recognition.interimResults=true;
 recognition.onstart=()=>{if(session===s){begun=Date.now();status('Transcrevendo entrada de áudio autorizada...');}};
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
 recognition.start();
}
$('speechStart').addEventListener('click',()=>{
 if(!Recognition || mode==='running')return;
 if(!$('speechConsent').checked){status('Confirme a autorização e o processamento de áudio antes de iniciar.');return;}
 const lang=$('speechLang').value;if(!LANGUAGES.includes(lang))return;
 if(mode==='idle' && !state.segments.length){state=createTranscript();nextStart=0;}
 if(Date.now()-state.startedAt>=MAX_SESSION_MS){status('Limpe a transcrição para iniciar outra sessão de até uma hora.');return;}
 const s={lang,restarts:0,recognition:null};
 session=s;mode='running';controls();status('Solicitando acesso ao microfone...');
 timer=setTimeout(()=>terminate('idle','Limite de uma hora atingido.'),MAX_SESSION_MS-(Date.now()-state.startedAt));
 try{launch(s);}catch{terminate('idle','Não foi possível iniciar. Confira a permissão de microfone ou use a entrada manual.');}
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
window.addEventListener('pagehide',()=>terminate('idle','Painel fechado.'));
if(!Recognition)status('Reconhecimento de voz indisponível. Use a entrada manual.');
controls();render();
