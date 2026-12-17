import test from 'node:test';
import assert from 'node:assert/strict';
import {captureDiagnostic,acquireWithTimeout} from '../extension/tab-audio.mjs';
test('diagnostic reports stage without leaking browser error details',()=>{
 const msg=captureDiagnostic('autorização de captura',new Error('Extension has not been invoked for the current page SECRET'));
 assert.match(msg,/ícone L/);assert.match(msg,/autorização de captura/);assert.doesNotMatch(msg,/SECRET/);
});
test('diagnostic distinguishes competing capture',()=>assert.match(captureDiagnostic('autorização de captura',new Error('Captura concorrente')),/outra captura/));
test('acquisition resolves normally',async()=>assert.equal(await acquireWithTimeout(Promise.resolve('track'),100), 'track'));
test('timeout releases late media',async()=>{
 let resolve,late;const pending=new Promise(r=>{resolve=r;});
 await assert.rejects(acquireWithTimeout(pending,5,v=>{late=v}),{name:'TimeoutError'});
 resolve('late track');await Promise.resolve();assert.equal(late,'late track');
});
