import {extractVideoId} from './core.mjs';
export function validateCaptureTab(tab,expectedUrl) {
 const id=extractVideoId(tab?.url);
 if(!id || id!==extractVideoId(expectedUrl) || !Number.isInteger(tab?.id)) throw new Error('Abra a live correspondente na aba ativa e clique no ícone da extensão.');
 return tab.id;
}
export function tabAudioConstraints(streamId) {
 if(typeof streamId!=='string'||!streamId)throw new Error('Captura da aba indisponível.');
 return {audio:{mandatory:{chromeMediaSource:'tab',chromeMediaSourceId:streamId}},video:false};
}
export function liveAudioTrack(stream) {
 const track=stream?.getAudioTracks()?.[0];
 if(!track||track.kind!=='audio'||track.readyState!=='live')throw new Error('A aba não forneceu uma trilha de áudio ativa.');
 return track;
}
export function startTrackRecognition(recognition,stream) {
 // Never call start() without an explicitly validated tab audio track.
 recognition.start(liveAudioTrack(stream));
}
export function releaseAudio(session) {
 for(const track of session?.stream?.getTracks()??[])track.stop();
 try{session?.source?.disconnect();}catch{}
 try{session?.context?.close().catch(()=>{});}catch{}
}

export function captureDiagnostic(stage,error) {
 const text=String(error?.message??'').toLowerCase();
 const name=String(error?.name??'Error');
 const allowed=['Error','NotAllowedError','NotReadableError','NotSupportedError','NotFoundError','InvalidStateError','AbortError','TimeoutError','SecurityError','TypeError','OverconstrainedError'];
 const code=allowed.includes(name)?name:'Error';
 let hint='Confira a aba e as permissões; não contorne bloqueios do navegador.';
 if(/invoked|active.?tab|not been granted/.test(text))hint='Clique no ícone L do LivePilot AI enquanto a live estiver ativa e tente novamente.';
 else if(/already|captur.*progress|active stream|concorrente/.test(text))hint='Encerre outra captura de áudio da mesma aba antes de tentar novamente.';
 else if(code==='NotAllowedError'||code==='SecurityError')hint='A autorização foi negada. Confira permissões ou políticas administrativas.';
 else if(code==='TimeoutError')hint='O navegador não respondeu. Encerre a tentativa e inicie uma nova sessão.';
 else if(stage==='reprodução')hint='O Chrome não conseguiu ativar a saída sonora.';
 else if(stage==='reconhecimento')hint='O serviço de reconhecimento não aceitou a trilha de áudio.';
 return 'Etapa: '+stage+' | '+code+'. '+hint;
}

export async function acquireWithTimeout(promise,ms=12000,onLate=()=>{}) {
 let timedOut=false,timer;
 const guarded=Promise.resolve(promise).then(value=>{
  if(timedOut){onLate(value);return undefined;}
  return value;
 });
 try{
  return await Promise.race([guarded,new Promise((_,reject)=>{
   timer=setTimeout(()=>{timedOut=true;const e=new Error('Tempo limite');e.name='TimeoutError';reject(e);},ms);
  })]);
 }finally{clearTimeout(timer);}
}
