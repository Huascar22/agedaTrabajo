import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { Category, Employee, Job } from '../types';
import { palette } from '../theme';
import { supabase, TrabajoRow } from '../lib/supabase';

type AppState = {
  categories: Category[];
  employees: Employee[];
  jobs: Job[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addJob: (j: Omit<Job, 'id'>) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  assignJob: (jobId: string, employeeId: string | null) => Promise<void>;
  addEmployee: (name: string, role: string) => void;
  deleteEmployee: (id: string) => Promise<void>;
  addCategory: (name: string) => void;
};

const Ctx = createContext<AppState | null>(null);

// En la tabla `trabajos` la categoría y el empleado se guardan como texto,
// así que el "id" de cada uno es su nombre.
const BASE_CATEGORIES: Category[] = [
  { id: 'Plomería', name: 'Plomería', color: '#0EA5C6' },
  { id: 'Electricidad', name: 'Electricidad', color: '#F2A93B' },
  { id: 'Pintura', name: 'Pintura', color: '#D6409F' },
  { id: 'Carpintería', name: 'Carpintería', color: '#8E4EC6' },
];

const toJob = (r: TrabajoRow): Job => ({
  id: r.id,
  title: r.titulo,
  client: r.cliente,
  categoryId: r.categoria,
  days: r.dias,
  startDate: r.fecha_inicio,
  employeeId: r.empleado,
});

async function fetchJobs() {
  const { data, error } = await supabase
    .from('trabajos')
    .select('*')
    .order('fecha_inicio', { ascending: true });
  return { data: data as TrabajoRow[] | null, error };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [extraEmployees, setExtraEmployees] = useState<{ name: string; role: string }[]>([]);
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyResult = useCallback((data: TrabajoRow[] | null, err: { message: string } | null) => {
    if (err) setError(err.message);
    else {
      setError(null);
      setJobs((data ?? []).map(toJob));
    }
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await fetchJobs();
    applyResult(data, err);
  }, [applyResult]);

  // Carga inicial (loading arranca en true).
  useEffect(() => {
    let active = true;
    fetchJobs().then(({ data, error: err }) => {
      if (active) applyResult(data, err);
    });
    return () => { active = false; };
  }, [applyResult]);
  const categories = useMemo<Category[]>(() => {
    const names = new Set(BASE_CATEGORIES.map((c) => c.id));
    const list = [...BASE_CATEGORIES];
    [...extraCategories, ...jobs.map((j) => j.categoryId)].forEach((n) => {
      if (!names.has(n)) {
        names.add(n);
        list.push({ id: n, name: n, color: palette[list.length % palette.length] });
      }
    });
    return list;
  }, [jobs, extraCategories]);

  const employees = useMemo<Employee[]>(() => {
    const roles = new Map(extraEmployees.map((e) => [e.name, e.role]));
    const names = [...new Set([...jobs.map((j) => j.employeeId).filter(Boolean) as string[], ...extraEmployees.map((e) => e.name)])];
    return names.map((n, i) => ({ id: n, name: n, role: roles.get(n) ?? '', color: palette[i % palette.length] }));
  }, [jobs, extraEmployees]);

  const fail = (message: string) => setError(message);

  const value: AppState = {
    categories, employees, jobs, loading, error, refresh,

    addJob: async (j) => {
      const { data, error: err } = await supabase
        .from('trabajos')
        .insert({
          titulo: j.title, cliente: j.client, categoria: j.categoryId,
          dias: j.days, fecha_inicio: j.startDate, empleado: j.employeeId,
        })
        .select()
        .single();
      if (err) return fail(err.message);
      setError(null);
      setJobs((p) => [...p, toJob(data as TrabajoRow)]);
    },

    deleteJob: async (id) => {
      const { error: err } = await supabase.from('trabajos').delete().eq('id', id);
      if (err) return fail(err.message);
      setJobs((p) => p.filter((j) => j.id !== id));
    },

    assignJob: async (jobId, employeeId) => {
      const { error: err } = await supabase.from('trabajos').update({ empleado: employeeId }).eq('id', jobId);
      if (err) return fail(err.message);
      setJobs((p) => p.map((j) => (j.id === jobId ? { ...j, employeeId } : j)));
    },

    addEmployee: (name, role) =>
      setExtraEmployees((p) => (p.some((e) => e.name === name) ? p : [...p, { name, role }])),

    deleteEmployee: async (id) => {
      const { error: err } = await supabase.from('trabajos').update({ empleado: null }).eq('empleado', id);
      if (err) return fail(err.message);
      setExtraEmployees((p) => p.filter((e) => e.name !== id));
      setJobs((p) => p.map((j) => (j.employeeId === id ? { ...j, employeeId: null } : j)));
    },

    addCategory: (name) => setExtraCategories((p) => [...p, name]),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp debe usarse dentro de AppProvider');
  return v;
}
