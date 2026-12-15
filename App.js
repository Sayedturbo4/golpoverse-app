import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
// Load ONLY the SemiBold file directly — importing from the package
// index would bundle all 9 Noto Serif Bengali weights (~2.2 MB).
import NotoSerifBengali_600SemiBold from '@expo-google-fonts/noto-serif-bengali/600SemiBold/NotoSerifBengali_600SemiBold.ttf';
import { AppProvider, useApp } from './src/context/AppContext';
import { navigationRef } from './src/utils/navRef';
import NightScene from './src/components/NightScene';
import Drawer from './src/components/Drawer';
import { HomeIcon, BookIcon, CrownIcon } from './src/components/Icon';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import StoryDetailScreen from './src/screens/StoryDetailScreen';
import ReaderScreen from './src/screens/ReaderScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import BadgesScreen from './src/screens/BadgesScreen';
import CoinHistoryScreen from './src/screens/CoinHistoryScreen';
import WalletScreen from './src/screens/WalletScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Transparent nav theme: the NightScene SVG sits behind the whole
// navigator in Dark theme, so screens must not paint an opaque
// background. In Light theme the root view paints the light background.
const NavTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' },
};

// Bottom nav: Home / Library / Premium only. The demo shows the tab bar
// on EVERY screen except Login / Signup / Forgot / Reader, so the bar is
// a global overlay here (not the tab navigator's own bar): it stays
// visible on StoryDetail, Profile, Settings, Wallet, Coin History and
// Badges, and the highlight follows the last tab visited.
// Icons are real SVG vectors (demo spec), never emoji.
const TABS = [
  { name: 'Home', Icon: HomeIcon, labelKey: 'tabHome' },
  { name: 'Library', Icon: BookIcon, labelKey: 'tabLibrary' },
  { name: 'Premium', Icon: CrownIcon, labelKey: 'tabPremium' },
];

const TAB_NAMES = TABS.map((tb) => tb.name);

function GlobalTabBar({ routeName, lastTab }) {
  const { t, theme } = useApp();
  const insets = useSafeAreaInsets();
  const active = TAB_NAMES.includes(routeName) ? routeName : lastTab;
  return (
    <View
      style={[
        styles.tabBar,
        { bottom: Math.max(16, insets.bottom + 8), backgroundColor: theme.tabBar, borderColor: theme.rim },
      ]}
    >
      {TABS.map((tab) => {
        const focused = active === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={[
              styles.tabPill,
              focused && { backgroundColor: theme.pillActive, borderColor: theme.pillBorder, borderWidth: 1 },
            ]}
            activeOpacity={0.85}
            // Build #11 fix: navigate through the 'Main' stack screen —
            // Home/Library/Premium live inside the MainTabs tab navigator,
            // so a bare navigate(tab.name) does nothing from stack
            // screens (Profile, Settings, ...). This works from everywhere.
            onPress={() => navigationRef.navigate('Main', { screen: tab.name })}
          >
            <tab.Icon size={21} color={focused ? theme.text : theme.textMuted} />
            <Text style={[styles.tabLabel, { color: focused ? theme.text : theme.textMuted }]}>{t(tab.labelKey)}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={() => null}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Premium" component={PremiumScreen} />
    </Tab.Navigator>
  );
}

// Global toast: one dark-glass pill above the tab bar (or above the
// reader tools on the Reader screen, so it never covers the buttons).
function Toast({ bottom }) {
  const { toast, theme } = useApp();
  if (!toast) return null;
  return (
    <View style={[styles.toastWrap, { bottom }]} pointerEvents="none">
      <View
        key={toast.key}
        style={[
          styles.toast,
          {
            backgroundColor: theme.toastBg,
            borderColor: theme.toastBorder,
          },
        ]}
      >
        <Text style={styles.toastText}>{toast.msg}</Text>
      </View>
    </View>
  );
}

function Root() {
  const { user, loaded, theme } = useApp();
  if (!loaded) return <View style={[styles.loading, { backgroundColor: theme.bgDeep }]}><Text style={{ color: theme.text }}>Golpoverse…</Text></View>;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', cardStyle: { backgroundColor: 'transparent' } }}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="StoryDetail" component={StoryDetailScreen} />
          <Stack.Screen name="Reader" component={ReaderScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="Badges" component={BadgesScreen} />
          <Stack.Screen name="CoinHistory" component={CoinHistoryScreen} />
          <Stack.Screen name="Wallet" component={WalletScreen} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} />
      )}
    </Stack.Navigator>
  );
}

// Tab bar is hidden on Auth (login/signup/forgot) and Reader only.
const NO_TAB_ROUTES = ['Auth', 'Reader'];

function AppShell() {
  const { user, theme, settings, setPendingResetCode, showToast, t } = useApp();
  const [routeName, setRouteName] = useState('Home');
  const [lastTab, setLastTab] = useState('Home');
  // Night scene only in the Green (night-green) theme — White and the
  // fully-dark theme have their own plain backgrounds.
  const showNight = settings.appTheme === 'green';

  // Password-reset deep link: golpoverse://reset?mode=resetPassword&oobCode=…
  // Firebase Console → Authentication → Templates → Password reset →
  // Action URL must be `golpoverse://reset` for the in-app step 3;
  // otherwise the email link opens the Firebase-hosted page (also works).
  useEffect(() => {
    const handle = (event) => {
      const url = event?.url || '';
      if (!url.startsWith('golpoverse://reset')) return;
      const m = /[?&]oobCode=([^&]+)/.exec(url);
      if (m) {
        setPendingResetCode(decodeURIComponent(m[1]));
        showToast(t('resetLinkOpened'));
      }
    };
    Linking.getInitialURL().then((url) => { if (url) handle({ url }); }).catch(() => {});
    const sub = Linking.addEventListener('url', handle);
    return () => sub.remove();
  }, []);

  const toastBottom = routeName === 'Reader' ? 150 : 96;
  const showTabs = !!user && !NO_TAB_ROUTES.includes(routeName);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bgDeep }}>
      {showNight ? <NightScene /> : null}
      <NavigationContainer
        ref={navigationRef}
        theme={NavTheme}
        onStateChange={() => {
          const r = navigationRef.getCurrentRoute();
          if (r?.name) {
            setRouteName(r.name);
            if (TAB_NAMES.includes(r.name)) setLastTab(r.name);
          }
        }}
      >
        <Root />
      </NavigationContainer>
      <Drawer />
      {showTabs ? <GlobalTabBar routeName={routeName} lastTab={lastTab} /> : null}
      <Toast bottom={toastBottom} />
    </View>
  );
}

export default function App() {
  // Demo serif (Noto Serif Bengali) for story titles; the app renders
  // once it is loaded so titles never flash in the fallback font.
  const [fontsLoaded] = useFonts({ NotoSerifBengali_600SemiBold });
  if (!fontsLoaded) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0D2B1A' }}>
            <Text style={{ color: '#FFFFFF' }}>Golpoverse…</Text>
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style="auto" />
          <AppShell />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 64,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 50,
  },
  tabPill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: 999, minHeight: 52 },
  tabLabel: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  toastWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 70 },
  toast: {
    maxWidth: '88%',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toastText: { color: '#F4F8F4', fontWeight: '700', fontSize: 14, textAlign: 'center' },
});
