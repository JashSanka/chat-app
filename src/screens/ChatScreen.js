import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, FlatList, Pressable, SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import Avatar from '../components/Avatar';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import useChats from '../hooks/useChats';
import useMessages from '../hooks/useMessages';
import { useTheme } from '../hooks/ThemeContext';
import { withDateSeparators } from '../utils/messageTimeline';
import { colors } from '../theme/colors';
import routeParams from '../navigation/routeParams';
import { ROUTES } from '../navigation/routes';
import { selectImage } from '../services/imagePicker';
import { persistImageAsset } from '../storage/mediaStorage';

export default function ChatScreen({ route, navigation }) {
  const routeDetails = routeParams.resolveConversationParams(route.params);
  const chatId = routeDetails?.chatId;
  const routeName = routeDetails?.name || 'Conversation';
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const { markRead, clearActiveChat, clearConversation, ready, drafts, updateDraft, sendAttachment } = useChats();
  const { chat, messages, typing, sendMessage, deleteMessage, retryMessage } = useMessages(chatId);
  const name = chat?.name || routeName;
  const timeline = useMemo(() => withDateSeparators(messages), [messages]);
  const list = useRef(null);
  const nearBottom = useRef(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [sendingImage, setSendingImage] = useState(false);
  const handleDraftChange = useCallback((text) => updateDraft(chatId, text), [chatId, updateDraft]);
  const confirmClearConversation = () => Alert.alert('Clear conversation?', `All messages with ${name} will be removed.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => clearConversation(chatId) }]);
  const handleAttachImage = () => Alert.alert('Choose a photo', 'Ping needs photo library access so you can attach an image to this local conversation. The image is not uploaded.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Continue', onPress: async () => {
      const result = await selectImage(ImagePicker);
      if (result.status === 'selected') setSelectedImage(result.asset);
      else if (result.status === 'denied') Alert.alert('Photo access denied', 'Allow photo access in system settings to attach an image.');
      else if (result.status === 'blocked') Alert.alert('Photo access is disabled', 'Enable photo access in system settings to attach an image.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => {}) }]);
      else if (result.status === 'error') Alert.alert('Could not open photos', 'Please try again.');
    } },
  ]);
  const sendSelectedImage = async () => {
    if (!selectedImage || sendingImage) return;
    setSendingImage(true);
    try {
      const stored = await persistImageAsset(selectedImage, FileSystem);
      if (!stored || !sendAttachment(chatId, stored)) throw new Error('The selected image could not be attached.');
      setSelectedImage(null);
      nearBottom.current = true;
    } catch (error) {
      Alert.alert('Could not save photo', error.message || 'Try choosing the image again.');
    } finally {
      setSendingImage(false);
    }
  };

  useEffect(() => {
    if (!ready || !chat) return undefined;
    markRead(chatId);
    return () => clearActiveChat(chatId);
  }, [chatId, ready, chat?.id]);
  useEffect(() => { if (messages.length && nearBottom.current) list.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  if (!ready) return <SafeAreaView style={[styles.safe, styles.loading]}><ActivityIndicator color={colors.primary}/><Text style={styles.emptyText}>Restoring conversation…</Text></SafeAreaView>;
  if (!chat) return <SafeAreaView style={styles.safe}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><Text style={styles.name}>Conversation unavailable</Text></View><View style={styles.invalid}><Text style={styles.emptyText}>This conversation could not be found.</Text><Pressable onPress={() => navigation.popToTop()}><Text style={styles.returnLink}>Return to messages</Text></Pressable></View></SafeAreaView>;

  return <SafeAreaView style={styles.safe}>
    <View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><Avatar name={name} size={40}/><View style={styles.person}><Text style={styles.name}>{name}</Text><Text style={styles.presence}>{typing ? 'typing…' : 'Local demo contact'}</Text></View><Pressable onPress={confirmClearConversation} accessibilityRole="button" accessibilityLabel="Clear conversation"><Text style={styles.menu}>•••</Text></Pressable></View>
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}>
      <FlatList ref={list} style={styles.list} contentContainerStyle={styles.listContent} data={timeline} keyExtractor={(item) => item.id} renderItem={({ item }) => item.type === 'date' ? <View style={styles.dateWrap}><Text style={styles.dateLabel}>{item.label}</Text></View> : <MessageBubble message={item.message} onDelete={() => deleteMessage(chatId, item.message.id)} onRetry={() => retryMessage(chatId, item.message.id)}/>} initialNumToRender={20} maxToRenderPerBatch={12} windowSize={7} updateCellsBatchingPeriod={40} maintainVisibleContentPosition={{ minIndexForVisible: 0 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'} scrollEventThrottle={16} onScroll={({ nativeEvent }) => { const remaining = nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height - nativeEvent.contentOffset.y; nearBottom.current = remaining < 120; }} onContentSizeChange={() => { if (nearBottom.current) list.current?.scrollToEnd({ animated: true }); }} ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Say hello 👋</Text><Text style={styles.emptyText}>Start the conversation with {name.split(' ')[0]}.</Text></View>}/>
      {selectedImage ? <View style={styles.imagePreview}><Image source={{ uri: selectedImage.uri }} style={styles.previewImage} resizeMode="cover" accessibilityLabel="Selected photo preview"/><View style={styles.previewActions}><Text style={styles.attachmentText}>Ready to send photo</Text><View style={styles.previewButtons}><Pressable onPress={() => setSelectedImage(null)} disabled={sendingImage} accessibilityRole="button" accessibilityLabel="Cancel photo selection"><Text style={styles.removeAttachment}>Cancel</Text></Pressable><Pressable onPress={sendSelectedImage} disabled={sendingImage} accessibilityRole="button" accessibilityLabel="Send photo"><Text style={styles.removeAttachment}>{sendingImage ? 'Saving…' : 'Send photo'}</Text></Pressable></View></View></View> : null}
      <MessageInput onAttach={handleAttachImage} draft={drafts[chatId] || ''} onDraftChange={handleDraftChange} onSend={(text) => sendMessage(chatId, text)}/>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const makeStyles = () => StyleSheet.create({ fill: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.background }, header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, color: colors.primary, width: 24, lineHeight: 38 }, person: { flex: 1 }, name: { fontWeight: '700', color: colors.text, fontSize: 16, flex: 1 }, presence: { fontSize: 12, color: colors.success, marginTop: 2 }, menu: { fontSize: 18, color: colors.muted, padding: 8 }, list: { flex: 1 }, listContent: { flexGrow: 1, justifyContent: 'flex-end', padding: 16 }, dateWrap: { alignItems: 'center', marginVertical: 10 }, dateLabel: { color: colors.muted, fontSize: 11, backgroundColor: colors.surface, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 12 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }, invalid: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }, emptyTitle: { fontWeight: '700', fontSize: 18, color: colors.text, marginBottom: 7 }, emptyText: { color: colors.muted }, returnLink: { color: colors.primary, fontWeight: '700' }, imagePreview: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.primarySoft, padding: 10 }, previewImage: { width: 72, height: 72, borderRadius: 10, backgroundColor: colors.surface }, previewActions: { flex: 1, gap: 12 }, previewButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 18 }, attachmentText: { color: colors.text, flex: 1, fontSize: 12 }, removeAttachment: { color: colors.primary, fontWeight: '700', paddingLeft: 12 }, loading: { alignItems: 'center', justifyContent: 'center', gap: 10 } });
