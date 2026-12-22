import React, { useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider } from './src/data/AppContext';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { JobsScreen } from './src/screens/JobsScreen';
import { EmployeesScreen } from './src/screens/EmployeesScreen';
import { colors } from './src/theme';

const TABS = [
  { key: 'calendar', label: 'Calendario', icon: '📅' },
  { key: 'jobs', label: 'Trabajos', icon: '🛠️' },
  { key: 'employees', label: 'Empleados', icon: '👥' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function App() {
  const [tab, setTab] = useState<TabKey>('calendar');

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <View style={{ flex: 1 }}>
            {tab === 'calendar' && <CalendarScreen />}
            {tab === 'jobs' && <JobsScreen />}
            {tab === 'employees' && <EmployeesScreen />}
          </View>
          <View style={s.tabBar}>
            {TABS.map((t) => (
              <Pressable key={t.key} style={s.tab} onPress={() => setTab(t.key)}>
                <Text style={{ fontSize: 20 }}>{t.icon}</Text>
                <Text style={[s.tabText, tab === t.key && { color: colors.primary }]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  tabBar: { flexDirection: 'row', backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 2 },
});
