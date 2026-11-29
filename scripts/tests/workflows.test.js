const test = require('node:test');
const assert = require('node:assert/strict');
const { chatReducer, initialChatState } = require('../../src/state/chatReducer');
const { loadChats, saveChats } = require('../../src/storage/chatStorage');
const { loadTheme, saveTheme } = require('../../src/storage/themeStorage');

test('local conversation flow sends, receives, marks read, deletes, and restores messages', async () => {
  const chat = { id: 'maya', name: 'Maya Chen', unread: 0, updatedAt: '2026-01-01T00:00:00.000Z', messages: [] };
  let state = { ...initialChatState, chats: [chat] };
  const sent = { id: 'outgoing-1', sender: 'me', text: 'Are we still on for coffee?', createdAt: '2026-01-01T00:01:00.000Z' };
  const reply = { id: 'incoming-1', sender: 'them', text: 'Absolutely ☕', createdAt: '2026-01-01T00:02:00.000Z' };
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: sent });
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: reply, incrementUnread: true });
  assert.equal(state.chats[0].unread, 1);
  state = chatReducer(state, { type: 'mark-read', chatId: chat.id });
  assert.equal(state.chats[0].unread, 0);
  state = chatReducer(state, { type: 'delete-message', chatId: chat.id, messageId: sent.id });
  assert.deepEqual(state.chats[0].messages.map((message) => message.text), ['Absolutely ☕']);

  const values = new Map();
  const storage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); } };
  assert.equal(await saveChats(state.chats, storage), true);
  assert.equal((await loadChats(storage)).chats[0].messages[0].id, reply.id);
});

test('theme choice survives storage reload and invalid theme values are ignored', async () => {
  const values = new Map();
  const storage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); } };
  assert.equal(await saveTheme('dark', storage), true);
  assert.equal(await loadTheme(storage), 'dark');
  assert.equal(await saveTheme('sepia', storage), false);
  assert.equal(await loadTheme(storage), 'dark');
});
