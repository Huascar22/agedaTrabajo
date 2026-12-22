import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Chip, Field, Label, Sheet, common } from '../components/UI';
import { MonthCalendar } from '../components/MonthCalendar';
import { useApp } from '../data/AppContext';
import { colors } from '../theme';
import { formatLong, formatShort, rangeDates, todayISO } from '../utils/dates';
import { dayStatus, isFreeForRange, nextAvailableStart } from '../utils/availability';

export function JobFormModal({
  visible, onClose, initialDate,
}: { visible: boolean; onClose: () => void; initialDate?: string }) {
  return (
    <Sheet visible={visible} title="Nuevo trabajo" onClose={onClose}>
      {/* Se monta solo al abrir, así el formulario siempre empieza limpio. */}
      {visible && <JobForm onClose={onClose} initialDate={initialDate} />}
    </Sheet>
  );
}

function JobForm({ onClose, initialDate }: { onClose: () => void; initialDate?: string }) {
  const { categories, employees, jobs, addJob } = useApp();
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [days, setDays] = useState(1);
  const [startDate, setStartDate] = useState(initialDate ?? todayISO());
  const [employeeId, setEmployeeId] = useState<string | null>(null);

  const range = rangeDates(startDate, days);
  const selectedFree = employeeId ? isFreeForRange(employeeId, startDate, days, jobs) : true;
  const canSave = title.trim().length > 0 && selectedFree;

  const save = () => {
    addJob({ title: title.trim(), client: client.trim(), categoryId, days, startDate, employeeId });
    onClose();
  };

  return (
    <>
      <Field label="Trabajo" value={title} onChangeText={setTitle} placeholder="Ej. Instalar lavamanos" />
      <Field label="Cliente" value={client} onChangeText={setClient} placeholder="Nombre del cliente" />

      <Label>Categoría</Label>
      <View style={[common.wrap, { marginBottom: 14 }]}>
        {categories.map((c) => (
          <Chip key={c.id} label={c.name} color={c.color} selected={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
        ))}
      </View>

      <Label>Tiempo estimado</Label>
      <View style={[common.row, { marginBottom: 14, gap: 16 }]}>
        <Pressable onPress={() => setDays(Math.max(1, days - 1))} style={stepper}><Text style={stepText}>−</Text></Pressable>
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>{days} {days === 1 ? 'día' : 'días'}</Text>
        <Pressable onPress={() => setDays(Math.min(60, days + 1))} style={stepper}><Text style={stepText}>+</Text></Pressable>
      </View>

      <Label>Fecha de inicio</Label>
      <MonthCalendar
        selected={startDate}
        onSelect={setStartDate}
        highlight={range}
        getStyle={(iso) => {
          const st = dayStatus(iso, employees, jobs, employeeId);
          return st === 'free' ? { bg: colors.freeBg, fg: colors.free }
            : st === 'busy' ? { bg: colors.busyBg, fg: colors.busy }
            : { bg: colors.partialBg, fg: colors.partial };
        }}
      />
      <Text style={{ color: colors.muted, marginTop: 8, marginBottom: 14 }}>
        Ocupará del {formatShort(range[0])} al {formatShort(range[range.length - 1])}.
      </Text>

      <Label>Asignar a</Label>
      <View style={common.wrap}>
        <Chip label="Sin asignar" selected={employeeId === null} onPress={() => setEmployeeId(null)} />
        {employees.map((e) => {
          const free = isFreeForRange(e.id, startDate, days, jobs);
          return (
            <Chip
              key={e.id}
              label={e.name}
              color={e.color}
              selected={employeeId === e.id}
              hint={free ? undefined : 'Ocupado'}
              onPress={() => setEmployeeId(e.id)}
            />
          );
        })}
      </View>

      {employeeId && !selectedFree ? (
        <Text style={{ color: colors.busy, marginTop: 10 }}>
          Este empleado está ocupado en esas fechas. Próxima fecha libre:{' '}
          <Text
            style={{ fontWeight: '800', textDecorationLine: 'underline' }}
            onPress={() => setStartDate(nextAvailableStart(employeeId, startDate, days, jobs))}
          >
            {formatLong(nextAvailableStart(employeeId, startDate, days, jobs))}
          </Text>
        </Text>
      ) : null}

      <View style={{ marginTop: 22 }}>
        <Button label="Guardar trabajo" onPress={save} disabled={!canSave} />
      </View>
    </>
  );
}

const stepper = {
  width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primaryLight,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};
const stepText = { fontSize: 24, color: colors.primary, fontWeight: '700' as const };
