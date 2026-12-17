import test from 'node:test';
import assert from 'node:assert/strict';
import {authorization,callbackParams,hasPlan,responsePayload,readSse} from '../connector/protocol.mjs';
import {buildContext} from '../extension/ai-context.mjs';
test('oauth uses loopback, dynamic registration and PKCE',()=>{
 const a=authorization('urn:uuid:example',null,'http://127.0.0.1:14557/auth/callback');const u=new URL(a.url);
 assert.equal(u.origin,'https://auth.openai.com');assert.equal(u.searchParams.get('client_id'),'dynamic_agent_client');assert.equal(u.searchParams.get('code_challenge_method'),'S256');assert.equal(u.searchParams.get('state'),a.state);
 assert.throws(()=>callbackParams(new URLSearchParams({state:'wrong',code:'x',client_id:'oaiapp_test'}),a));
 assert.deepEqual(callbackParams(new URLSearchParams({state:a.state,code:'x',client_id:'oaiapp_test'}),a),{code:'x',client:'oaiapp_test'});
});
test('returning client cannot be replaced',()=>{const a=authorization('host','oaiapp_one','http://127.0.0.1:14557/auth/callback');assert.throws(()=>callbackParams(new URLSearchParams({state:a.state,code:'x',client_id:'oaiapp_two'}),a));});
test('plan scope and public responses request',()=>{assert.equal(hasPlan('openid'),false);assert.equal(hasPlan('resource.invoke chatgpt.tokens.use.direct'),true);const p=responsePayload('model','test');assert.equal(p.store,false);assert.equal(p.stream,true);assert.equal(p.input[0].role,'user');});
test('stream must complete',async()=>{async function* stream(s){yield Buffer.from(s);}assert.equal(await readSse(stream('data: {"type":"response.output_text.delta","delta":"ok"}\n\ndata: {"type":"response.completed"}\n\n')),'ok');await assert.rejects(readSse(stream('data: {"type":"response.output_text.delta","delta":"ok"}\n\n')));});
test('context bounded and authors excluded',()=>{const c=JSON.parse(buildContext({videoId:'id',transcript:[{text:'fala'}],chat:[{text:'oi',author:'private',mention:true}]}));assert.deepEqual(c.transcript,['fala']);assert.equal(c.chat[0].mention,true);assert.equal(c.chat[0].author,undefined);});
