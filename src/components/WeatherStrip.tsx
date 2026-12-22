import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text } from 'react-native';
import { colors } from '../theme';
import { describeCode, fetchWeather, WeatherDay } from '../lib/weather';
import { fromISO } from '../utils/dates';

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function WeatherStrip({ selected, onSelect }: { selected: string; onSelect: (iso: string) => void }) {
  const [days, setDays] = useState<WeatherDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeather()
      .then(setDays)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ marginVertical: 16 }} color={colors.primary} />;
  if (error) return <Text style={{ color: colors.busy, marginVertical: 8 }}>No se pudo cargar el clima: {error}</Text>;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {days.map((d) => {
        const w = describeCode(d.code);
        const rainy = d.rain >= 50;
        return (
          <Pressable
            key={d.date}
            onPress={() => onSelect(d.date)}
            style={{
              width: 84, alignItems: 'center', padding: 10, borderRadius: 14, borderWidth: 1.5,
              backgroundColor: colors.card,
              borderColor: d.date === selected ? colors.primary : colors.border,
            }}
          >
            <Text style={{ color: colors.muted, fontWeight: '700', fontSize: 12 }}>
              {DAYS[fromISO(d.date).getDay()]} {fromISO(d.date).getDate()}
            </Text>
            <Text style={{ fontSize: 26, marginVertical: 4 }}>{w.icon}</Text>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{d.max}° / {d.min}°</Text>
            <Text style={{ color: rainy ? colors.busy : colors.muted, fontSize: 12, fontWeight: rainy ? '800' : '500' }}>
              💧 {d.rain}%
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
