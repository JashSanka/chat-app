const test = require('node:test');
const assert = require('node:assert/strict');
const { CONTACTS_URL, validateContacts, fetchContacts } = require('../../src/services/contactApi');

test('contact response validation filters invalid entries and normalizes valid users', () => {
  assert.deepEqual(validateContacts([{ id: 1, name: ' Maya Chen ', email: 'maya@example.com', company: { name: 'Ping' } }, { id: 'bad' }]), [
    { id: '1', name: 'Maya Chen', email: 'maya@example.com', company: 'Ping' },
  ]);
  assert.throws(() => validateContacts({ users: [] }), /invalid response/);
  assert.throws(() => validateContacts([{ id: 1 }]), /valid contacts/);
});

test('contact API uses the public endpoint and surfaces successful data', async () => {
  let requestedUrl;
  const contacts = await fetchContacts({ fetchImpl: async (url) => {
    requestedUrl = url;
    return { ok: true, async json() { return [{ id: 1, name: 'Leanne Graham', email: 'leanne@example.com' }]; } };
  } });
  assert.equal(requestedUrl, CONTACTS_URL);
  assert.equal(contacts[0].name, 'Leanne Graham');
});

test('contact API reports HTTP, timeout, and network errors', async () => {
  await assert.rejects(fetchContacts({ fetchImpl: async () => ({ ok: false, status: 503 }) }), /HTTP 503/);
  await assert.rejects(fetchContacts({ timeoutMs: 5, fetchImpl: () => new Promise(() => {}) }), /timed out/);
  await assert.rejects(fetchContacts({ fetchImpl: async () => { throw new Error('offline'); } }), /Check your connection/);
});
