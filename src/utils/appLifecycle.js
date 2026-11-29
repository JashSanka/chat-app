function observeAppState(appState, { onPause, onResume }) {
  let previous = appState.currentState;
  const subscription = appState.addEventListener('change', (next) => {
    if (previous === 'active' && next !== 'active') onPause?.(previous, next);
    if (previous !== 'active' && next === 'active') onResume?.(previous, next);
    previous = next;
  });
  return () => subscription.remove();
}

module.exports = { observeAppState };
