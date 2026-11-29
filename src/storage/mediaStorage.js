const MEDIA_DIRECTORY = 'ping-media/';

function extensionFromAsset(asset) {
  const filename = typeof asset.fileName === 'string' ? asset.fileName : '';
  const extension = filename.includes('.') ? filename.split('.').pop().toLowerCase() : '';
  if (/^[a-z0-9]{2,5}$/.test(extension)) return extension;
  if (asset.mimeType === 'image/png') return 'png';
  if (asset.mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

async function persistImageAsset(asset, fileSystem) {
  if (!asset || typeof asset.uri !== 'string' || !asset.uri.trim() || !fileSystem.documentDirectory) return null;
  const directory = `${fileSystem.documentDirectory}${MEDIA_DIRECTORY}`;
  const directoryInfo = await fileSystem.getInfoAsync(directory);
  if (!directoryInfo.exists) await fileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const filename = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}.${extensionFromAsset(asset)}`;
  const destination = `${directory}${filename}`;
  await fileSystem.copyAsync({ from: asset.uri, to: destination });
  const copied = await fileSystem.getInfoAsync(destination);
  if (!copied.exists) throw new Error('The selected image could not be saved on this device.');
  return { uri: destination, name: filename };
}

async function resolvePersistentMedia(uri, fileSystem) {
  if (typeof uri !== 'string' || !fileSystem.documentDirectory || !uri.startsWith(`${fileSystem.documentDirectory}${MEDIA_DIRECTORY}`)) return null;
  try {
    const info = await fileSystem.getInfoAsync(uri);
    return info.exists ? uri : null;
  } catch (error) {
    return null;
  }
}

module.exports = { MEDIA_DIRECTORY, persistImageAsset, resolvePersistentMedia };
