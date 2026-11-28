const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chatReducer, initialChatState } = require('../src/state/chatReducer');
const { CHAT_STORAGE_KEY, loadChats, saveChats } = require('../src/storage/chatStorage');
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const required = [
  'src/navigation/AppNavigator.js', 'src/screens/ChatListScreen.js', 'src/screens/ChatScreen.js',
  'src/components/Avatar.js', 'src/components/ChatListItem.js', 'src/components/MessageBubble.js',
  'src/components/MessageInput.js', 'src/components/SearchBar.js', 'src/components/EmptyState.js',
  'src/data/mockChats.js', 'src/hooks/ChatContext.js'
];
for (const file of required) if (!fs.existsSync(file)) throw new Error(`Missing ${file}`);
if (app.expo.name !== 'Ping' || !pkg.scripts.start) throw new Error('Expo app configuration is incomplete');
if (!pkg.dependencies['@react-navigation/native'] || !pkg.dependencies['@react-native-async-storage/async-storage']) throw new Error('Required Expo-compatible dependencies are missing');
const navigator = fs.readFileSync('src/navigation/AppNavigator.js', 'utf8');
const chatScreen = fs.readFileSync('src/screens/ChatScreen.js', 'utf8');
const chatState = fs.readFileSync('src/hooks/ChatContext.js', 'utf8');
const chatStorage = fs.readFileSync('src/storage/chatStorage.js', 'utf8');
if (!navigator.includes("name=\"Conversation\"") || !navigator.includes("name=\"Chats\"")) throw new Error('Core navigation routes are missing');
if (!chatScreen.includes('MessageInput') || !chatScreen.includes('MessageBubble')) throw new Error('Conversation UI flow is incomplete');
if (!chatStorage.includes('AsyncStorage') || !chatState.includes('sendMessage')) throw new Error('Local chat persistence and sending are missing');
async function verifyChatBehavior() {
  const chat = { id: 'test', name: 'Test Contact', unread: 2, updatedAt: '2026-01-01T00:00:00.000Z', messages: [] };
  let state = { ...initialChatState, chats: [chat] };
  state = chatReducer(state, { type: 'append-message', chatId: 'test', message: { id: 'later', sender: 'them', text: 'Later', createdAt: '2026-01-01T00:02:00.000Z' }, incrementUnread: true });
  state = chatReducer(state, { type: 'append-message', chatId: 'test', message: { id: 'earlier', sender: 'me', text: 'Earlier', createdAt: '2026-01-01T00:01:00.000Z' } });
  assert.deepStrictEqual(state.chats[0].messages.map((message) => message.id), ['earlier', 'later']);
  assert.strictEqual(state.chats[0].unread, 3, 'incoming messages increase unread count');
  state = chatReducer(state, { type: 'mark-read', chatId: 'test' });
  assert.strictEqual(state.chats[0].unread, 0, 'opening a conversation clears unread count');
  state = chatReducer(state, { type: 'delete-message', chatId: 'test', messageId: 'earlier' });
  assert.deepStrictEqual(state.chats[0].messages.map((message) => message.id), ['later']);

  const values = new Map();
  const fakeStorage = {
    async getItem(key) { return values.has(key) ? values.get(key) : null; },
    async setItem(key, value) { values.set(key, value); },
  };
  const storedChats = [{ ...chat, messages: [{ id: 'saved', sender: 'me', text: 'Persisted', createdAt: '2026-01-01T00:00:00.000Z' }] }];
  assert.strictEqual(await saveChats(storedChats, fakeStorage), true);
  const restored = await loadChats(fakeStorage);
  assert.strictEqual(restored.status, 'loaded');
  assert.strictEqual(restored.chats[0].messages[0].text, 'Persisted');
  values.set(CHAT_STORAGE_KEY, '{broken json');
  assert.strictEqual((await loadChats(fakeStorage)).status, 'corrupt', 'malformed storage is reported without replacing its contents');
  const unavailable = { async getItem() { throw new Error('unavailable'); }, async setItem() { throw new Error('unavailable'); } };
  assert.strictEqual((await loadChats(unavailable)).status, 'unavailable');
  assert.strictEqual(await saveChats(storedChats, unavailable), false);
}

verifyChatBehavior().then(() => console.log('Chat behavior and persistence checks passed.')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
