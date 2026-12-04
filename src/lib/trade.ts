/**
 * Elixier-Trade-Quiz: Der Gegner spielt Karte X, du konterst mit Y. War der Tausch positiv,
 * neutral oder negativ, und um wie viel? Reine Logik auf den lokalen Kartendaten.
 */

import { Card, CARDS } from '../data/cards';
import { pick, pickWeighted, Rng } from './random';

export type TradeKind = 'positive' | 'neutral' | 'negative';

export interface TradeTask {
  opponent: string;
  opponentCost: number;
  counter: string;
  counterCost: number;
  /** Gegnerkosten minus eigene Kosten: positiv = du bist im Vorteil. */
  diff: number;
}

export interface TradeGrade {
  correct: boolean;
  kindRight: boolean;
  amountRight: boolean;
}

/** Karten mit festen Kosten (Spiegel kostet je nach Kopie anders). */
export const TRADE_POOL: Card[] = CARDS.filter((c) => c.key !== 'mirror');

export const TRADE_KIND_LABEL: Record<TradeKind, string> = {
  positive: 'Positiv',
  neutral: 'Neutral',
  negative: 'Negativ',
};

export function tradeDiff(opponentCost: number, counterCost: number): number {
  return opponentCost - counterCost;
}

export function tradeKind(diff: number): TradeKind {
  return diff > 0 ? 'positive' : diff < 0 ? 'negative' : 'neutral';
}

/** Zieht eine Aufgabe; die Art wird zuerst gleichverteilt gewählt, damit alle drei oft vorkommen. */
export function createTradeTask(rng: Rng): TradeTask {
  const wanted = pick(rng, ['positive', 'neutral', 'negative'] as const);
  const opponent = pick(rng, TRADE_POOL);
  const fitting = TRADE_POOL.filter((c) => c.key !== opponent.key && tradeKind(tradeDiff(opponent.elixir, c.elixir)) === wanted);
  const others = TRADE_POOL.filter((c) => c.key !== opponent.key);
  const counter = fitting.length > 0 ? pickWeighted(rng, fitting, () => 1) : pick(rng, others);
  return {
    opponent: opponent.key,
    opponentCost: opponent.elixir,
    counter: counter.key,
    counterCost: counter.elixir,
    diff: tradeDiff(opponent.elixir, counter.elixir),
  };
}

/** Bei neutral zählt der Betrag nicht. */
export function gradeTrade(task: TradeTask, kind: TradeKind, amount: number): TradeGrade {
  const kindRight = kind === tradeKind(task.diff);
  const amountRight = kindRight && (task.diff === 0 || amount === Math.abs(task.diff));
  return { correct: kindRight && amountRight, kindRight, amountRight };
}

export function explainTrade(task: TradeTask): string {
  const calc = `Rechnung: ${task.opponentCost} - ${task.counterCost} = ${task.diff} (Gegner minus du).`;
  const kind = tradeKind(task.diff);
  if (kind === 'neutral') return `${calc} Beide zahlen gleich viel: neutraler Trade.`;
  const n = Math.abs(task.diff);
  return kind === 'positive'
    ? `${calc} Der Gegner zahlt ${n} Elixier mehr als du: positiver Trade, du liegst ${n} vorn.`
    : `${calc} Du zahlst ${n} Elixier mehr als der Gegner: negativer Trade, du liegst ${n} zurück.`;
}
