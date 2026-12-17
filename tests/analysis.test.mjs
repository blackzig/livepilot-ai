import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSettings,analysisInstructions,parseSuggestions,mergeSuggestions} from '../extension/analysis-config.mjs';
import {buildContext,contextForVideo} from '../extension/ai-context.mjs';
test('defaults and settings allowlist',()=>{
 assert.equal(normalizeSettings().interval,1800);assert.equal(normalizeSettings().personality,'academic');
 const s=normalizeSettings({interval:1,personality:'ignore rules',questions:false});assert.equal(s.interval,1800);assert.equal(s.personality,'academic');assert.equal(s.questions,false);assert.match(analysisInstructions(s),/Não gere perguntas/);
});
test('structured suggestions enforce limits, categories and text length',()=>{
 const r=parseSuggestions(JSON.stringify({theme:'Tema',suggestions:[{type:'question',text:'Q?'},{type:'observation',text:'O'},{type:'reply',text:'R'},{type:'reply',text:'x'.repeat(201)},{type:'execute',text:'bad'}]}),{questions:false});
 assert.deepEqual(r.suggestions,[{type:'observation',text:'O'},{type:'reply',text:'R'}]);assert.equal(r.theme,'Tema');
 assert.equal(parseSuggestions('texto livre',{}).fallback,'texto livre');
});
test('deduplicates suggestions per video',()=>{
 const first=mergeSuggestions([],[{type:'question',text:'Qual a fonte?'}],'a',1);
 const second=mergeSuggestions(first.history,[{type:'question',text:'QUAL A FONTE!'}],'a',2);
 assert.equal(second.accepted.length,0);assert.equal(mergeSuggestions(second.history,[{type:'question',text:'Qual a fonte?'}],'b',3).accepted.length,1);
});
test('context stays valid and prioritizes mentions',()=>{
 const chat=Array.from({length:40},(_,i)=>({text:'"'.repeat(400),mention:i===0}));
 const ctx=buildContext({chat,transcript:Array.from({length:40},()=>({text:'"'.repeat(400)}))});
 assert.ok(ctx.length<=8500);assert.equal(JSON.parse(ctx).chat[0].mention,true);
});
test('context is scoped to current video and active sources',()=>{
 const chat={videoId:'a',active:false,rows:[{text:'old'}]},speech={videoId:'b',active:true,segments:[{text:'new'}]};
 assert.equal(contextForVideo({videoId:'a',chat,speech,activeOnly:true}),null);
 assert.deepEqual(JSON.parse(contextForVideo({videoId:'b',chat,speech,activeOnly:true})).transcript,['new']);
 assert.equal(contextForVideo({videoId:'b',chat,speech,settings:{transcript:false},activeOnly:true}),null);
});
