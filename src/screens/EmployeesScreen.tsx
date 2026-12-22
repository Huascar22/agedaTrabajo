import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Empty, Field, Sheet, common } from '../components/UI';
import { useApp } from '../data/AppContext';
import { colors } from '../theme';
import { todayISO } from '../utils/dates';
import { blockedDatesFor, isEmployeeFree } from '../utils/availability';

export function EmployeesScreen() {
  const { employees, jobs, addEmployee, deleteEmployee } = useApp();
  const [show, setShow] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const today = todayISO();

  const save = () => {
    addEmployee(name.trim(), role.trim());
    setName(''); setRole(''); setShow(false);
  };

  const confirmDelete = (id: string, n: string) =>
    Alert.alert('Eliminar empleado', `${n} quedará fuera y sus trabajos pasarán a "Sin asignar".`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteEmployee(id) },
    ]);

  return (
    <View style={common.screen}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <Text style={common.title}>Empleados</Text>
        <View style={{ height: 12 }} />
        {employees.length === 0 && <Empty text="Aún no hay empleados." />}
        {employees.map((e) => {
          const freeToday = isEmployeeFree(e.id, today, jobs);
          const upcoming = [...blockedDatesFor(e.id, jobs)].filter((d) => d >= today).length;
          const count = jobs.filter((j) => j.employeeId === e.id).length;
          return (
            <Card key={e.id}>
              <View style={common.row}>
                <View style={{
                  width: 46, height: 46, borderRadius: 23, backgroundColor: e.color,
                  alignItems: 'center', justifyContent: 'center', marginRight: 12,
                }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>{e.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text }}>{e.name}</Text>
                  <Text style={{ color: colors.muted }}>{e.role || 'Sin cargo'}</Text>
                </View>
                <Badge
                  text={freeToday ? 'Libre hoy' : 'Ocupado hoy'}
                  color={freeToday ? colors.free : colors.busy}
                  bg={freeToday ? colors.freeBg : colors.busyBg}
                />
              </View>
              <Text style={{ color: colors.muted, marginTop: 10 }}>
                {count} {count === 1 ? 'trabajo' : 'trabajos'} · {upcoming} {upcoming === 1 ? 'día bloqueado' : 'días bloqueados'} desde hoy
              </Text>
              <View style={{ marginTop: 10, alignItems: 'flex-start' }}>
                <Button label="Eliminar" variant="danger" onPress={() => confirmDelete(e.id, e.name)} />
              </View>
            </Card>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
        <Button label="+ Nuevo empleado" onPress={() => setShow(true)} />
      </View>

      <Sheet visible={show} title="Nuevo empleado" onClose={() => setShow(false)}>
        <Field label="Nombre" value={name} onChangeText={setName} placeholder="Nombre completo" />
        <Field label="Cargo / especialidad" value={role} onChangeText={setRole} placeholder="Ej. Plomero" />
        <Button label="Guardar empleado" onPress={save} disabled={name.trim().length === 0} />
      </Sheet>
    </View>
  );
}
