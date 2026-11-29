import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, FlatList, Pressable, SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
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

export default function ChatScreen({ route, navigation }) {
  const routeDetails = routeParams.resolveConversationParams(route.params);
  const chatId = routeDetails?.chatId;
  const routeName = routeDetails?.name || 'Conversation';
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const { markRead, clearActiveChat, clearConversation, ready, drafts, updateDraft } = useChats();
  const { chat, messages, typing, sendMessage, deleteMessage, retryMessage } = useMessages(chatId);
  const name = chat?.name || routeName;
  const timeline = useMemo(() => withDateSeparators(messages), [messages]);
  const list = useRef(null);
  const nearBottom = useRef(true);
  const handleDraftChange = useCallback((text) => updateDraft(chatId, text), [chatId, updateDraft]);
  const confirmClearConversation = () => Alert.alert('Clear conversation?', `All messages with ${name} will be removed.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: () => clearConversation(chatId) }]);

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
      <MessageInput draft={drafts[chatId] || ''} onDraftChange={handleDraftChange} onSend={(text) => sendMessage(chatId, text)}/>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const makeStyles = () => StyleSheet.create({ fill: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.background }, header: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, color: colors.primary, width: 24, lineHeight: 38 }, person: { flex: 1 }, name: { fontWeight: '700', color: colors.text, fontSize: 16, flex: 1 }, presence: { fontSize: 12, color: colors.success, marginTop: 2 }, menu: { fontSize: 18, color: colors.muted, padding: 8 }, list: { flex: 1 }, listContent: { flexGrow: 1, justifyContent: 'flex-end', padding: 16 }, dateWrap: { alignItems: 'center', marginVertical: 10 }, dateLabel: { color: colors.muted, fontSize: 11, backgroundColor: colors.surface, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 12 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }, invalid: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }, emptyTitle: { fontWeight: '700', fontSize: 18, color: colors.text, marginBottom: 7 }, emptyText: { color: colors.muted }, returnLink: { color: colors.primary, fontWeight: '700' }, loading: { alignItems: 'center', justifyContent: 'center', gap: 10 } });
