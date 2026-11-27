import React, { useEffect, useRef } from 'react';
import { View, Text, FlatList, Pressable, SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import Avatar from '../components/Avatar';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { useChats } from '../hooks/ChatContext';
import { colors } from '../theme/colors';
export default function ChatScreen({ route, navigation }) {
  const { chatId, name = 'Conversation' } = route.params || {};
  const { chats, markRead, sendMessage } = useChats();
  const chat = chats.find((item) => item.id === chatId);
  const messages = chat?.messages || [];
  const list = useRef(null);
  useEffect(() => { markRead(chatId); }, [chatId]);
  useEffect(() => { if (messages.length) list.current?.scrollToEnd({ animated: true }); }, [messages.length]);
  return <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><Avatar name={name} size={40}/><View style={styles.person}><Text style={styles.name}>{name}</Text><Text style={styles.presence}>Ping conversation</Text></View><Text style={styles.more}>•••</Text></View><FlatList ref={list} style={styles.list} contentContainerStyle={styles.listContent} data={messages} keyExtractor={(item) => item.id} renderItem={({ item }) => <MessageBubble message={item}/>} showsVerticalScrollIndicator={false} ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Say hello 👋</Text><Text style={styles.emptyText}>Start the conversation with {name.split(' ')[0]}.</Text></View>}/><MessageInput onSend={(text) => sendMessage(chatId, text)}/></KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({ fill: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.background }, header: { height: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, color: colors.primary, width: 24, lineHeight: 38 }, person: { flex: 1 }, name: { fontWeight: '700', color: colors.text, fontSize: 16 }, presence: { fontSize: 12, color: colors.success, marginTop: 2 }, more: { fontSize: 18, color: colors.muted, paddingHorizontal: 8 }, list: { flex: 1 }, listContent: { flexGrow: 1, justifyContent: 'flex-end', padding: 16 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { fontWeight: '700', fontSize: 18, color: colors.text, marginBottom: 7 }, emptyText: { color: colors.muted } });
