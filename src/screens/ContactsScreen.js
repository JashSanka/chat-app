import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Avatar from '../components/Avatar';
import { fetchContacts } from '../services/contactApi';
import { useTheme } from '../hooks/ThemeContext';
import { colors } from '../theme/colors';

const ContactRow = memo(function ContactRow({ contact, styles }) {
  return <View style={styles.row}><Avatar name={contact.name} size={48}/><View style={styles.copy}><Text style={styles.name}>{contact.name}</Text><Text style={styles.email}>{contact.email}</Text>{contact.company ? <Text style={styles.company}>{contact.company}</Text> : null}</View></View>;
});

export default function ContactsScreen({ navigation }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState('');
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const renderContact = useCallback(({ item }) => <ContactRow contact={item} styles={styles}/>, [styles]);
  useEffect(() => {
    let active = true;
    setStatus('loading');
    setError('');
    fetchContacts().then((result) => {
      if (!active) return;
      setContacts(result);
      setStatus('success');
    }).catch((reason) => {
      if (!active) return;
      setError(reason.message || 'Could not load contacts.');
      setStatus('error');
    });
    return () => { active = false; };
  }, [attempt]);
  return <SafeAreaView style={styles.safe}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back to messages"><Text style={styles.back}>‹</Text></Pressable><View style={styles.headerCopy}><Text style={styles.title}>Discover contacts</Text><Text style={styles.subtitle}>Sample contacts from JSONPlaceholder</Text></View></View>{status === 'loading' ? <View style={styles.state}><ActivityIndicator color={colors.primary} size="large"/><Text style={styles.stateText}>Loading contacts…</Text></View> : null}{status === 'error' ? <View style={styles.state}><Text style={styles.errorTitle}>Contacts are unavailable</Text><Text style={styles.stateText}>{error}</Text><Pressable style={styles.retry} onPress={() => setAttempt((value) => value + 1)} accessibilityRole="button"><Text style={styles.retryText}>Try again</Text></Pressable></View> : null}{status === 'success' ? <FlatList data={contacts} keyExtractor={(item) => item.id} renderItem={renderContact} initialNumToRender={12} maxToRenderPerBatch={10} windowSize={9} updateCellsBatchingPeriod={50} contentContainerStyle={styles.listContent} keyboardShouldPersistTaps="handled" ListEmptyComponent={<View style={styles.state}><Text style={styles.stateText}>No contacts were returned.</Text></View>} showsVerticalScrollIndicator={false}/> : null}</SafeAreaView>;
}

const makeStyles = () => StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, header: { minHeight: 68, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 12, backgroundColor: colors.surface }, back: { fontSize: 34, lineHeight: 38, color: colors.primary, width: 28 }, headerCopy: { flex: 1 }, title: { color: colors.text, fontWeight: '800', fontSize: 18 }, subtitle: { color: colors.muted, fontSize: 12, marginTop: 3 }, row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }, copy: { flex: 1 }, name: { color: colors.text, fontWeight: '700', fontSize: 15 }, email: { color: colors.muted, fontSize: 12, marginTop: 4 }, company: { color: colors.primary, fontSize: 11, marginTop: 4 }, listContent: { paddingBottom: 20 }, state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 }, stateText: { color: colors.muted, fontSize: 14, textAlign: 'center' }, errorTitle: { color: colors.text, fontWeight: '700', fontSize: 17 }, retry: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginTop: 4 }, retryText: { color: colors.white, fontWeight: '700' } });
