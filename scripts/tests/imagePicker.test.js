const test = require('node:test');
const assert = require('node:assert/strict');
const { selectImage } = require('../../src/services/imagePicker');

function picker({ current = { granted: false, canAskAgain: true }, requested = current, result = { canceled: true, assets: null } } = {}) {
  const calls = [];
  return {
    calls,
    async getMediaLibraryPermissionsAsync() { calls.push('get'); return current; },
    async requestMediaLibraryPermissionsAsync() { calls.push('request'); return requested; },
    async launchImageLibraryAsync(options) { calls.push(options); return result; },
  };
}

test('picker requests permission on user action and returns a selected local image', async () => {
  const api = picker({ requested: { granted: true, canAskAgain: true }, result: { canceled: false, assets: [{ uri: 'file:///photo.jpg', fileName: 'photo.jpg' }] } });
  const selected = await selectImage(api);
  assert.equal(api.calls[0], 'get');
  assert.equal(api.calls[1], 'request');
  assert.equal(api.calls[2].mediaTypes[0], 'images');
  assert.equal(selected.status, 'selected');
  assert.equal(selected.asset.fileName, 'photo.jpg');
});

test('picker distinguishes denied, permanently blocked, and cancelled outcomes', async () => {
  assert.equal((await selectImage(picker({ requested: { granted: false, canAskAgain: true } }))).status, 'denied');
  const blocked = picker({ current: { granted: false, canAskAgain: false } });
  assert.equal((await selectImage(blocked)).status, 'blocked');
  assert.equal(blocked.calls.includes('request'), false);
  assert.equal((await selectImage(picker({ current: { granted: true, canAskAgain: true } }))).status, 'cancelled');
});

test('picker handles invalid assets and native API errors safely', async () => {
  assert.equal((await selectImage(picker({ current: { granted: true }, result: { canceled: false, assets: [] } }))).status, 'unavailable');
  const broken = { async getMediaLibraryPermissionsAsync() { throw new Error('native failure'); } };
  assert.equal((await selectImage(broken)).status, 'error');
});
