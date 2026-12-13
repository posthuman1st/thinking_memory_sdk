const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('docs/index.html', 'utf8');

assert.match(
  html,
  /const trackStart=matchMedia\('\(max-width:620px\)'\)\.matches\?96:122;\s*cursor\.style\.left=\(trackStart\+\(rows\.clientWidth-trackStart\)\*\(t\/N\)\)\+'px';/,
  'timeline cursor must use the rendered track width so the slider moves it'
);
assert.doesNotMatch(
  html,
  /cursor\.style\.left='calc\(.*\* '\+\(t\/N\)\+\'/,
  'timeline cursor must not use unsupported CSS multiplication'
);

console.log('timeline cursor regression: passed');
