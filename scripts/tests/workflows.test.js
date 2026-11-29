const test = require('node:test');
const assert = require('node:assert/strict');
const { chatReducer, initialChatState } = require('../../src/state/chatReducer');
const { loadChats, saveChats } = require('../../src/storage/chatStorage');
const { loadTheme, saveTheme } = require('../../src/storage/themeStorage');
const { canRetryMessage } = require('../../src/utils/messageLifecycle');
const { scheduleLocalMessageNotification, resetScheduledMessagesForTests } = require('../../src/services/notificationService');
const { resolveNotificationConversation } = require('../../src/services/notificationRouting');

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

test('failed send retries in place, succeeds, and restores without duplicate messages', async () => {
  const chat = { id: 'maya', name: 'Maya Chen', unread: 0, updatedAt: '2026-01-01T00:00:00.000Z', messages: [] };
  const outgoing = { id: 'outgoing-retry', sender: 'me', text: 'Try again', createdAt: '2026-01-01T00:01:00.000Z', status: 'sending' };
  let state = { ...initialChatState, chats: [chat] };
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: outgoing });
  state = chatReducer(state, { type: 'update-message-status', chatId: chat.id, messageId: outgoing.id, status: 'failed' });
  assert.equal(canRetryMessage(state.chats[0].messages[0]), true);
  state = chatReducer(state, { type: 'update-message-status', chatId: chat.id, messageId: outgoing.id, status: 'sending' });
  state = chatReducer(state, { type: 'append-message', chatId: chat.id, message: outgoing });
  state = chatReducer(state, { type: 'update-message-status', chatId: chat.id, messageId: outgoing.id, status: 'sent' });
  assert.equal(state.chats[0].messages.length, 1);
  assert.equal(state.chats[0].messages[0].status, 'sent');
  const values = new Map();
  const storage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); } };
  await saveChats(state.chats, storage);
  assert.equal((await loadChats(storage)).chats[0].messages[0].status, 'sent');
});

test('local simulated reply notification routes back to the matching conversation', async () => {
  resetScheduledMessagesForTests();
  let scheduled;
  const chat = { id: 'maya', name: 'Maya Chen' };
  const notifications = { async getPermissionsAsync() { return { granted: true }; }, async scheduleNotificationAsync(request) { scheduled = request; return 'notice'; } };
  await scheduleLocalMessageNotification({ notifications, chat, message: { id: 'reply-1', text: 'See you soon' }, preferences: { notificationsEnabled: true, messagePreviews: true, sounds: true }, activeChatId: null, suppressActive: true });
  const route = resolveNotificationConversation({ notification: { request: { content: scheduled.content } } }, [chat]);
  assert.deepEqual(route, { chatId: 'maya', name: 'Maya Chen' });
});
