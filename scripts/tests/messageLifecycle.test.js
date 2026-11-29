const test = require('node:test');
const assert = require('node:assert/strict');
const { MESSAGE_STATUS, simulateDeliveryOutcome, isMessageStatus, canRetryMessage } = require('../../src/utils/messageLifecycle');
const { chatReducer, initialChatState } = require('../../src/state/chatReducer');

test('simulated delivery has deterministic success/failure cases and valid statuses', () => {
  assert.equal(simulateDeliveryOutcome(() => 0.9), MESSAGE_STATUS.SENT);
  assert.equal(simulateDeliveryOutcome(() => 0.1), MESSAGE_STATUS.FAILED);
  assert.equal(isMessageStatus('sending'), true);
  assert.equal(isMessageStatus('unknown'), false);
  assert.equal(canRetryMessage({ sender: 'me', status: 'failed' }), true);
  assert.equal(canRetryMessage({ sender: 'them', status: 'failed' }), false);
});

test('retry updates a failed message in place without appending a duplicate', () => {
  const message = { id: 'out-1', sender: 'me', text: 'Hello', createdAt: '2026-01-01T00:00:00.000Z', status: 'failed' };
  let state = { ...initialChatState, chats: [{ id: 'maya', name: 'Maya', unread: 0, updatedAt: message.createdAt, messages: [message] }] };
  state = chatReducer(state, { type: 'update-message-status', chatId: 'maya', messageId: message.id, status: 'sending' });
  state = chatReducer(state, { type: 'append-message', chatId: 'maya', message: { ...message, status: 'sending' } });
  assert.equal(state.chats[0].messages.length, 1);
  assert.equal(state.chats[0].messages[0].id, message.id);
  assert.equal(state.chats[0].messages[0].status, 'sending');
});

test('failed message bubble exposes an accessible retry action', () => {
  const source = require('node:fs').readFileSync('src/components/MessageBubble.js', 'utf8');
  assert.match(source, /status === 'failed' && onRetry/);
  assert.match(source, /accessibilityLabel="Retry sending message"/);
});

test('message status updates leave text and identity intact', () => {
  const message = { id: 'out-1', sender: 'me', text: 'Hello', createdAt: '2026-01-01T00:00:00.000Z', status: 'sending' };
  const state = chatReducer({ ...initialChatState, chats: [{ id: 'maya', name: 'Maya', unread: 0, updatedAt: message.createdAt, messages: [message] }] }, { type: 'update-message-status', chatId: 'maya', messageId: message.id, status: 'sent' });
  assert.deepEqual(state.chats[0].messages[0], { ...message, status: 'sent' });
});
