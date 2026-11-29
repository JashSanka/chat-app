const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '../../');
function sourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : file.endsWith('.js') ? [file] : [];
  });
}

test('application source contains no browser DOM components or handlers', () => {
  const files = [path.join(root, 'App.js'), ...sourceFiles(path.join(root, 'src'))];
  const forbiddenTag = /<\/?(?:div|span|button|input|img|p|section|main|article|form|ul|li|a)(?:\s|\/?>)/i;
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(source, forbiddenTag, `${path.relative(root, file)} must use native components`);
    assert.doesNotMatch(source, /\bonClick\s*=/, `${path.relative(root, file)} must use native press handlers`);
    assert.doesNotMatch(source, /\b(?:document|window)\.(?:getElementById|addEventListener)/, `${path.relative(root, file)} must not depend on browser globals`);
  }
});

test('core interactive controls use React Native primitives', () => {
  const input = fs.readFileSync(path.join(root, 'src/components/MessageInput.js'), 'utf8');
  const bubble = fs.readFileSync(path.join(root, 'src/components/MessageBubble.js'), 'utf8');
  const inbox = fs.readFileSync(path.join(root, 'src/screens/ChatListScreen.js'), 'utf8');
  assert.match(input, /TextInput/);
  assert.match(input, /Pressable/);
  assert.match(bubble, /Pressable/);
  assert.match(inbox, /FlatList/);
});
