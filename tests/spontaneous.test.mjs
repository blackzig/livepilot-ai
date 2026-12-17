import test from 'node:test';
import assert from 'node:assert/strict';
import {spontaneousSettings,mentionSettings,parseSuggestions,pickNewMention,advanceDeadline,migrateSettings,normalizeSettings} from '../extension/analysis-config.mjs';
test('spontaneous randomly selects one allowed category',()=>{
 const q=spontaneousSettings({},()=>0),o=spontaneousSettings({},()=>0.99);
 assert.equal(q.questions,true);assert.equal(q.observations,false);assert.equal(o.questions,false);assert.equal(o.observations,true);assert.equal(q.mentions,false);assert.equal(q.chat,false);
 assert.equal(spontaneousSettings({transcript:false}),null);
 assert.equal(spontaneousSettings({questions:false,observations:false}),null);
 assert.equal(spontaneousSettings({questions:false},()=>0).observations,true);
});
test('periodic and mention results limited to a single allowed suggestion',()=>{
 const data=JSON.stringify({suggestions:[{type:'reply',text:'R'},{type:'question',text:'Q1'},{type:'question',text:'Q2'},{type:'observation',text:'O'}]});
 assert.deepEqual(parseSuggestions(data,spontaneousSettings({},()=>0)).suggestions,[{type:'question',text:'Q1'}]);
 assert.deepEqual(parseSuggestions(data,mentionSettings({})).suggestions,[{type:'reply',text:'R'}]);
});
test('new mentions ignore previously seen rows and non-mentions',()=>{
 const rows=[{id:'a',mention:true},{id:'b',mention:false},{id:'c',mention:true}];
 assert.equal(pickNewMention(rows,new Set(['a'])).id,'c');
 assert.equal(pickNewMention(rows,new Set(['a','c'])),null);
});
test('deadline advances without burst catch-up',()=>{
 assert.equal(advanceDeadline(1800000,1800000,1800000),3600000);
 assert.equal(advanceDeadline(1800000,6000000,1800000),7200000);
});
test('old preferences migrate once to 30 minute interval',()=>{
 assert.equal(normalizeSettings().interval,1800);
 assert.equal(migrateSettings({interval:600,personality:'technical'},undefined).interval,1800);
 assert.equal(migrateSettings({interval:60},2).interval,60);
});
