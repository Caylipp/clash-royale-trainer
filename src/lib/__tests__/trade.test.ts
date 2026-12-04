import { card } from '../../data/cards';
import { createRng } from '../random';
import { createTradeTask, explainTrade, gradeTrade, tradeDiff, tradeKind, TRADE_POOL } from '../trade';

describe('Trade-Berechnung', () => {
  it('rechnet Gegnerkosten minus eigene Kosten', () => {
    expect(tradeDiff(5, 3)).toBe(2);
    expect(tradeDiff(3, 3)).toBe(0);
    expect(tradeDiff(2, 6)).toBe(-4);
  });

  it('ordnet positiv, neutral und negativ zu', () => {
    expect(tradeKind(1)).toBe('positive');
    expect(tradeKind(0)).toBe('neutral');
    expect(tradeKind(-3)).toBe('negative');
  });
});

describe('Aufgaben-Generator', () => {
  it('ist mit gleichem Seed gleich, mit anderem verschieden', () => {
    const a = createTradeTask(createRng(42));
    expect(a).toEqual(createTradeTask(createRng(42)));
    const many = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(createTradeTask(createRng(i)))));
    expect(many.size).toBeGreaterThan(10);
  });

  it('nutzt zwei verschiedene echte Karten mit passenden Kosten ohne Spiegel', () => {
    expect(TRADE_POOL.some((c) => c.key === 'mirror')).toBe(false);
    for (let seed = 0; seed < 300; seed++) {
      const t = createTradeTask(createRng(seed));
      expect(t.opponent).not.toBe(t.counter);
      expect(t.opponentCost).toBe(card(t.opponent).elixir);
      expect(t.counterCost).toBe(card(t.counter).elixir);
      expect(t.diff).toBe(t.opponentCost - t.counterCost);
    }
  });

  it('deckt alle drei Trade-Arten ab', () => {
    const kinds = new Set<string>();
    for (let seed = 0; seed < 100; seed++) kinds.add(tradeKind(createTradeTask(createRng(seed)).diff));
    expect(kinds).toEqual(new Set(['positive', 'neutral', 'negative']));
  });
});

describe('Bewertung', () => {
  const task = { opponent: 'golem', opponentCost: 8, counter: 'zap', counterCost: 2, diff: 6 };

  it('verlangt Art und Betrag', () => {
    expect(gradeTrade(task, 'positive', 6)).toEqual({ correct: true, kindRight: true, amountRight: true });
    expect(gradeTrade(task, 'positive', 4)).toEqual({ correct: false, kindRight: true, amountRight: false });
    expect(gradeTrade(task, 'negative', 6)).toEqual({ correct: false, kindRight: false, amountRight: false });
  });

  it('neutral braucht keinen Betrag', () => {
    const n = { opponent: 'knight', opponentCost: 3, counter: 'archers', counterCost: 3, diff: 0 };
    expect(gradeTrade(n, 'neutral', 0).correct).toBe(true);
    expect(gradeTrade(n, 'neutral', 2).correct).toBe(true);
    expect(gradeTrade(n, 'positive', 1).correct).toBe(false);
  });

  it('erklärt den Rechenweg auf Deutsch', () => {
    expect(explainTrade(task)).toContain('8 - 2 = 6');
    expect(explainTrade(task)).toContain('positiv');
    expect(explainTrade({ ...task, counterCost: 8, diff: 0 })).toContain('neutral');
    expect(explainTrade({ ...task, opponentCost: 2, counterCost: 6, diff: -4 })).toContain('negativ');
  });
});
