const test = require('node:test');
const assert = require('node:assert/strict');
const { observeAppState } = require('../../src/utils/appLifecycle');
const fs = require('node:fs');

test('app lifecycle flushes once when leaving active and refreshes on return', () => {
  let listener;
  let removed = false;
  const appState = { currentState: 'active', addEventListener: (_, callback) => { listener = callback; return { remove() { removed = true; } }; } };
  let pauses = 0;
  let resumes = 0;
  const dispose = observeAppState(appState, { onPause: () => pauses += 1, onResume: () => resumes += 1 });
  listener('inactive');
  listener('background');
  listener('active');
  listener('active');
  assert.equal(pauses, 1);
  assert.equal(resumes, 1);
  dispose();
  assert.equal(removed, true);
});

test('background lifecycle flushes chats, draft session, and preferences', () => {
  const chatContext = fs.readFileSync('src/hooks/ChatContext.js', 'utf8');
  const preferences = fs.readFileSync('src/hooks/PreferencesContext.js', 'utf8');
  assert.match(chatContext, /saveChats\(snapshot\)/);
  assert.match(chatContext, /saveSession\(sessionRef\.current\)/);
  assert.match(preferences, /onPause: \(\) => persist\(preferencesRef\.current\)/);
});
