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
import ContactsScreen from '../screens/ContactsScreen';
import useChats from '../hooks/useChats';
import routeParams from './routeParams';
const navigationRef = createNavigationContainerRef();
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  return <PreferencesProvider><ThemeProvider><ChatProvider><ThemeHost /></ChatProvider></ThemeProvider></PreferencesProvider>;
}

function ThemeHost() {
  const { theme } = useTheme();
  const { ready, chats, lastOpenedChatId } = useChats();
  const restored = useRef(false);
  const [navigationReady, setNavigationReady] = useState(false);
  useEffect(() => {
    if (!ready || !navigationReady || !navigationRef.isReady() || restored.current) return;
    restored.current = true;
    const chat = routeParams.findConversation({ chatId: lastOpenedChatId }, chats);
    if (chat) navigationRef.navigate(ROUTES.CONVERSATION, { chatId: chat.id, name: chat.name });
  }, [ready, chats, lastOpenedChatId, navigationReady]);
  return <View style={{ flex: 1, backgroundColor: theme === 'dark' ? '#11121A' : '#F6F7FB' }}><NavigationContainer ref={navigationRef} onReady={() => setNavigationReady(true)}><Stack.Navigator screenOptions={{ headerShown: false }}><Stack.Screen name={ROUTES.CHATS} component={ChatListScreen}/><Stack.Screen name={ROUTES.CONTACTS} component={ContactsScreen}/><Stack.Screen name={ROUTES.CONVERSATION} component={ChatScreen}/><Stack.Screen name={ROUTES.PROFILE} component={ProfileScreen}/><Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen}/></Stack.Navigator></NavigationContainer></View>;
}
