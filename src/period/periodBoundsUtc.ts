export type PeriodKind = 'day' | 'week' | 'month' | 'year';

export function periodBoundsUtc(period: PeriodKind, at: Date): { start: Date; end: Date } {
  const y = at.getUTCFullYear();
  const m = at.getUTCMonth();
  const d = at.getUTCDate();

  switch (period) {
    case 'day': {
      const start = new Date(Date.UTC(y, m, d));
      const end = new Date(Date.UTC(y, m, d + 1));
      return { start, end };
    }
    case 'week': {
      // ISO week starts Monday. JS getUTCDay(): Sun=0, Mon=1, ..., Sat=6.
      const dayOfWeek = at.getUTCDay();
      const daysSinceMonday = (dayOfWeek + 6) % 7;
      const start = new Date(Date.UTC(y, m, d - daysSinceMonday));
      const end = new Date(Date.UTC(y, m, d - daysSinceMonday + 7));
      return { start, end };
    }
    case 'month': {
      const start = new Date(Date.UTC(y, m, 1));
      const end = new Date(Date.UTC(y, m + 1, 1));
      return { start, end };
    }
    case 'year': {
      const start = new Date(Date.UTC(y, 0, 1));
      const end = new Date(Date.UTC(y + 1, 0, 1));
      return { start, end };
    }
  }
}
