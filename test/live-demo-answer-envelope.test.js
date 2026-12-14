const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('docs/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const start = script.indexOf('  function answerHTML(');
const end = script.indexOf('  function patchHTML(', start);
assert.notEqual(start, -1, 'answer renderer is present');
assert.notEqual(end, -1, 'answer renderer boundary is present');

const context = {
  esc: value => String(value),
  bold: () => 'rendered answer',
  chain: () => '',
  timingHTML: () => '',
};
vm.runInNewContext(`${script.slice(start, end)};this.answerHTML=answerHTML;`, context);

assert.doesNotThrow(() => context.answerHTML(null, 0), 'a missing answer payload must not crash rendering');
assert.doesNotThrow(() => context.answerHTML(undefined, 0), 'an undefined answer payload must not crash rendering');
assert.match(context.answerHTML(null, 0), /I don't know\./, 'a missing answer payload uses the safe fallback');

console.log('PASS live-demo answer envelope regression (null and undefined answer payloads)');
