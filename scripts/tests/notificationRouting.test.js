const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveNotificationConversation } = require('../../src/services/notificationRouting');

test('notification taps resolve only a known chat identifier', () => {
  const chats = [{ id: 'maya', name: 'Maya Chen' }];
  const response = { notification: { request: { content: { data: { chatId: 'maya' } } } } };
  assert.deepEqual(resolveNotificationConversation(response, chats), { chatId: 'maya', name: 'Maya Chen' });
  assert.equal(resolveNotificationConversation({ notification: { request: { content: { data: { chatId: 'missing' } } } } }, chats), null);
  assert.equal(resolveNotificationConversation(null, chats), null);
});

test('navigation listens for warm-start and cold-start notification responses', () => {
  const source = require('node:fs').readFileSync('src/navigation/AppNavigator.js', 'utf8');
  assert.match(source, /addNotificationResponseReceivedListener/);
  assert.match(source, /getLastNotificationResponseAsync/);
  assert.match(source, /ROUTES\.CONVERSATION, route/);
  assert.match(source, /initialResponseReady/);
});
