/**
 * Tägliche Herausforderung: Pro Tag dieselbe Aufgabenfolge für alle (Seed aus dem lokalen
 * Datum), eine Runde pro Tag. Nutzt die Karten-Zyklus-Aufgaben (reine Logik, ohne Zeitdruck).
 */

import { createCycleTask, CycleLevel, CycleTask, gradeCycle } from './cycle';
import { createRng } from './random';

/** Eine Aufgabe je Stufe, von leicht nach schwer. */
export const DAILY_LEVELS: CycleLevel[] = [1, 2, 3];

export interface DailyResult {
  right: number;
  total: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Lokales Datum als YYYY-MM-DD. */
export function dateKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Vortag eines Datumsschlüssels (kalenderbasiert, unabhängig von Sommerzeit). */
export function previousKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 1, d - 1));
  return `${prev.getUTCFullYear()}-${pad(prev.getUTCMonth() + 1)}-${pad(prev.getUTCDate())}`;
}

/** Zeichenkette zu 32-Bit-Seed (FNV-1a). */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Die Aufgabenfolge eines Tages, für alle gleich. */
export function dailyTasks(key: string): CycleTask[] {
  const rng = createRng(hashSeed(`tagesaufgabe:${key}`));
  return DAILY_LEVELS.map((level) => createCycleTask(rng, level));
}

export function gradeDaily(tasks: readonly CycleTask[], selections: readonly (readonly string[])[]): DailyResult {
  const right = tasks.filter((t, i) => gradeCycle(t, selections[i] ?? []).correct).length;
  return { right, total: tasks.length };
}

export interface DailyStreak {
  current: number;
  best: number;
  playedToday: boolean;
}

/** Tage in Folge mit gespielter Runde. Heute offen zählt die Serie bis gestern noch weiter. */
export function dailyStreak(results: Record<string, DailyResult>, todayKey: string): DailyStreak {
  const playedToday = todayKey in results;
  let current = 0;
  for (let k = playedToday ? todayKey : previousKey(todayKey); k in results; k = previousKey(k)) current++;

  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of Object.keys(results).sort()) {
    run = prev !== null && previousKey(k) === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best: Math.max(best, current), playedToday };
}
