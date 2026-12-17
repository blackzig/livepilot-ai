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
