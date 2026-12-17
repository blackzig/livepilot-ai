import test from 'node:test';
import assert from 'node:assert/strict';
import {requestYoutube,resolveLive,fetchChat,pollDelay,createChatState,ingest,monitorChat,wait,MAX_MESSAGES} from '../extension/youtube.mjs';
const ok = data => ({ok:true,status:200,json:async()=>data});
const video={id:'abcdefghijk',snippet:{title:'Live'},liveStreamingDetails:{activeLiveChatId:'chat',actualStartTime:'2026-12-17T12:00:00Z'}};
const row=(id,text,channel='a')=>({id,snippet:{type:'textMessageEvent',textMessageDetails:{messageText:text}},authorDetails:{channelId:channel,displayName:'Autor'}});
test('resolve live and protect key from URL',async()=>{
  const result=await resolveLive(video.id,'secret',undefined,async(url,options)=>{
    assert.equal(new URL(url).origin,'https://youtube.googleapis.com');
    assert.equal(new URL(url).pathname,'/youtube/v3/videos');
    assert.equal(new URL(url).searchParams.get('id'),video.id);
    assert.equal(new URL(url).searchParams.has('key'),false);
    assert.equal(options.headers['X-Goog-Api-Key'],'secret');
    assert.equal(options.method,'GET');return ok({items:[video]});
  });assert.deepEqual(result,{chatId:'chat',title:'Live'});
});
test('reject non-live and unknown operation',async()=>{
  await assert.rejects(resolveLive(video.id,'k',undefined,async()=>ok({items:[{...video,liveStreamingDetails:{}}]})),/Não há chat ativo/);
  await assert.rejects(requestYoutube('other',{},'k'),/não permitida/);
});
test('chat uses correct pagination and bounds',async()=>{
  await fetchChat('chat','page','k',undefined,async(url)=>{
    const u=new URL(url);assert.equal(u.pathname,'/youtube/v3/liveChat/messages');assert.equal(u.searchParams.get('pageToken'),'page');assert.equal(u.searchParams.get('maxResults'),'200');return ok({});
  });
  assert.equal(pollDelay(1000),15000);assert.equal(pollDelay(40000),40000);assert.throws(()=>pollDelay(undefined));assert.throws(()=>pollDelay(Infinity));
});
test('deduplicate, classify and limit messages',()=>{
  const state=createChatState();ingest(state,[row('1','@michel tudo bem?'),row('1','duplicada'),row('2','@michel123?')],'@michel');
  assert.equal(state.total,2);assert.equal(state.rows[0].question,true);assert.equal(state.rows[1].mention,false);
  ingest(state,Array.from({length:205},(_,i)=>row('new'+i,'texto')),'@michel');assert.equal(state.rows.length,MAX_MESSAGES);
});
test('remove moderation events',()=>{
  const state=createChatState();ingest(state,[row('1','a'),row('2','b','b'),row('3','c')],'@x');
  ingest(state,[{id:'d',snippet:{type:'messageDeletedEvent',messageDeletedDetails:{deletedMessageId:'2'}}},{id:'b',snippet:{type:'userBannedEvent',userBannedDetails:{bannedUserDetails:{channelId:'a'}}}}],'@x');assert.equal(state.rows.length,0);
});
test('monitor respects pagination and stops offline',async()=>{
  const controller=new AbortController();let calls=0;const delays=[];const counts=[];
  const result=await monitorChat({videoId:video.id,key:'k',alias:'@x',signal:controller.signal,onLive:()=>{},onUpdate:s=>counts.push(s.total),delay:async(ms)=>delays.push(ms),fetcher:async(url)=>{
    calls++;if(calls===1)return ok({items:[video]});if(calls===2)return ok({items:[row('1','@x')],nextPageToken:'p',pollingIntervalMillis:19000});
    assert.equal(new URL(url).searchParams.get('pageToken'),'p');return ok({items:[row('1','@x'),row('2','hi')],offlineAt:'now'});
  }});assert.equal(result,'Transmissão encerrada.');assert.deepEqual(delays,[19000]);assert.deepEqual(counts,[1,2]);assert.equal(calls,3);
});
test('abort cancels wait and errors do not leak raw response',async()=>{
  const c=new AbortController();const pending=wait(100000,c.signal);c.abort();await assert.rejects(pending,{name:'AbortError'});
  await assert.rejects(requestYoutube('videos',{},'secret',undefined,async()=>({ok:false,status:403,json:async()=>({error:{message:'secret',errors:[{reason:'quotaExceeded'}]}})})),{message:'Cota da API esgotada.'});
});
