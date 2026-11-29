import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, SafeAreaView, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import ChatListItem from '../components/ChatListItem';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import useChats from '../hooks/useChats';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
import { ROUTES } from '../navigation/routes';

export default function ChatListScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const { chats, ready } = useChats();
  const sortedChats = useMemo(() => [...chats].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)), [chats]);
  const visibleChats = useMemo(() => sortedChats.filter((chat) => chat.name.toLowerCase().includes(query.trim().toLowerCase()) && (filter === 'all' || chat.unread > 0)), [sortedChats, query, filter]);
  const renderChat = useCallback(({ item }) => <ChatListItem chat={item} navigation={navigation}/>, [navigation]);
  return <SafeAreaView style={styles.safe}><View style={styles.container}><View style={styles.header}><View><Text style={styles.eyebrow}>GOOD MORNING</Text><Text style={styles.title}>Messages</Text></View><View style={styles.headerActions}><Pressable onPress={() => navigation.navigate(ROUTES.CONTACTS)} style={styles.find} accessibilityRole="button" accessibilityLabel="Discover sample contacts"><Text style={styles.findText}>Find</Text></Pressable><Pressable onPress={() => navigation.navigate(ROUTES.PROFILE)} style={styles.profile} accessibilityRole="button" accessibilityLabel="Open profile"><Text style={styles.profileText}>J</Text></Pressable></View></View><SearchBar value={query} onChangeText={setQuery}/><View style={styles.filters}>{[['all', 'All'], ['unread', 'Unread']].map(([key, label]) => <Pressable key={key} onPress={() => setFilter(key)} style={[styles.filter, filter === key && styles.filterActive]} accessibilityRole="button" accessibilityState={{ selected: filter === key }}><Text style={[styles.filterText, filter === key && styles.filterTextActive]}>{label}</Text></Pressable>)}</View>{!ready ? <View style={styles.loading}><ActivityIndicator color={colors.primary}/><Text style={styles.loadingText}>Loading your messages…</Text></View> : <FlatList data={visibleChats} keyExtractor={(item) => item.id} renderItem={renderChat} initialNumToRender={12} maxToRenderPerBatch={10} windowSize={9} updateCellsBatchingPeriod={50} keyboardShouldPersistTaps="handled" ListEmptyComponent={<EmptyState title={filter === 'unread' && !query ? 'All caught up' : 'No matches'} message={filter === 'unread' && !query ? 'Unread conversations will appear here.' : 'Try another name to find a conversation.'}/>} showsVerticalScrollIndicator={false}/>}</View></SafeAreaView>;
}

const makeStyles = () => StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, container: { flex: 1, paddingHorizontal: 22, paddingTop: 18 }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }, headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 }, eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.5, fontWeight: '700', marginBottom: 6 }, title: { color: colors.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.7 }, find: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: colors.surface }, findText: { color: colors.primary, fontWeight: '700', fontSize: 13 }, profile: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, profileText: { color: colors.primary, fontWeight: '700', fontSize: 16 }, filters: { flexDirection: 'row', gap: 8, marginBottom: 8 }, filter: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.surface }, filterActive: { backgroundColor: colors.primary }, filterText: { fontSize: 12, color: colors.muted, fontWeight: '600' }, filterTextActive: { color: colors.white }, loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }, loadingText: { color: colors.muted, fontSize: 13 } });
