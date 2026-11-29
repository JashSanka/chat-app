const test = require('node:test');
const assert = require('node:assert/strict');
const { MESSAGE_STATUS, simulateDeliveryOutcome, isMessageStatus } = require('../../src/utils/messageLifecycle');
const { chatReducer, initialChatState } = require('../../src/state/chatReducer');

test('simulated delivery has deterministic success/failure cases and valid statuses', () => {
  assert.equal(simulateDeliveryOutcome(() => 0.9), MESSAGE_STATUS.SENT);
  assert.equal(simulateDeliveryOutcome(() => 0.1), MESSAGE_STATUS.FAILED);
  assert.equal(isMessageStatus('sending'), true);
  assert.equal(isMessageStatus('unknown'), false);
});

test('message status updates leave text and identity intact', () => {
  const message = { id: 'out-1', sender: 'me', text: 'Hello', createdAt: '2026-01-01T00:00:00.000Z', status: 'sending' };
  const state = chatReducer({ ...initialChatState, chats: [{ id: 'maya', name: 'Maya', unread: 0, updatedAt: message.createdAt, messages: [message] }] }, { type: 'update-message-status', chatId: 'maya', messageId: message.id, status: 'sent' });
  assert.deepEqual(state.chats[0].messages[0], { ...message, status: 'sent' });
});
