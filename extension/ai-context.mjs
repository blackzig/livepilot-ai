import {normalizeSettings} from './analysis-config.mjs';
const bounded=s=>String(s??'').slice(0,400);
export function buildContext({transcript=[],chat=[],alias='',videoId='',settings}){
 const s=normalizeSettings(settings);
 const recent=s.chat?chat.slice(-12):[];
 const mentions=s.chat&&s.mentions?chat.filter(r=>r.mention).slice(-6):[];
 const rows=[...mentions,...recent.filter(r=>!mentions.includes(r))].slice(0,18);
 const result={videoId:bounded(videoId),alias:bounded(alias).slice(0,80),transcript:s.transcript?transcript.slice(-16).map(r=>bounded(r.text)):[],chat:rows.map(r=>({text:bounded(r.text),mention:!!r.mention,question:!!r.question}))};
 // Keep the serialized JSON valid, even with escaped characters.
 while(JSON.stringify(result).length>8500){
  const idx=result.chat.findLastIndex(r=>!r.mention);
  if(idx>=0)result.chat.splice(idx,1);
  else if(result.transcript.length)result.transcript.shift();
  else if(result.chat.length)result.chat.pop();
  else break;
 }
 return JSON.stringify(result);
}
export function contextForVideo({videoId,chat,speech,alias,settings,activeOnly=false}){
 if(!videoId)return null;
 const s=normalizeSettings(settings);
 const rows=s.chat&&chat?.videoId===videoId&&(!activeOnly||chat.active)?chat.rows:[];
 const transcript=s.transcript&&speech?.videoId===videoId&&(!activeOnly||speech.active)?speech.segments:[];
 if(!rows?.length&&!transcript?.length)return null;
 return buildContext({videoId,chat:rows||[],transcript:transcript||[],alias,settings:s});
}
