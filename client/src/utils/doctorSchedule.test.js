import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEEK_DAYS,
  normalizeChamberDays,
  formatChamberSummary,
  holdsChamberOnDay,
  getDoctorInitials,
} from './doctorSchedule.js';

test('normalizeChamberDays orders days in Bangladesh week sequence (Sat-Fri) and deduplicates', () => {
  assert.deepEqual(normalizeChamberDays(['Wed', 'Sat', 'Mon', 'sat']), ['Sat', 'Mon', 'Wed']);
  assert.deepEqual(normalizeChamberDays([]), []);
  assert.deepEqual(normalizeChamberDays(null), []);
});

test('formatChamberSummary returns readable notice labels', () => {
  assert.equal(formatChamberSummary(['Mon', 'Sat', 'Wed']), 'Sat, Mon, Wed');
  assert.equal(formatChamberSummary(WEEK_DAYS), 'Daily (Sat – Fri)');
  assert.equal(formatChamberSummary([]), 'By appointment');
});

test('holdsChamberOnDay filters accurately for All and specific days', () => {
  const doc = { chamberDays: ['Sat', 'Mon', 'Fri'] };
  assert.equal(holdsChamberOnDay(doc, 'All'), true);
  assert.equal(holdsChamberOnDay(doc, 'Fri'), true);
  assert.equal(holdsChamberOnDay(doc, 'fri'), true);
  assert.equal(holdsChamberOnDay(doc, 'Tue'), false);
  assert.equal(holdsChamberOnDay({}, 'Fri'), false);
});

test('getDoctorInitials skips academic/honorific prefixes cleanly', () => {
  assert.equal(getDoctorInitials('Associate Professor Dr. Harun Ur Rashid'), 'HR');
  assert.equal(getDoctorInitials('Dr. Md. Shawkat Sharif'), 'SS');
  assert.equal(getDoctorInitials('Dr. Md. Muzakkir Rahman (Piyas)'), 'MR');
});
