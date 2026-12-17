import {extractVideoId} from './core.mjs';

export function manualVideo(input) {
  const id=extractVideoId(String(input ?? '').trim());
  return id ? {id,url:'https://www.youtube.com/watch?v='+id} : null;
}

export async function activeVideo(tabs) {
  const [tab]=await tabs.query({active:true,lastFocusedWindow:true});
  if (!tab?.url) return {video:null,reason:'unavailable'};
  const video=manualVideo(tab.url);
  return {video,reason:video?'ok':'not-video'};
}
