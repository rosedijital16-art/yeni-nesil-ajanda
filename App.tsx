import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StoreProvider } from './src/store';
import { colors } from './src/theme';
import type { IconName } from './src/components/ui';
import TodayScreen from './src/screens/TodayScreen';
import CycleScreen from './src/screens/CycleScreen';
import FinanceScreen from './src/screens/FinanceScreen';
import MarketScreen from './src/screens/MarketScreen';
import RoutineScreen from './src/screens/RoutineScreen';

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.surface, primary: colors.accent, text: colors.ink, border: colors.line },
};

const icons: Record<string, [IconName, IconName]> = {
  Bugün: ['today', 'today-outline'],
  Döngü: ['flower', 'flower-outline'],
  Finans: ['wallet', 'wallet-outline'],
  Market: ['cart', 'cart-outline'],
  Rutin: ['sparkles', 'sparkles-outline'],
};

export default function App() {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const doc = (globalThis as any).document;
    if (!doc?.head) return;

    const styleId = 'nl-overlay-override';
    let style = doc.getElementById(styleId);
    if (!style) {
      style = doc.createElement('style');
      style.id = styleId;
      style.textContent = `
        #nl-badge-frame, #nl-hud-frame {
          position: fixed !important;
          bottom: auto !important;
          top: 8px !important;
          right: 8px !important;
          z-index: 999999 !important;
        }
        body > div[data-netlify-site-id],
        iframe[title="Netlify Drawer"] {
          position: fixed !important;
          bottom: auto !important;
          top: 0 !important;
          z-index: 999999 !important;
        }
      `;
      doc.head.appendChild(style);
    }

    const reposition = () => {
      const badge = doc.getElementById('nl-badge-frame') || doc.getElementById('nl-hud-frame');
      if (badge) {
        badge.style.setProperty('position', 'fixed', 'important');
        badge.style.setProperty('bottom', 'auto', 'important');
        badge.style.setProperty('top', '8px', 'important');
        badge.style.setProperty('right', '8px', 'important');
        badge.style.setProperty('z-index', '999999', 'important');
      }
      const cdp = doc.querySelector('body > div[data-netlify-site-id]');
      if (cdp) {
        cdp.style.setProperty('position', 'fixed', 'important');
        cdp.style.setProperty('bottom', 'auto', 'important');
        cdp.style.setProperty('top', '0px', 'important');
        cdp.style.setProperty('z-index', '999999', 'important');
      }
      const drawer = doc.querySelector('iframe[title="Netlify Drawer"]');
      if (drawer) {
        drawer.style.setProperty('bottom', 'auto', 'important');
        drawer.style.setProperty('top', '0px', 'important');
      }
    };

    reposition();
    const interval = setInterval(reposition, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarActiveTintColor: route.name === 'Döngü' ? colors.rose : colors.accent,
              tabBarInactiveTintColor: colors.muted,
              tabBarStyle: {
                backgroundColor: colors.surface,
                borderTopColor: colors.line,
                height: Platform.OS === 'web' ? 62 : undefined,
                paddingBottom: Platform.OS === 'web' ? 8 : undefined,
                paddingTop: Platform.OS === 'web' ? 6 : undefined,
              },
              tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
              tabBarIcon: ({ focused, color }) => <Ionicons name={icons[route.name][focused ? 0 : 1]} size={24} color={color} />,
            })}
          >
            <Tab.Screen name="Bugün" component={TodayScreen} />
            <Tab.Screen name="Döngü" component={CycleScreen} />
            <Tab.Screen name="Finans" component={FinanceScreen} />
            <Tab.Screen name="Market" component={MarketScreen} />
            <Tab.Screen name="Rutin" component={RoutineScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
