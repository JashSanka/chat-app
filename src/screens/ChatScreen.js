import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, FlatList, Pressable, SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import Avatar from '../components/Avatar';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import useChats from '../hooks/useChats';
import useMessages from '../hooks/useMessages';
import { withDateSeparators } from '../utils/messageTimeline';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
export default function ChatScreen({ route, navigation }) {
  const { chatId, name = 'Conversation' } = route.params || {};
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const { markRead, clearActiveChat, ready } = useChats();
  const { messages, typing, sendMessage, deleteMessage } = useMessages(chatId);
  const timeline = withDateSeparators(messages);
  const list = useRef(null);
  useEffect(() => { if (!ready) return undefined; markRead(chatId); return () => clearActiveChat(chatId); }, [chatId, ready]);
  useEffect(() => { if (messages.length) list.current?.scrollToEnd({ animated: true }); }, [messages.length]);
  if (!ready) return <SafeAreaView style={[styles.safe, styles.loading]}><ActivityIndicator color={colors.primary}/><Text style={styles.emptyText}>Restoring conversation…</Text></SafeAreaView>;
  return <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><Avatar name={name} size={40}/><View style={styles.person}><Text style={styles.name}>{name}</Text><Text style={styles.presence}>{typing ? 'typing…' : 'Ping conversation'}</Text></View><Text style={styles.more}>•••</Text></View><FlatList ref={list} style={styles.list} contentContainerStyle={styles.listContent} data={timeline} keyExtractor={(item) => item.id} renderItem={({ item }) => item.type === 'date' ? <View style={styles.dateWrap}><Text style={styles.dateLabel}>{item.label}</Text></View> : <MessageBubble message={item.message} onDelete={() => deleteMessage(chatId, item.message.id)}/>} showsVerticalScrollIndicator={false} ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Say hello 👋</Text><Text style={styles.emptyText}>Start the conversation with {name.split(' ')[0]}.</Text></View>}/><MessageInput onSend={(text) => sendMessage(chatId, text)}/></KeyboardAvoidingView></SafeAreaView>;
}
const makeStyles = () => StyleSheet.create({ fill: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.background }, header: { height: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, color: colors.primary, width: 24, lineHeight: 38 }, person: { flex: 1 }, name: { fontWeight: '700', color: colors.text, fontSize: 16 }, presence: { fontSize: 12, color: colors.success, marginTop: 2 }, more: { fontSize: 18, color: colors.muted, paddingHorizontal: 8 }, list: { flex: 1 }, listContent: { flexGrow: 1, justifyContent: 'flex-end', padding: 16 }, dateWrap: { alignItems: 'center', marginVertical: 10 }, dateLabel: { color: colors.muted, fontSize: 11, backgroundColor: colors.surface, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 12 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { fontWeight: '700', fontSize: 18, color: colors.text, marginBottom: 7 }, emptyText: { color: colors.muted } });
