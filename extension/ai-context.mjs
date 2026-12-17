export function buildContext({transcript=[],chat=[],alias='',videoId=''}) {
 const bounded=s=>String(s??'').slice(0,500);
 return JSON.stringify({videoId:bounded(videoId),alias:bounded(alias),transcript:transcript.slice(-12).map(s=>bounded(s.text)),chat:chat.slice(-12).map(r=>({text:bounded(r.text),mention:!!r.mention,question:!!r.question}))}).slice(0,10000);
}
