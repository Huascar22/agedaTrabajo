import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY as string;

// Sin login en esta fase: no se guarda sesión.
export const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export type TrabajoRow = {
  id: string;
  titulo: string;
  cliente: string;
  categoria: string;
  dias: number;
  fecha_inicio: string;
  empleado: string | null;
};
