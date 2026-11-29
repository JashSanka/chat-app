const test = require('node:test');
const assert = require('node:assert/strict');
const { MEDIA_DIRECTORY, persistImageAsset, resolvePersistentMedia } = require('../../src/storage/mediaStorage');

function fakeFileSystem() {
  const directories = new Set();
  const files = new Set();
  return {
    documentDirectory: 'file:///app/documents/',
    directories,
    files,
    async getInfoAsync(uri) { return { exists: directories.has(uri) || files.has(uri) }; },
    async makeDirectoryAsync(uri) { directories.add(uri); },
    async copyAsync({ from, to }) { if (!from.startsWith('file://')) throw new Error('source unavailable'); files.add(to); },
  };
}

test('selected picker image is copied into persistent app documents', async () => {
  const fileSystem = fakeFileSystem();
  const saved = await persistImageAsset({ uri: 'file:///cache/picked.png', fileName: 'picked.png', mimeType: 'image/png' }, fileSystem);
  assert.ok(saved.uri.startsWith(`file:///app/documents/${MEDIA_DIRECTORY}`));
  assert.ok(saved.name.endsWith('.png'));
  assert.equal(await resolvePersistentMedia(saved.uri, fileSystem), saved.uri);
});

test('temporary and missing image URIs fail to resolve safely', async () => {
  const fileSystem = fakeFileSystem();
  assert.equal(await resolvePersistentMedia('file:///cache/picked.jpg', fileSystem), null);
  assert.equal(await resolvePersistentMedia('file:///app/documents/ping-media/missing.jpg', fileSystem), null);
  assert.equal(await persistImageAsset(null, fileSystem), null);
});

test('copy failures are surfaced instead of storing a broken media reference', async () => {
  const fileSystem = fakeFileSystem();
  await assert.rejects(persistImageAsset({ uri: 'content://invalid/photo' }, fileSystem), /source unavailable/);
});
