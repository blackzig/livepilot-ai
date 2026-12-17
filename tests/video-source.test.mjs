import test from 'node:test';
import assert from 'node:assert/strict';
import {activeVideo,manualVideo} from '../extension/video-source.mjs';
test('manual URL strips tracking parameters and rejects unrelated domains',()=>{
 assert.deepEqual(manualVideo(' https://youtu.be/abcdefghijk?t=20 '),{id:'abcdefghijk',url:'https://www.youtube.com/watch?v=abcdefghijk'});
 assert.equal(manualVideo('https://example.org/watch?v=abcdefghijk'),null);
});
test('queries focused active tab only',async()=>{
 const result=await activeVideo({query:async options=>{
 assert.deepEqual(options,{active:true,lastFocusedWindow:true});
 return [{url:'https://www.youtube.com/live/abcdefghijk'}];
 }});
 assert.equal(result.video.id,'abcdefghijk');assert.equal(result.reason,'ok');
});
test('distinguishes missing permission from unrelated page',async()=>{
 assert.deepEqual(await activeVideo({query:async()=>[{}]}),{video:null,reason:'unavailable'});
 assert.deepEqual(await activeVideo({query:async()=>[{url:'https://example.org'}]}),{video:null,reason:'not-video'});
});
test('propagates tab API errors for visible handling',async()=>{
 await assert.rejects(activeVideo({query:async()=>{throw new Error('denied')}}),/denied/);
});
