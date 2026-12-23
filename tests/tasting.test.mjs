import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, characterCount, styleSamples } from '../src/tasting.ts';

test('skip current, blank and duplicate notes, retain legacy notes and cap at six', () => {
  const history = [
    { id: 'current', description: '本篇' },
    { id: 'empty', description: ' ' },
    { id: 'legacy', notes: ' 舊文 ' },
    { id: 'duplicate', description: '舊文' },
    ...Array.from('一二三四五六七', description => ({ id: description, description })),
  ];
  assert.deepEqual(styleSamples(history, 'current'), ['舊文', '一', '二', '三', '四', '五']);
  assert.deepEqual(styleSamples([]), []);
});

test('require new impressions and separate style from facts', () => {
  assert.equal(buildPrompt({ 入口: ' ' }, ['舊文']), '');
  const prompt = buildPrompt({ 上立香: '梨', 入口: '甜', 尾韻: '短', 自由補充: '冷飲' }, ['舊文']);
  for (const word of ['繁體中文', '350', '三段', '不得捏造', '梨', '甜', '短', '冷飲']) {
    assert.ok(prompt.includes(word));
  }
  assert.ok(prompt.endsWith('["舊文"]') || prompt.endsWith('[\n  "舊文"\n]'));
  assert.ok(!buildPrompt({ 入口: '甜' }, []).includes('過往評語'));
});

test('count punctuation and Unicode code points, ignoring whitespace', () => {
  assert.equal(characterCount('酒。\n  🍶'), 3);
});
