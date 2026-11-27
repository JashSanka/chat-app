import React from 'react';
import { View, Text, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import Avatar from '../components/Avatar';
import { colors } from '../theme/colors';
export default function ChatScreen({ route, navigation }) {
  const { name = 'Conversation' } = route.params || {};
  return <SafeAreaView style={styles.safe}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><Avatar name={name} size={40}/><View style={styles.person}><Text style={styles.name}>{name}</Text><Text style={styles.presence}>Ping conversation</Text></View><Text style={styles.more}>•••</Text></View><View style={styles.content}><Text style={styles.title}>Your conversation</Text></View></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, header: { height: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, color: colors.primary, width: 24, lineHeight: 38 }, person: { flex: 1 }, name: { fontWeight: '700', color: colors.text, fontSize: 16 }, presence: { fontSize: 12, color: colors.success, marginTop: 2 }, more: { fontSize: 18, color: colors.muted, paddingHorizontal: 8 }, content: { flex: 1, alignItems: 'center', justifyContent: 'center' }, title: { color: colors.muted } });
