export type Modo = "libre" | "objetivo";

export interface EstadoLibre {
  modo: "libre";
  ultimoCompletado: number; // 0..FIN_LIBRE
}

export interface EstadoObjetivo {
  modo: "objetivo";
  fechaObjetivo: string; // ISO yyyy-mm-dd: fecha del día 98 (la carrera)
  completados: number[]; // días marcados como hechos
}

export type Estado = EstadoLibre | EstadoObjetivo;

export type EstadoDia = "completado" | "perdido" | "hoy" | "futuro";

const KEY = "ruta98_estado";
export const TOTAL_DIAS = 98;
export const DIA_CARRERA = 98;
export const FIN_LIBRE = 97; // el modo libre hace loop del día 1 al 97

function read(): Estado | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Estado;
    if (parsed && (parsed.modo === "libre" || parsed.modo === "objetivo")) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function write(estado: Estado): void {
  localStorage.setItem(KEY, JSON.stringify(estado));
}

export function obtenerEstado(): Estado | null {
  return read();
}

export function iniciarLibre(): void {
  write({ modo: "libre", ultimoCompletado: 0 });
}

export function iniciarObjetivo(fechaObjetivo: string): void {
  write({ modo: "objetivo", fechaObjetivo, completados: [] });
}

export function cancelar(): void {
  localStorage.removeItem(KEY);
}

/* ── Fechas (modo objetivo) ──────────────────────────────── */

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function hoyMidnight(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Fecha del día N. La carrera (día 98) cae exactamente en `fechaObjetivo`;
 * cada día previo resta (98 − N) días, que es justamente su `daysToRace`.
 */
export function fechaDeDia(dia: number, fechaObjetivo: string): Date {
  const base = parseISO(fechaObjetivo);
  base.setDate(base.getDate() - (TOTAL_DIAS - dia));
  return base;
}

export function formatearFecha(fecha: Date): string {
  return fecha.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/* ── Marcar / desmarcar ──────────────────────────────────── */

/**
 * Modo libre: avanza el contador secuencial. Completar el día 97 reinicia el
 * loop (vuelve a 0). Devuelve true si la serie se reinició.
 */
export function marcarLibre(dia: number): boolean {
  if (dia >= FIN_LIBRE) {
    write({ modo: "libre", ultimoCompletado: 0 });
    return true;
  }
  write({ modo: "libre", ultimoCompletado: dia });
  return false;
}

/** Modo objetivo: alterna un día concreto entre completado y pendiente. */
export function alternarObjetivo(dia: number): void {
  const estado = read();
  if (!estado || estado.modo !== "objetivo") return;
  const set = new Set(estado.completados);
  if (set.has(dia)) set.delete(dia);
  else set.add(dia);
  write({ ...estado, completados: [...set].sort((a, b) => a - b) });
}

/* ── Estado de cada día ──────────────────────────────────── */

export function estadoDelDia(estado: Estado, dia: number): EstadoDia {
  if (estado.modo === "libre") {
    if (dia <= estado.ultimoCompletado) return "completado";
    if (dia === estado.ultimoCompletado + 1) return "hoy";
    return "futuro";
  }
  if (estado.completados.includes(dia)) return "completado";
  const fecha = fechaDeDia(dia, estado.fechaObjetivo).getTime();
  const hoy = hoyMidnight().getTime();
  if (fecha < hoy) return "perdido";
  if (fecha === hoy) return "hoy";
  return "futuro";
}

/** Día sugerido al abrir la app (lo que apunta el botón principal). */
export function diaSugerido(estado: Estado): number {
  if (estado.modo === "libre") {
    return Math.min(estado.ultimoCompletado + 1, FIN_LIBRE);
  }
  const hoy = hoyMidnight().getTime();
  for (let dia = 1; dia <= TOTAL_DIAS; dia++) {
    if (fechaDeDia(dia, estado.fechaObjetivo).getTime() >= hoy) return dia;
  }
  return TOTAL_DIAS;
}

export function totalCompletados(estado: Estado): number {
  return estado.modo === "libre"
    ? estado.ultimoCompletado
    : estado.completados.length;
}
