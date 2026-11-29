import React, { useEffect, useRef, useState } from 'react';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { ThemeProvider, useTheme } from '../hooks/ThemeContext';
import { View } from 'react-native';
import { PreferencesProvider } from '../hooks/PreferencesContext';
import { ChatProvider } from '../hooks/ChatContext';
import { ROUTES } from './routes';
import * as Notifications from 'expo-notifications';
import notificationRouting from '../services/notificationRouting';
import ContactsScreen from '../screens/ContactsScreen';
import useChats from '../hooks/useChats';
import routeParams from './routeParams';
const navigationRef = createNavigationContainerRef();
const { resolveNotificationConversation } = notificationRouting;
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  return <PreferencesProvider><ThemeProvider><ChatProvider><ThemeHost /></ChatProvider></ThemeProvider></PreferencesProvider>;
}

function ThemeHost() {
  const { theme } = useTheme();
  const { ready, chats, lastOpenedChatId } = useChats();
  const chatsRef = useRef(chats);
  chatsRef.current = chats;
  const restored = useRef(false);
  const [navigationReady, setNavigationReady] = useState(false);
  const [initialResponse, setInitialResponse] = useState(null);
  const [initialResponseReady, setInitialResponseReady] = useState(false);
  const handledNotificationIds = useRef(new Set());
  const openNotification = (response) => {
    const identifier = response?.notification?.request?.identifier;
    if (identifier && handledNotificationIds.current.has(identifier)) return true;
    const route = resolveNotificationConversation(response, chatsRef.current);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
    if (!route) return false;
    if (identifier) {
      handledNotificationIds.current.add(identifier);
      if (handledNotificationIds.current.size > 100) handledNotificationIds.current.delete(handledNotificationIds.current.values().next().value);
    }
    const current = navigationRef.getCurrentRoute();
    if (current?.name !== ROUTES.CONVERSATION || current.params?.chatId !== route.chatId) navigationRef.navigate(ROUTES.CONVERSATION, route);
    return true;
  };
  useEffect(() => {
    let active = true;
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (active) { setInitialResponse(response); setInitialResponseReady(true); }
    }).catch(() => { if (active) setInitialResponseReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(openNotification);
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!ready || !navigationReady || !initialResponseReady || !navigationRef.isReady() || restored.current) return;
    restored.current = true;
    if (initialResponse && openNotification(initialResponse)) return;
    const chat = routeParams.findConversation({ chatId: lastOpenedChatId }, chats);
    if (chat) navigationRef.navigate(ROUTES.CONVERSATION, { chatId: chat.id, name: chat.name });
  }, [ready, chats, lastOpenedChatId, navigationReady, initialResponseReady]);
  return <View style={{ flex: 1, backgroundColor: theme === 'dark' ? '#11121A' : '#F6F7FB' }}><NavigationContainer ref={navigationRef} onReady={() => setNavigationReady(true)}><Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name={ROUTES.CHATS} component={ChatListScreen}/><Stack.Screen name={ROUTES.CONTACTS} component={ContactsScreen}/><Stack.Screen name={ROUTES.CONVERSATION} component={ChatScreen}/><Stack.Screen name={ROUTES.PROFILE} component={ProfileScreen}/><Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen}/></Stack.Navigator></NavigationContainer></View>;
}
