export const MAX_SEGMENTS=500;
export const MAX_SESSION_MS=60*60*1000;
export const LANGUAGES=['pt-BR','en-US','es-ES','it-IT','fr-FR','de-DE','ja-JP','ko-KR','zh-CN'];
export function createTranscript(now=Date.now()) { return {startedAt:now,segments:[],dropped:0}; }
export function appendSegment(state,text,startMs,endMs) {
  const cleaned=String(text??'').replace(/\s+/g,' ').trim().slice(0,4000);
  if (!cleaned || !Number.isFinite(startMs) || !Number.isFinite(endMs)) return false;
  const start=Math.max(0,Math.floor(startMs));
  const end=Math.max(start+1,Math.floor(endMs));
  state.segments.push({text:cleaned,startMs:start,endMs:end});
  if(state.segments.length>MAX_SEGMENTS){state.segments.shift();state.dropped++;}
  return true;
}
export function timecode(ms,separator=',') {
  const n=Math.max(0,Math.floor(ms));
  const pad=(x,len=2)=>String(x).padStart(len,'0');
  return pad(Math.floor(n/3600000))+':'+pad(Math.floor(n/60000)%60)+':'+pad(Math.floor(n/1000)%60)+separator+pad(n%1000,3);
}
export function toSrt(state) {
  return state.segments.map((s,i)=> (i+1)+'\n'+timecode(s.startMs)+' --> '+timecode(s.endMs)+'\n'+s.text+'\n').join('\n');
}
export function toTxt(state) {
  return state.segments.map(s=>'['+timecode(s.startMs,'.')+'] '+s.text).join('\n');
}
// Each recognition instance has its own result indices; never process final results twice.
export function readRecognition(event,seen) {
  const finals=[];let interim='';
  for(let i=0;i<event.results.length;i++){
    const result=event.results[i];
    const text=String(result[0]?.transcript??'').trim();
    if(result.isFinal){if(!seen.has(i)){seen.add(i);if(text)finals.push(text);}}
    else if(text)interim+=(interim?' ':'')+text;
  }
  return {finals,interim:interim.slice(0,4000)};
}
export function speechError(code) {
  const messages={'not-allowed':'Permissão de microfone negada. Confira as configurações do Chrome.','service-not-allowed':'Reconhecimento de voz indisponível neste navegador.','audio-capture':'Entrada de áudio indisponível.','network':'Falha no serviço de reconhecimento de voz.','no-speech':'Nenhuma fala reconhecida. Tente novamente.','language-not-supported':'Idioma não suportado.'};
  return Object.hasOwn(messages,code)?messages[code]:'Reconhecimento interrompido. Reinicie manualmente.';
}
