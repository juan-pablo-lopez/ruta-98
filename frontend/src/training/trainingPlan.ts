export type DayType = "rest" | "workout" | "free" | "recovery" | "race";

export interface PlanDay {
  day: number;
  daysToRace: number;
  type: DayType;
  lines: string[];
}

export interface TrainingPlan {
  totalDays: number;
  raceDay: number;
  freeLoopEnd: number;
  days: PlanDay[];
}

export async function loadPlan(): Promise<TrainingPlan> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/training/plan.json`);
  if (!res.ok) throw new Error("No se pudo cargar el plan de entrenamiento");
  return res.json();
}

const ETIQUETAS: Record<DayType, string> = {
  rest: "Descanso",
  workout: "Entrenamiento",
  free: "Día libre",
  recovery: "Recuperación",
  race: "Día de la carrera",
};

export function etiquetaTipo(tipo: DayType): string {
  return ETIQUETAS[tipo];
}
