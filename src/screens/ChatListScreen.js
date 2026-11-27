import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, SafeAreaView, StyleSheet, ActivityIndicator } from 'react-native';
import ChatListItem from '../components/ChatListItem';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import { useChats } from '../hooks/ChatContext';
import { colors } from '../theme/colors';
export default function ChatListScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const { chats, ready } = useChats();
  const sortedChats = useMemo(() => [...chats].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)), [chats]);
  const visibleChats = useMemo(() => sortedChats.filter((chat) => chat.name.toLowerCase().includes(query.toLowerCase())), [sortedChats, query]);
  return <SafeAreaView style={styles.safe}><View style={styles.container}><View style={styles.header}><View><Text style={styles.eyebrow}>GOOD MORNING</Text><Text style={styles.title}>Messages</Text></View><View style={styles.profile}><Text style={styles.profileText}>J</Text></View></View><SearchBar value={query} onChangeText={setQuery}/>{!ready ? <View style={styles.loading}><ActivityIndicator color={colors.primary} /><Text style={styles.loadingText}>Loading your messages…</Text></View> : <FlatList data={visibleChats} keyExtractor={(item) => item.id} renderItem={({ item }) => <ChatListItem chat={item} onPress={() => navigation.navigate('Conversation', { chatId: item.id, name: item.name })}/>} ListEmptyComponent={<EmptyState title="No matches" message="Try another name to find a conversation."/>} showsVerticalScrollIndicator={false}/>}</View></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, container: { flex: 1, paddingHorizontal: 22, paddingTop: 18 }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }, eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.5, fontWeight: '700', marginBottom: 6 }, title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.7 }, profile: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#E9E5FC', alignItems: 'center', justifyContent: 'center' }, profileText: { color: colors.primary, fontWeight: '700', fontSize: 16 }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }, loadingText: { color: colors.muted, fontSize: 13 } });
