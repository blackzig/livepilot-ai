import test from 'node:test';
import assert from 'node:assert/strict';
import {extractVideoId, detectsMention} from '../extension/core.mjs';
test('accepts supported YouTube URLs', () => {
  for (const url of ['https://www.youtube.com/watch?v=abcdefghijk','https://youtube.com/live/abcdefghijk','https://youtu.be/abcdefghijk']) assert.equal(extractVideoId(url),'abcdefghijk');
});
test('rejects invalid and unrelated URLs', () => {
  for (const url of ['https://youtube.com.evil.test/watch?v=abcdefghijk','http://youtube.com/watch?v=abcdefghijk','https://youtube.com/watch?v=short','not a url',null]) assert.equal(extractVideoId(url),null);
});
test('detects case-insensitive exact mentions', () => {
  assert.equal(detectsMention('Olá @MICHEL, tudo bem?', '@michel'),true);
  assert.equal(detectsMention('Michel, tudo bem?', 'Michel'),true);
  assert.equal(detectsMention('Olá @michél!', '@Michél'),true);
});
test('does not match partial handles or empty aliases', () => {
  assert.equal(detectsMention('@michel123', '@michel'),false);
  assert.equal(detectsMention('x@michel', '@michel'),false);
  assert.equal(detectsMention('Michel', '@michel'),false);
  assert.equal(detectsMention('oi', ''),false);
  assert.equal(detectsMention('@michel.test','@michel'),false);
});
test('handles literal regex punctuation', () => {
  assert.equal(detectsMention('@a.b!', '@a.b'),true);
  assert.equal(detectsMention('@axb!', '@a.b'),false);
});
