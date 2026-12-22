import { Employee, Job } from '../types';
import { rangeDates } from './dates';

/** Fechas bloqueadas de un empleado (según sus trabajos asignados). */
export function blockedDatesFor(employeeId: string, jobs: Job[]): Set<string> {
  const set = new Set<string>();
  jobs
    .filter((j) => j.employeeId === employeeId)
    .forEach((j) => rangeDates(j.startDate, j.days).forEach((d) => set.add(d)));
  return set;
}

export function isEmployeeFree(employeeId: string, date: string, jobs: Job[]): boolean {
  return !blockedDatesFor(employeeId, jobs).has(date);
}

/** ¿Está libre el empleado durante todo el rango del trabajo? */
export function isFreeForRange(
  employeeId: string,
  startDate: string,
  days: number,
  jobs: Job[],
  ignoreJobId?: string,
): boolean {
  const others = jobs.filter((j) => j.id !== ignoreJobId);
  const blocked = blockedDatesFor(employeeId, others);
  return rangeDates(startDate, days).every((d) => !blocked.has(d));
}

export function freeEmployeesOn(date: string, employees: Employee[], jobs: Job[]): Employee[] {
  return employees.filter((e) => isEmployeeFree(e.id, date, jobs));
}

export function jobsOn(date: string, jobs: Job[]): Job[] {
  return jobs.filter((j) => rangeDates(j.startDate, j.days).includes(date));
}

export type DayStatus = 'free' | 'partial' | 'busy';

/** Estado del día. Con empleado seleccionado: libre u ocupado. Sin él: según cuántos están libres. */
export function dayStatus(
  date: string,
  employees: Employee[],
  jobs: Job[],
  employeeId: string | null,
): DayStatus {
  if (employeeId) return isEmployeeFree(employeeId, date, jobs) ? 'free' : 'busy';
  if (employees.length === 0) return 'free';
  const free = freeEmployeesOn(date, employees, jobs).length;
  if (free === employees.length) return 'free';
  return free === 0 ? 'busy' : 'partial';
}

/** Primer día desde `from` en que el empleado puede cubrir `days` días seguidos. */
export function nextAvailableStart(
  employeeId: string,
  from: string,
  days: number,
  jobs: Job[],
): string {
  let cursor = from;
  for (let i = 0; i < 365; i++) {
    if (isFreeForRange(employeeId, cursor, days, jobs)) return cursor;
    cursor = rangeDates(cursor, 2)[1];
  }
  return cursor;
}
