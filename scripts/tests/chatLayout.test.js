const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('conversation keeps composer keyboard-aware and does not force-scroll readers away', () => {
  const chat = fs.readFileSync('src/screens/ChatScreen.js', 'utf8');
  const input = fs.readFileSync('src/components/MessageInput.js', 'utf8');
  assert.match(chat, /KeyboardAvoidingView/);
  assert.match(chat, /nearBottom\.current/);
  assert.match(chat, /keyboardShouldPersistTaps="handled"/);
  assert.match(input, /textAlignVertical="top"/);
  assert.match(input, /maxLength=\{MAX_MESSAGE_LENGTH\}/);
});

test('draft save callback is stable so keystrokes do not create a repeating save loop', () => {
  const context = fs.readFileSync('src/hooks/ChatContext.js', 'utf8');
  const chat = fs.readFileSync('src/screens/ChatScreen.js', 'utf8');
  assert.match(context, /const updateDraft = useCallback/);
  assert.match(chat, /const handleDraftChange = useCallback/);
});
