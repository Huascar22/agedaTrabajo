import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { MONTHS, WEEKDAYS, fromISO, monthCells, todayISO } from '../utils/dates';

type Props = {
  selected?: string;
  onSelect: (iso: string) => void;
  /** Color de fondo/borde por fecha. Si no se define, se ve neutro. */
  getStyle?: (iso: string) => { bg: string; fg: string } | undefined;
  /** Fechas que se resaltan como rango seleccionado */
  highlight?: string[];
};

export function MonthCalendar({ selected, onSelect, getStyle, highlight = [] }: Props) {
  const base = fromISO(selected ?? todayISO());
  const [year, setYear] = useState(base.getFullYear());
  const [month, setMonth] = useState(base.getMonth());
  const today = todayISO();

  const move = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  return (
    <View style={s.wrap}>
      <View style={s.header}>
        <Pressable onPress={() => move(-1)} hitSlop={10}><Text style={s.arrow}>‹</Text></Pressable>
        <Text style={s.month}>{MONTHS[month]} {year}</Text>
        <Pressable onPress={() => move(1)} hitSlop={10}><Text style={s.arrow}>›</Text></Pressable>
      </View>
      <View style={s.week}>
        {WEEKDAYS.map((w, i) => <Text key={i} style={s.weekday}>{w}</Text>)}
      </View>
      <View style={s.grid}>
        {monthCells(year, month).map((iso, i) => {
          if (!iso) return <View key={i} style={s.cell} />;
          const st = getStyle?.(iso);
          const isSel = iso === selected;
          const inRange = highlight.includes(iso);
          return (
            <Pressable key={i} style={s.cell} onPress={() => onSelect(iso)}>
              <View
                style={[
                  s.day,
                  st && { backgroundColor: st.bg },
                  inRange && { borderColor: colors.primary, borderWidth: 2 },
                  isSel && { borderColor: colors.text, borderWidth: 2 },
                ]}
              >
                <Text style={[s.dayText, st && { color: st.fg }, iso === today && { textDecorationLine: 'underline' }]}>
                  {fromISO(iso).getDate()}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: colors.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.border },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  month: { fontSize: 16, fontWeight: '800', color: colors.text },
  arrow: { fontSize: 30, color: colors.primary, paddingHorizontal: 10, lineHeight: 32 },
  week: { flexDirection: 'row' },
  weekday: { width: '14.285%', textAlign: 'center', color: colors.muted, fontWeight: '700', fontSize: 12, marginBottom: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', aspectRatio: 1, padding: 2 },
  day: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  dayText: { fontWeight: '700', color: colors.text },
});
