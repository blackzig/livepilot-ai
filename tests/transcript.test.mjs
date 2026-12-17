import test from 'node:test';
import assert from 'node:assert/strict';
import {createTranscript,appendSegment,timecode,toSrt,toTxt,readRecognition,speechError,MAX_SEGMENTS} from '../extension/transcript.mjs';
test('normalizes and validates segments',()=>{
 const s=createTranscript(0);assert.equal(appendSegment(s,'   ',0,1),false);assert.equal(appendSegment(s,' a \n b ',0,0),true);assert.deepEqual(s.segments,[{text:'a b',startMs:0,endMs:1}]);assert.equal(appendSegment(s,'x',NaN,2),false);
});
test('bounds memory',()=>{
 const s=createTranscript();for(let i=0;i<MAX_SEGMENTS+3;i++)appendSegment(s,'a',i,i+1);assert.equal(s.segments.length,MAX_SEGMENTS);assert.equal(s.dropped,3);
});
test('exports approximate SRT and TXT timestamps',()=>{
 const s=createTranscript();appendSegment(s,'Olá',1234,2345);
 assert.equal(timecode(3661001),'01:01:01,001');assert.equal(toSrt(s),'1\n00:00:01,234 --> 00:00:02,345\nOlá\n');assert.equal(toTxt(s),'[00:00:01.234] Olá');
});
test('deduplicates finals but updates interim',()=>{
 const seen=new Set();const final=Object.assign([{transcript:'final'}],{isFinal:true});const interim=Object.assign([{transcript:'provisório'}],{isFinal:false});
 assert.deepEqual(readRecognition({results:[final,interim]},seen),{finals:['final'],interim:'provisório'});
 assert.deepEqual(readRecognition({results:[final,interim]},seen),{finals:[],interim:'provisório'});
});
test('recognition errors are sanitized',()=>{assert.match(speechError('not-allowed'),/Permissão/);assert.equal(speechError('private data'),'Reconhecimento interrompido. Reinicie manualmente.');});
