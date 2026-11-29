const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { MAX_MESSAGE_LENGTH, normalizeMessageText } = require('../../src/utils/normalizeMessageText');
const { normalizePreferences, DEFAULT_PREFERENCES } = require('../../src/storage/preferencesStorage');

test('message normalization rejects empty and non-string input', () => {
  assert.equal(normalizeMessageText(null), '');
  assert.equal(normalizeMessageText(42), '');
  assert.equal(normalizeMessageText('  \n  '), '');
});

test('message normalization trims boundaries and removes null bytes', () => {
  assert.equal(normalizeMessageText('  hi\u0000 there  '), 'hi there');
});

test('message normalization enforces the shared maximum length', () => {
  assert.equal(MAX_MESSAGE_LENGTH, 2000);
  assert.equal(normalizeMessageText('x'.repeat(2001)).length, 2000);
});

test('notification preferences fill missing or malformed values safely', () => {
  assert.deepEqual(normalizePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(normalizePreferences({ messagePreviews: false }), { messagePreviews: false, sounds: true, notificationsEnabled: false });
});

test('message input exposes an accessible label, hint, and shared character limit', () => {
  const source = fs.readFileSync(path.join(__dirname, '../../src/components/MessageInput.js'), 'utf8');
  assert.match(source, /accessibilityLabel="Message"/);
  assert.match(source, /accessibilityHint=/);
  assert.match(source, /maxLength=\{MAX_MESSAGE_LENGTH\}/);
});
