import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Chip, Empty, Label, common } from '../components/UI';
import { useApp } from '../data/AppContext';
import { colors } from '../theme';
import { formatShort, rangeDates } from '../utils/dates';
import { isFreeForRange } from '../utils/availability';
import { JobFormModal } from './JobFormModal';

export function JobsScreen() {
  const { jobs, categories, employees, assignJob, deleteJob, loading, error, refresh } = useApp();
  const [catFilter, setCatFilter] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const list = jobs
    .filter((j) => !catFilter || j.categoryId === catFilter)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const confirmDelete = (id: string) =>
    Alert.alert('Eliminar trabajo', '¿Seguro que quieres eliminarlo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteJob(id) },
    ]);

  return (
    <View style={common.screen}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <Text style={common.title}>Trabajos</Text>

        <View style={{ marginTop: 10 }}>
          <Card>
            <Badge
              text={error ? 'Error de conexión' : loading ? 'Cargando…' : 'Conectado a Supabase'}
              color={error ? colors.busy : loading ? colors.partial : colors.free}
              bg={error ? colors.busyBg : loading ? colors.partialBg : colors.freeBg}
            />
            <Text style={{ color: colors.muted, marginTop: 8 }}>
              {error ?? `Tabla "trabajos": ${jobs.length} ${jobs.length === 1 ? 'registro' : 'registros'}`}
            </Text>
            <View style={{ marginTop: 8, alignItems: 'flex-start' }}>
              <Button label="Actualizar" variant="ghost" onPress={refresh} />
            </View>
          </Card>
        </View>

        <Text style={common.section}>Categoría</Text>
        <View style={common.wrap}>
          <Chip label="Todas" selected={catFilter === null} onPress={() => setCatFilter(null)} />
          {categories.map((c) => (
            <Chip key={c.id} label={c.name} color={c.color} selected={catFilter === c.id} onPress={() => setCatFilter(c.id)} />
          ))}
        </View>

        <View style={{ height: 14 }} />
        {list.length === 0 && <Empty text="No hay trabajos en esta categoría." />}
        {list.map((j) => {
          const cat = categories.find((c) => c.id === j.categoryId);
          const dates = rangeDates(j.startDate, j.days);
          return (
            <Card key={j.id}>
              <View style={[common.row, { justifyContent: 'space-between' }]}>
                <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, flex: 1 }}>{j.title}</Text>
                <View style={{ backgroundColor: cat?.color, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{cat?.name}</Text>
                </View>
              </View>
              {j.client ? <Text style={{ color: colors.muted, marginTop: 2 }}>Cliente: {j.client}</Text> : null}
              <Text style={{ color: colors.text, marginTop: 6 }}>
                {formatShort(dates[0])} → {formatShort(dates[dates.length - 1])} ({j.days} {j.days === 1 ? 'día' : 'días'})
              </Text>

              <View style={{ marginTop: 10 }}>
                <Label>Asignado a</Label>
                <View style={common.wrap}>
                  <Chip label="Sin asignar" selected={j.employeeId === null} onPress={() => assignJob(j.id, null)} />
                  {employees.map((e) => {
                    const free = j.employeeId === e.id || isFreeForRange(e.id, j.startDate, j.days, jobs, j.id);
                    return (
                      <Chip
                        key={e.id}
                        label={e.name}
                        color={e.color}
                        selected={j.employeeId === e.id}
                        disabled={!free}
                        hint={free ? undefined : 'Ocupado'}
                        onPress={() => assignJob(j.id, e.id)}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={{ marginTop: 10, alignItems: 'flex-start' }}>
                <Button label="Eliminar" variant="danger" onPress={() => confirmDelete(j.id)} />
              </View>
            </Card>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
        <Button label="+ Nuevo trabajo" onPress={() => setShowForm(true)} />
      </View>
      <JobFormModal visible={showForm} onClose={() => setShowForm(false)} />
    </View>
  );
}
