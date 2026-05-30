import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text, View } from 'react-native';

import DashboardScreen from '../screens/DashboardScreen';
import ScanningScreen  from '../screens/ScanningScreen';
import MapScreen       from '../screens/MapScreen';
import ReportScreen    from '../screens/ReportScreen';
import ProfileScreen   from '../screens/ProfileScreen';
import HistoryScreen   from '../screens/HistoryScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icon}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: '#1e293b', borderTopColor: '#334155', height: 60, paddingBottom: 8 },
        tabBarActiveTintColor: '#10b981',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Home" component={DashboardScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} />, tabBarLabel: 'Home' }} />
      <Tab.Screen name="Scanning" component={ScanningScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📡" focused={focused} />, tabBarLabel: 'Scan' }} />
      <Tab.Screen name="Map" component={MapScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🗺️" focused={focused} />, tabBarLabel: 'Map' }} />
      <Tab.Screen name="Report" component={ReportScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📍" focused={focused} />, tabBarLabel: 'Report' }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="👤" focused={focused} />, tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

function PlaceholderScreen(icon: string, title: string) {
  return function PlaceholderComp() {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' }}>
        <Text style={{ fontSize: 48, marginBottom: 12 }}>{icon}</Text>
        <Text style={{ fontSize: 20, fontWeight: '700', color: '#f1f5f9' }}>{title}</Text>
        <Text style={{ fontSize: 13, color: '#64748b', marginTop: 8 }}>Coming soon in full build</Text>
      </View>
    );
  };
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="History" component={HistoryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
