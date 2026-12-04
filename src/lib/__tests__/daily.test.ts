import { dailyStreak, dailyTasks, DailyResult, dateKey, gradeDaily, hashSeed, previousKey, DAILY_LEVELS } from '../daily';

describe('Tages-Seed', () => {
  it('formats the local date as YYYY-MM-DD', () => {
    expect(dateKey(new Date(2026, 0, 5, 23, 59).getTime())).toBe('2026-01-05');
    expect(dateKey(new Date(2026, 11, 31, 0, 0).getTime())).toBe('2026-12-31');
  });

  it('hashes the same string to the same seed and different days differently', () => {
    expect(hashSeed('2026-12-04')).toBe(hashSeed('2026-12-04'));
    expect(hashSeed('2026-12-04')).not.toBe(hashSeed('2026-12-05'));
    expect(Number.isInteger(hashSeed('x'))).toBe(true);
  });

  it('gives everyone the same tasks per day, and new ones on the next day', () => {
    const a = dailyTasks('2026-12-04');
    expect(a).toEqual(dailyTasks('2026-12-04'));
    expect(a.map((t) => t.level)).toEqual(DAILY_LEVELS);
    expect(a).not.toEqual(dailyTasks('2026-12-05'));
  });

  it('rolls over at local midnight', () => {
    const before = dateKey(new Date(2026, 5, 1, 23, 59, 59).getTime());
    const after = dateKey(new Date(2026, 5, 2, 0, 0, 1).getTime());
    expect(before).toBe('2026-06-01');
    expect(after).toBe('2026-06-02');
    expect(dailyTasks(before)).not.toEqual(dailyTasks(after));
  });

  it('computes the previous day across month and year borders', () => {
    expect(previousKey('2026-03-01')).toBe('2026-02-28');
    expect(previousKey('2027-01-01')).toBe('2026-12-31');
    expect(previousKey('2028-03-01')).toBe('2028-02-29');
  });
});

describe('Bewertung', () => {
  it('counts correct answers', () => {
    const tasks = dailyTasks('2026-12-04');
    const perfect = tasks.map((t) => (t.question === 'next' ? [t.end[4]] : t.end.slice(0, 4)));
    expect(gradeDaily(tasks, perfect)).toEqual({ right: 3, total: 3 });
    expect(gradeDaily(tasks, [[], [], []])).toEqual({ right: 0, total: 3 });
  });
});

describe('Serie', () => {
  const r = (right = 3): DailyResult => ({ right, total: 3 });

  it('is zero without results', () => {
    expect(dailyStreak({}, '2026-12-04')).toEqual({ current: 0, best: 0, playedToday: false });
  });

  it('counts consecutive days including today', () => {
    const res = { '2026-12-02': r(), '2026-12-03': r(), '2026-12-04': r() };
    expect(dailyStreak(res, '2026-12-04')).toEqual({ current: 3, best: 3, playedToday: true });
  });

  it('keeps the streak alive until the day is over (not yet played today)', () => {
    const res = { '2026-12-02': r(), '2026-12-03': r() };
    expect(dailyStreak(res, '2026-12-04')).toEqual({ current: 2, best: 2, playedToday: false });
  });

  it('resets after a missed day but remembers the best run', () => {
    const res = { '2026-11-20': r(), '2026-11-21': r(), '2026-11-22': r(), '2026-12-04': r(0) };
    expect(dailyStreak(res, '2026-12-04')).toEqual({ current: 1, best: 3, playedToday: true });
    expect(dailyStreak({ '2026-12-01': r() }, '2026-12-04').current).toBe(0);
  });

  it('counts a played day with zero hits too (forgiving)', () => {
    expect(dailyStreak({ '2026-12-03': r(0), '2026-12-04': r(1) }, '2026-12-04').current).toBe(2);
  });
});
