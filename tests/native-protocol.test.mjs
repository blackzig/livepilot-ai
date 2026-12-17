import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeFrame,nativeOrigin} from '../connector/native-protocol.mjs';
test('native frame encodes byte length including unicode',()=>{
 const frame=nativeFrame({type:'ready',value:'á'});
 assert.equal(frame.readUInt32LE(0),frame.length-4);
 assert.deepEqual(JSON.parse(frame.subarray(4)),{type:'ready',value:'á'});
});
test('native origin only accepts exact extension origins',()=>{
 const id='a'.repeat(32);
 assert.equal(nativeOrigin('chrome-extension://'+id+'/'),'chrome-extension://'+id);
 assert.equal(nativeOrigin('https://example.org'),null);
 assert.equal(nativeOrigin('chrome-extension://'+id+'/path'),null);
});
test('oversize native frame rejected',()=>assert.throws(()=>nativeFrame({x:'a'.repeat(1024*1024)})));
