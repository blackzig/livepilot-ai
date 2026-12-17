import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCaptureTab,tabAudioConstraints,liveAudioTrack,startTrackRecognition,releaseAudio} from '../extension/tab-audio.mjs';
const url='https://www.youtube.com/watch?v=abcdefghijk';
test('capture must match active video',()=>{
 assert.equal(validateCaptureTab({id:4,url},url),4);
 assert.throws(()=>validateCaptureTab({id:4,url:'https://www.youtube.com/watch?v=zzzzzzzzzzz'},url));
 assert.throws(()=>validateCaptureTab({},url));
});
test('tab-only audio constraints never select microphone or video',()=>{
 assert.deepEqual(tabAudioConstraints('stream-id'),{audio:{mandatory:{chromeMediaSource:'tab',chromeMediaSourceId:'stream-id'}},video:false});
 assert.throws(()=>tabAudioConstraints(''));
});
test('recognition receives explicit live audio track or fails closed',()=>{
 const track={kind:'audio',readyState:'live'};let calls=0;
 const r={start(...args){assert.deepEqual(args,[track]);calls++;}};
 startTrackRecognition(r,{getAudioTracks:()=>[track]});
 assert.equal(calls,1);
 assert.throws(()=>startTrackRecognition(r,{getAudioTracks:()=>[]}));
 assert.throws(()=>liveAudioTrack({getAudioTracks:()=>[{kind:'audio',readyState:'ended'}]}));
 assert.equal(calls,1);
});
test('release stops tracks and closes playback',()=>{
 let stopped=0,closed=0,disconnected=0;
 releaseAudio({stream:{getTracks:()=>[{stop(){stopped++;}}]},source:{disconnect(){disconnected++;}},context:{async close(){closed++;}}});
 assert.deepEqual([stopped,closed,disconnected],[1,1,1]);
});
