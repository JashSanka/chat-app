const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('large chat, contact, and message lists use FlatList virtualization settings', () => {
  const inbox = fs.readFileSync('src/screens/ChatListScreen.js', 'utf8');
  const contacts = fs.readFileSync('src/screens/ContactsScreen.js', 'utf8');
  const conversation = fs.readFileSync('src/screens/ChatScreen.js', 'utf8');
  for (const source of [inbox, contacts, conversation]) {
    assert.match(source, /<FlatList/);
    assert.match(source, /keyExtractor=/);
    assert.match(source, /initialNumToRender=/);
    assert.match(source, /windowSize=/);
  }
});
