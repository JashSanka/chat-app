import React, { useMemo } from 'react';
import { SafeAreaView, ScrollView, View, Text, Pressable, Switch, StyleSheet, Alert, Linking } from 'react-native';
import * as Notifications from 'expo-notifications';
import { colors } from '../theme/colors';
import { useTheme } from '../hooks/ThemeContext';
import { usePreferences } from '../hooks/PreferencesContext';
import { requestLocalNotificationPermission } from '../services/notificationService';

function SettingRow({ title, detail, value, onValueChange }) {
  const styles = makeStyles();
  return <View style={styles.row}><View style={styles.copy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.detail}>{detail}</Text></View><Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primary }}/></View>;
}

export default function SettingsScreen({ navigation }) {
  const { preferences, updatePreference } = usePreferences();
  const { theme, setTheme } = useTheme();
  const styles = useMemo(() => makeStyles(), [theme]);
  const handleNotificationsToggle = (enabled) => {
    if (!enabled) { updatePreference('notificationsEnabled', false); return; }
    Alert.alert('Enable local notifications?', 'Ping can show local alerts for simulated replies. No message is sent over the internet.', [
      { text: 'Not now', style: 'cancel' },
      { text: 'Continue', onPress: async () => {
        const result = await requestLocalNotificationPermission(Notifications);
        if (result.status === 'granted') updatePreference('notificationsEnabled', true);
        else if (result.status === 'blocked') Alert.alert('Notifications are disabled', 'Enable notifications in system settings to receive local message alerts.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Open Settings', onPress: () => Linking.openSettings().catch(() => {}) }]);
        else Alert.alert('Permission not granted', 'Ping will not schedule notifications unless permission is enabled.');
      } },
    ]);
  };
  return <SafeAreaView style={styles.safe}><View style={styles.header}><Pressable onPress={() => navigation.goBack()} accessibilityLabel="Back"><Text style={styles.back}>‹</Text></Pressable><Text style={styles.title}>Settings</Text><View style={styles.spacer}/></View><ScrollView contentContainerStyle={styles.content}><Text style={styles.section}>APPEARANCE</Text><SettingRow title="Dark theme" detail="Use a darker color palette" value={theme === 'dark'} onValueChange={(enabled) => setTheme(enabled ? 'dark' : 'light')}/><Text style={styles.section}>NOTIFICATIONS</Text><SettingRow title="Local notifications" detail="Show system alerts for simulated replies" value={preferences.notificationsEnabled} onValueChange={handleNotificationsToggle}/><SettingRow title="Message previews" detail="Show message text in notifications" value={preferences.messagePreviews} onValueChange={(enabled) => updatePreference('messagePreviews', enabled)}/><SettingRow title="Sounds" detail="Play a sound for new messages" value={preferences.sounds} onValueChange={(enabled) => updatePreference('sounds', enabled)}/><Text style={styles.section}>ABOUT</Text><View style={styles.about}><Text style={styles.rowTitle}>Ping</Text><Text style={styles.detail}>A little closer, wherever you are.</Text><Text style={styles.version}>Version 1.0.0 · Local demo</Text></View></ScrollView></SafeAreaView>;
}

const makeStyles = () => StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, header: { height: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, backgroundColor: colors.surface }, back: { width: 38, fontSize: 34, color: colors.primary }, title: { flex: 1, textAlign: 'center', color: colors.text, fontSize: 17, fontWeight: '700' }, spacer: { width: 38 }, content: { padding: 20 }, section: { color: colors.primary, fontSize: 10, letterSpacing: 1.2, fontWeight: '800', marginTop: 24, marginBottom: 8 }, row: { backgroundColor: colors.surface, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 8 }, copy: { flex: 1, paddingRight: 12 }, rowTitle: { color: colors.text, fontSize: 15, fontWeight: '600' }, detail: { color: colors.muted, fontSize: 12, marginTop: 4 }, about: { backgroundColor: colors.surface, borderRadius: 14, padding: 16 }, version: { color: colors.muted, fontSize: 11, marginTop: 15 } });
