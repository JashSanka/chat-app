const test = require('node:test');
const assert = require('node:assert/strict');
const { chatReducer, initialChatState } = require('../../src/state/chatReducer');
const { CHAT_STORAGE_KEY, loadChats, saveChats } = require('../../src/storage/chatStorage');

function makeChat() {
  return { id: 'maya', name: 'Maya Chen', unread: 0, updatedAt: '2026-01-01T00:00:00.000Z', messages: [] };
}

test('chat reducer orders messages chronologically and increments unread once', () => {
  const chat = makeChat();
  const incoming = { id: 'incoming', sender: 'them', text: 'Later', createdAt: '2026-01-01T00:02:00.000Z' };
  let state = { ...initialChatState, chats: [chat] };
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: incoming, incrementUnread: true });
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: incoming, incrementUnread: true });
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: { id: 'earlier', sender: 'me', text: 'Earlier', createdAt: '2026-01-01T00:01:00.000Z' } });
  assert.deepEqual(state.chats[0].messages.map((item) => item.id), ['earlier', 'incoming']);
  assert.equal(state.chats[0].unread, 1);
});

test('chat reducer marks read, deletes messages, and clears a conversation', () => {
  let state = { ...initialChatState, chats: [{ ...makeChat(), unread: 2, messages: [{ id: 'm1', sender: 'me', text: 'Hi', createdAt: '2026-01-01T00:00:00.000Z' }] }] };
  state = chatReducer(state, { type: 'mark-read', chatId: 'maya' });
  assert.equal(state.chats[0].unread, 0);
  state = chatReducer(state, { type: 'delete-message', chatId: 'maya', messageId: 'm1' });
  assert.equal(state.chats[0].messages.length, 0);
  state = chatReducer(state, { type: 'clear-conversation', chatId: 'maya', clearedAt: '2026-01-02T00:00:00.000Z' });
  assert.equal(state.chats[0].updatedAt, '2026-01-02T00:00:00.000Z');
});

test('chat storage round trips persisted chats and reports missing storage', async () => {
  const values = new Map();
  const storage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); } };
  assert.equal((await loadChats(storage)).status, 'missing');
  const chats = [makeChat()];
  assert.equal(await saveChats(chats, storage), true);
  assert.deepEqual((await loadChats(storage)).chats, chats);
  assert.ok(values.has(CHAT_STORAGE_KEY));
  assert.equal(await saveChats(null, storage), false, 'invalid data cannot overwrite the last valid snapshot');
  assert.deepEqual((await loadChats(storage)).chats, chats);
});

test('chat storage recovers valid conversations from a partially damaged list', async () => {
  const values = new Map([[CHAT_STORAGE_KEY, JSON.stringify([
    { ...makeChat(), unread: -4 },
    { id: '', name: 'Invalid', messages: [] },
  ])]]);
  const result = await loadChats({ async getItem(key) { return values.get(key); } });
  assert.equal(result.status, 'recovered');
  assert.equal(result.chats.length, 1);
  assert.equal(result.chats[0].unread, 0);
});

test('chat restoration sorts valid messages and retains the latest updated timestamp', async () => {
  const values = new Map([[CHAT_STORAGE_KEY, JSON.stringify([{ ...makeChat(), updatedAt: '2026-01-01T00:00:00.000Z', messages: [
    { id: 'newer', sender: 'them', text: 'new', createdAt: '2026-01-01T00:02:00.000Z' },
    { id: 'older', sender: 'me', text: 'old', createdAt: '2026-01-01T00:01:00.000Z' },
  ] }])]]);
  const result = await loadChats({ async getItem(key) { return values.get(key); } });
  assert.deepEqual(result.chats[0].messages.map((message) => message.id), ['older', 'newer']);
  assert.equal(result.chats[0].updatedAt, '2026-01-01T00:02:00.000Z');
});
