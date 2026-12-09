'use strict';
const assert = require('node:assert/strict');
const rules = require('../www/domain.js');

const valid = [
  ['1-5', 5],
  ['1,3,5', 3],
  ['2-4,7', 4],
  [' 1 - 3 , 5 ', 4],
  ['1-3,3-5', 5] // repeated pages count once
];
for (const [range, expected] of valid) {
  assert.equal(rules.parsePageRange(range, 10), expected, `valid range ${range}`);
}
const invalid = ['0-3', '8-4', 'letters', '1-11', '', '1,,3', '1-2,a'];
for (const range of invalid) {
  assert.equal(rules.parsePageRange(range, 10), null, `invalid range ${range}`);
}
assert.equal(rules.parsePageRange('1-8', 7), null, 'pages beyond the PDF must fail');
assert.equal(rules.parsePageRange('1-5', 0), null, 'a PDF must have at least one page');
assert.deepEqual(rules.expandPageRange('1-3, 5, 4', 10), [1,2,3,5,4]);
assert.deepEqual(rules.expandPageRange('1-3,3-5', 10), [1,2,3,4,5]);
assert.equal(rules.expandPageRange('1-11', 10), null);
assert.equal(rules.parsePageRange('1-2', 1.5), null, 'page maximum must be an integer');
assert.equal(rules.parsePageRange('1-2', 5001), null, 'page maximum must respect the supported PDF limit');
assert.equal(rules.parsePageRange('1'.repeat(201), 5000), null, 'page range input must be bounded');
assert.equal(rules.parsePageRange('1-3,2-4', 10), 4, 'overlapping ranges must not double count pages');
assert.equal(rules.canReserve(8, 8), true);
assert.equal(rules.canReserve(7, 8), false);
assert.equal(rules.canReserve(20, 0), false);
assert.equal(rules.canReserve(20, 1.5), false, 'fractional page counts must fail');
assert.equal(rules.canReserve(Number.NaN, 1), false, 'invalid remaining allowance must fail');
console.log(`PrintFair smoke tests passed: ${valid.length} valid ranges, ${invalid.length + 5} invalid cases, and allowance checks.`);

assert.equal(rules.parsePageRange('1,1', 1), 1);
assert.deepEqual(rules.expandPageRange('1,1', 1), [1]);
assert.equal(rules.parsePageRange('1 2', 20), null);
assert.equal(rules.expandPageRange('1 2', 20), null);
assert.equal(rules.parsePageRange('00001', 10), null);
assert.deepEqual(rules.expandPageRange('5, 2 - 4, 3', 10), [5, 2, 3, 4]);
assert.equal(rules.parsePageRange('5, 2 - 4, 3', 10), 4);
console.log('Page-validation regressions passed: 7 assertions.');

// Preview checkbox selection must round-trip through the shared kiosk parser.
assert.equal(rules.toggleSelectedPage('', 10, 2, true), '2');
assert.equal(rules.toggleSelectedPage('2', 10, 4, true), '2,4');
assert.equal(rules.toggleSelectedPage('2,4', 10, 3, true), '2-4');
assert.equal(rules.toggleSelectedPage('2-4', 10, 3, false), '2,4');
assert.equal(rules.toggleSelectedPage('2,4', 10, 2, false), '4');
assert.equal(rules.toggleSelectedPage('4', 10, 4, false), '');
assert.equal(rules.toggleSelectedPage('3,3', 10, 3, true), '3');
assert.equal(rules.toggleSelectedPage('1 2', 20, 3, true), null);
assert.equal(rules.toggleSelectedPage('', 10, 11, true), null);
assert.equal(rules.toggleSelectedPage('', 5001, 1, true), null);
assert.equal(rules.toggleSelectedPage('', 10, 1.5, true), null);
assert.deepEqual(rules.expandPageRange(rules.toggleSelectedPage('5,2',10,4,true),10), [2,4,5]);
assert.equal(rules.parsePageRange(rules.toggleSelectedPage('2,4',10,7,true),10),3);
assert.equal(rules.toggleSelectedPage('1-10',10,5,false),'1-4,6-10');
console.log('Preview page-selection regressions passed: 14 assertions.');
