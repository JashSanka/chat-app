const test = require('node:test');
const assert = require('node:assert/strict');
const { observeAppState } = require('../../src/utils/appLifecycle');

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
