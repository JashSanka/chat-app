const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveConversationParams, findConversation } = require('../../src/navigation/routeParams');

test('conversation route parameters reject missing and malformed identifiers', () => {
  assert.equal(resolveConversationParams(null), null);
  assert.equal(resolveConversationParams({ chatId: '' }), null);
  assert.equal(resolveConversationParams({ chatId: 7 }), null);
  assert.equal(resolveConversationParams({ chatId: 'x'.repeat(129) }), null);
});

test('conversation route parameters normalize strings and find only existing chats', () => {
  const params = resolveConversationParams({ chatId: ' maya ', name: ' Maya Chen ' });
  assert.deepEqual(params, { chatId: 'maya', name: 'Maya Chen' });
  assert.equal(findConversation(params, [{ id: 'maya', name: 'Maya Chen' }]).id, 'maya');
  assert.equal(findConversation({ chatId: 'missing' }, []), null);
});
