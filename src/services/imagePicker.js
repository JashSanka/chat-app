async function selectImage(imagePicker) {
  try {
    let permission = await imagePicker.getMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      if (!permission.canAskAgain) return { status: 'blocked' };
      permission = await imagePicker.requestMediaLibraryPermissionsAsync();
    }
    if (!permission.granted) return { status: permission.canAskAgain ? 'denied' : 'blocked' };
    const result = await imagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.85 });
    if (result.canceled) return { status: 'cancelled' };
    const asset = Array.isArray(result.assets) ? result.assets[0] : null;
    if (!asset || typeof asset.uri !== 'string' || !asset.uri.trim()) return { status: 'unavailable' };
    return { status: 'selected', asset };
  } catch (error) {
    return { status: 'error', error };
  }
}

module.exports = { selectImage };
