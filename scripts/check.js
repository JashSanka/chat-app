const fs = require('fs');
const path = require('path');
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
console.log('Core UI flow checks passed.');
