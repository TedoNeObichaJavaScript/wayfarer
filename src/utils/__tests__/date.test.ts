import { formatDate, formatLongDate, formatMonthYear } from '../date';

// Months are 0-based in the Date constructor: this is 3 December 2026, a Thursday.
const day = new Date(2026, 11, 3);

describe('date formatting', () => {
  it('formats a short date', () => {
    expect(formatDate(day)).toBe('3 Dec 2026');
  });

  it('formats a long date with the weekday', () => {
    expect(formatLongDate(day)).toBe('Thursday, 3 December 2026');
  });

  it('formats month and year', () => {
    expect(formatMonthYear(day)).toBe('December 2026');
  });
});
