import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext';
import { COLORS } from './src/utils/theme';
import NightScene from './src/components/NightScene';
import { HomeIcon, BookIcon, CrownIcon } from './src/components/Icon';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import StoryDetailScreen from './src/screens/StoryDetailScreen';
import ReaderScreen from './src/screens/ReaderScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Transparent nav theme: the NightScene SVG sits behind the whole
// navigator, so screens must not paint an opaque background.
const NavTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' },
};

// Bottom nav: Home / Library / Premium only.
// NOTE: do NOT use the built-in tabBarIcon slot for icon+label —
// bottom-tabs renders icons inside a fixed 31x28 box (TabBarIcon.js),
// which made the whole bar render empty on the phone. This custom tabBar
// renders the three buttons directly, so icons + labels always show.
// Icons are real SVG vectors (demo spec), never emoji.
const TABS = [
  { name: 'Home', Icon: HomeIcon, labelKey: 'tabHome' },
  { name: 'Library', Icon: BookIcon, labelKey: 'tabLibrary' },
  { name: 'Premium', Icon: CrownIcon, labelKey: 'tabPremium' },
];

function MainTabBar({ state, navigation }) {
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { bottom: Math.max(16, insets.bottom + 8) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const tab = TABS.find((tb) => tb.name === route.name) || TABS[0];
        return (
          <TouchableOpacity
            key={route.key}
            style={[styles.tabPill, focused && styles.tabPillActive]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate(route.name)}
          >
            <tab.Icon size={22} color={focused ? '#FFFFFF' : 'rgba(238,245,233,0.72)'} />
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{t(tab.labelKey)}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <MainTabBar {...props} />}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Premium" component={PremiumScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, loaded } = useApp();
  if (!loaded) return <View style={styles.loading}><Text style={{ color: COLORS.text }}>Golpoverse…</Text></View>;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', cardStyle: { backgroundColor: 'transparent' } }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="StoryDetail" component={StoryDetailScreen} />
          <Stack.Screen name="Reader" component={ReaderScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style="light" />
          <View style={{ flex: 1 }}>
            {/* Demo night scene — fixed behind every screen */}
            <NightScene />
            <NavigationContainer theme={NavTheme}>
              <Root />
            </NavigationContainer>
          </View>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 68,
    borderRadius: 999,
    backgroundColor: 'rgba(13,43,26,0.55)',
    borderWidth: 1,
    borderColor: COLORS.rim,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 8,
  },
  tabPill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: 999 },
  tabPillActive: { backgroundColor: COLORS.pillActive },
  tabLabel: { fontSize: 11, color: 'rgba(238,245,233,0.72)', fontWeight: '700', marginTop: 1 },
  tabLabelActive: { color: COLORS.text },
});
