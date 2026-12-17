'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const directory = __dirname;
const root = path.resolve(directory, '..');
const baseline = JSON.parse(fs.readFileSync(path.join(directory, 'baseline-v2.5.json'), 'utf8'));
const expectedFiles = Array.from(
  { length: baseline.last_year - baseline.first_year + 1 },
  (_, i) => 'dados/' + (baseline.first_year + i) + '.js'
);

assert.deepEqual(Object.keys(baseline.annual_files), expectedFiles);
for (const file of expectedFiles) {
  const digest = createHash('sha256')
    .update(fs.readFileSync(path.join(directory, file)))
    .digest('hex');
  assert.equal(digest, baseline.annual_files[file], 'National baseline changed: ' + file);
}
console.log('National baseline ' + baseline.version + ': ' + expectedFiles.length + ' annual files preserved (SHA-256).');

for (const suite of ['test_multiyear.cjs', 'test_locales.cjs']) {
  const result = spawnSync(process.execPath, [path.join(directory, suite)], {
    cwd: root,
    stdio: 'inherit'
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, suite + ' failed' + (result.signal ? ' (' + result.signal + ')' : ''));
}
console.log('All national baseline regression checks passed.');
