import React from 'react';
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
              tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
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
