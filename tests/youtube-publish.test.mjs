import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanMessage,messageKey,getChannel,getTarget,postApproved,reserveSend} from '../extension/youtube-publish.mjs';
const ok=data=>({ok:true,json:async()=>data});
test('validate text and normalized duplicate keys',()=>{
 assert.equal(cleanMessage(' oi '),'oi');assert.throws(()=>cleanMessage('a\nb'));assert.throws(()=>cleanMessage('x'.repeat(201)));
 assert.equal(messageKey('v','Oi','c'),messageKey('v',' oi ','c'));
});
test('channel must be unambiguous',async()=>{
 assert.deepEqual(await getChannel('t',async()=>ok({items:[{id:'c',snippet:{title:'Canal'}}]})),{id:'c',title:'Canal'});
 await assert.rejects(getChannel('t',async()=>ok({items:[{id:'a'},{id:'b'}]})),/único canal/);
});
test('resolve only active live',async()=>{
 const id='abcdefghijk';const video={id,snippet:{title:'Live'},liveStreamingDetails:{actualStartTime:'now',activeLiveChatId:'chat'}};
 assert.equal((await getTarget(id,'t',async()=>ok({items:[video]}))).chatId,'chat');
 await assert.rejects(getTarget(id,'t',async()=>ok({items:[{...video,liveStreamingDetails:{...video.liveStreamingDetails,actualEndTime:'now'}}]})),/Não há chat/);
});
test('post only approved text to official API',async()=>{
 const id=await postApproved({chatId:'chat'},'Oi','t',async(url,opts)=>{
 assert.equal(new URL(url).origin,'https://youtube.googleapis.com');assert.equal(opts.method,'POST');assert.equal(opts.headers.Authorization,'Bearer t');
 assert.deepEqual(JSON.parse(opts.body),{snippet:{liveChatId:'chat',type:'textMessageEvent',textMessageDetails:{messageText:'Oi'}}});
 return ok({id:'message'});
 });assert.equal(id,'message');
});
test('uncertain result never retries',async()=>{
 let calls=0;await assert.rejects(postApproved({chatId:'c'},'Oi','t',async()=>{calls++;throw Error('network');}),/incerto/);assert.equal(calls,1);
});
test('reservation blocks duplicates and rapid sends',()=>{
 const a=reserveSend(null,'a',40000);assert.throws(()=>reserveSend(a,'a',80000),/já foi tentada/);
 assert.throws(()=>reserveSend(a,'b',41000),/30 segundos/);assert.equal(reserveSend(a,'b',80000).entries.length,2);
});
