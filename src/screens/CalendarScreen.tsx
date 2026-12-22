import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Chip, Empty, common } from '../components/UI';
import { MonthCalendar } from '../components/MonthCalendar';
import { WeatherStrip } from '../components/WeatherStrip';
import { useApp } from '../data/AppContext';
import { colors } from '../theme';
import { formatLong, todayISO } from '../utils/dates';
import { dayStatus, freeEmployeesOn, jobsOn } from '../utils/availability';
import { JobFormModal } from './JobFormModal';

export function CalendarScreen() {
  const { employees, jobs, categories } = useApp();
  const [filter, setFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState(todayISO());
  const [showForm, setShowForm] = useState(false);

  const dayJobs = jobsOn(selected, jobs).filter((j) => !filter || j.employeeId === filter);
  const free = freeEmployeesOn(selected, employees, jobs);
  const status = dayStatus(selected, employees, jobs, filter);

  const statusText =
    status === 'free' ? 'Disponible' : status === 'busy' ? 'Bloqueado' : 'Disponibilidad parcial';
  const statusColor = status === 'free' ? colors.free : status === 'busy' ? colors.busy : colors.partial;
  const statusBg = status === 'free' ? colors.freeBg : status === 'busy' ? colors.busyBg : colors.partialBg;

  return (
    <View style={common.screen}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <Text style={common.title}>Disponibilidad</Text>

        <Text style={common.section}>Ver calendario de</Text>
        <View style={common.wrap}>
          <Chip label="Todos" selected={filter === null} onPress={() => setFilter(null)} />
          {employees.map((e) => (
            <Chip key={e.id} label={e.name} color={e.color} selected={filter === e.id} onPress={() => setFilter(e.id)} />
          ))}
        </View>

        <View style={{ marginTop: 14 }}>
          <MonthCalendar
            selected={selected}
            onSelect={setSelected}
            getStyle={(iso) => {
              const st = dayStatus(iso, employees, jobs, filter);
              return st === 'free' ? { bg: colors.freeBg, fg: colors.free }
                : st === 'busy' ? { bg: colors.busyBg, fg: colors.busy }
                : { bg: colors.partialBg, fg: colors.partial };
            }}
          />
        </View>

        <View style={[common.row, { gap: 14, marginTop: 10, flexWrap: 'wrap' }]}>
          <Legend color={colors.free} text="Libre" />
          <Legend color={colors.partial} text="Algunos libres" />
          <Legend color={colors.busy} text="Bloqueado" />
        </View>

        <Text style={common.section}>Pronóstico 7 días · Cancún (Open-Meteo)</Text>
        <WeatherStrip selected={selected} onSelect={setSelected} />

        <Text style={common.section}>{formatLong(selected)}</Text>
        <Card>
          <Badge text={statusText} color={statusColor} bg={statusBg} />
          <Text style={{ color: colors.muted, marginTop: 8 }}>
            {free.length === 0
              ? 'No hay empleados libres este día.'
              : `Libres: ${free.map((e) => e.name).join(', ')}`}
          </Text>
        </Card>

        {dayJobs.length === 0 ? (
          <Empty text="No hay trabajos este día." />
        ) : (
          dayJobs.map((j) => {
            const cat = categories.find((c) => c.id === j.categoryId);
            const emp = employees.find((e) => e.id === j.employeeId);
            return (
              <Card key={j.id}>
                <Text style={{ fontWeight: '800', fontSize: 15, color: colors.text }}>{j.title}</Text>
                <Text style={{ color: colors.muted, marginTop: 2 }}>
                  {cat?.name} · {j.days} {j.days === 1 ? 'día' : 'días'} · {emp ? emp.name : 'Sin asignar'}
                </Text>
              </Card>
            );
          })
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
        <Button label="+ Nuevo trabajo" onPress={() => setShowForm(true)} />
      </View>
      <JobFormModal visible={showForm} onClose={() => setShowForm(false)} initialDate={selected} />
    </View>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <View style={common.row}>
      <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: color, marginRight: 6 }} />
      <Text style={{ color: colors.muted, fontSize: 12 }}>{text}</Text>
    </View>
  );
}
