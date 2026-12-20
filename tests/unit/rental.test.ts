import { describe, it, expect } from 'vitest';
import { carSearchParams, PAGE_SIZE } from '@/lib/api';
import { EMPTY_DRAFT, filtersFromDraft, formatMileage, priceChoices } from '@/lib/filters';
import { bookingPayload } from '@/lib/booking';

describe('Backend catalog filtering', () => {
  it('only sends applied filters and uses one-based pages', () => {
    const params = carSearchParams(
      { brand: 'Land Rover', price: 80, minMileage: 4000, maxMileage: 5000 },
      2,
    );
    expect(Object.fromEntries(params)).toEqual({
      brand: 'Land Rover',
      price: '80',
      minMileage: '4000',
      maxMileage: '5000',
      page: '2',
      perPage: String(PAGE_SIZE),
    });
    expect(Object.fromEntries(carSearchParams({}, 1))).toEqual({
      page: '1',
      perPage: String(PAGE_SIZE),
    });
  });
  it('supports each mileage boundary independently, including zero', () => {
    expect(filtersFromDraft({ ...EMPTY_DRAFT, minMileage: '0' })).toEqual({ minMileage: 0 });
    expect(filtersFromDraft({ ...EMPTY_DRAFT, maxMileage: '5000' })).toEqual({ maxMileage: 5000 });
  });
  it('rejects invalid mileage or reversed ranges', () => {
    expect(() =>
      filtersFromDraft({ ...EMPTY_DRAFT, minMileage: '7000', maxMileage: '5000' }),
    ).toThrow();
    expect(() => filtersFromDraft({ ...EMPTY_DRAFT, minMileage: '-1' })).toThrow();
    expect(() => filtersFromDraft({ ...EMPTY_DRAFT, maxMileage: '2.5' })).toThrow();
  });
  it('uses filter metadata to construct one-price options', () => {
    expect(priceChoices(30, 80)).toEqual([30, 40, 50, 60, 70, 80]);
    expect(priceChoices(35, 45)).toEqual([35, 40, 45]);
  });
  it('formats mileage with comma separators', () => expect(formatMileage(6234)).toBe('6,234'));
});

describe('Booking payload', () => {
  it('only sends supported API fields and includes the preferred date in the comment', () => {
    expect(
      bookingPayload({
        name: ' Alice ',
        email: ' alice@example.com ',
        date: '2027-01-02',
        comment: ' Please call. ',
      }),
    ).toEqual({
      name: 'Alice',
      email: 'alice@example.com',
      comment: 'Preferred booking date: 2027-01-02\nPlease call.',
    });
  });
  it('omits empty optional fields', () => {
    expect(
      bookingPayload({ name: 'Alice', email: 'alice@example.com', date: '', comment: '' }),
    ).toEqual({ name: 'Alice', email: 'alice@example.com' });
  });
});
