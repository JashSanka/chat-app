const test = require('node:test');
const assert = require('node:assert/strict');
const { SESSION_STORAGE_KEY, loadSession, saveSession } = require('../../src/storage/sessionStorage');

test('drafts and last-opened conversation persist and restore', async () => {
  const values = new Map();
  const storage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); } };
  const session = { drafts: { maya: 'Remember to bring the book' }, lastOpenedChatId: 'maya' };
  assert.equal(await saveSession(session, storage), true);
  assert.deepEqual(await loadSession(storage), session);
  assert.ok(values.has(SESSION_STORAGE_KEY));
});

test('session restoration tolerates corrupted and partially invalid values', async () => {
  const values = new Map([[SESSION_STORAGE_KEY, '{broken']]);
  const storage = { async getItem(key) { return values.get(key); }, async setItem() {} };
  assert.deepEqual(await loadSession(storage), { drafts: {}, lastOpenedChatId: null });
  values.set(SESSION_STORAGE_KEY, JSON.stringify({ drafts: { good: 'draft', bad: 5 }, lastOpenedChatId: 42 }));
  assert.deepEqual(await loadSession(storage), { drafts: { good: 'draft' }, lastOpenedChatId: null });
});
