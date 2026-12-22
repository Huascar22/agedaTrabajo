-- Tabla única de la app. Pegar en Supabase > SQL Editor > Run.

create table if not exists public.trabajos (
  id           uuid primary key default gen_random_uuid(),
  titulo       text not null,
  cliente      text not null default '',
  categoria    text not null,
  dias         integer not null check (dias between 1 and 60),
  fecha_inicio date not null,
  empleado     text,                       -- null = sin asignar
  creado_en    timestamptz not null default now()
);

alter table public.trabajos enable row level security;

-- Fase 1 (sin login): la clave publishable puede leer y escribir.
-- Cuando se agregue autenticación, restringir estas políticas.
grant select, insert, update, delete on public.trabajos to anon, authenticated;

drop policy if exists "trabajos_select" on public.trabajos;
drop policy if exists "trabajos_insert" on public.trabajos;
drop policy if exists "trabajos_update" on public.trabajos;
drop policy if exists "trabajos_delete" on public.trabajos;

create policy "trabajos_select" on public.trabajos for select to anon, authenticated using (true);
create policy "trabajos_insert" on public.trabajos for insert to anon, authenticated with check (true);
create policy "trabajos_update" on public.trabajos for update to anon, authenticated using (true) with check (true);
create policy "trabajos_delete" on public.trabajos for delete to anon, authenticated using (true);

-- Datos de ejemplo
insert into public.trabajos (titulo, cliente, categoria, dias, fecha_inicio, empleado) values
  ('Reparar tubería cocina', 'Familia Rosario', 'Plomería',     2, current_date,     'Carlos Pérez'),
  ('Cableado oficina',       'Tienda Central',  'Electricidad', 1, current_date + 1, 'María Gómez'),
  ('Pintar sala',            'Ana Martínez',    'Pintura',      3, current_date + 4, null);
