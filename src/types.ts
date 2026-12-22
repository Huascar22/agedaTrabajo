export type Category = {
  id: string;
  name: string;
  color: string;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  color: string;
};

export type Job = {
  id: string;
  title: string;
  client: string;
  categoryId: string;
  /** Días estimados que toma el trabajo */
  days: number;
  /** Fecha de inicio en formato YYYY-MM-DD */
  startDate: string;
  /** null = sin asignar (no bloquea a nadie) */
  employeeId: string | null;
};
