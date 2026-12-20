import { describe, it, expect, vi, afterEach } from 'vitest';
import { carSearchParams, getCars, PAGE_SIZE } from '@/lib/api';
import {
  EMPTY_DRAFT,
  filtersFromDraft,
  filtersFromQuery,
  filterQuery,
  formatMileage,
  priceChoices,
} from '@/lib/filters';
import { bookingPayload } from '@/lib/booking';
import { isBookingResponse, isCarPage, isFilterOptions } from '@/lib/validation';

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

describe('Filter URL and zero-mileage edge case', () => {
  it('rejects a maximum of zero because the API silently ignores that bound', () => {
    expect(() => filtersFromDraft({ ...EMPTY_DRAFT, maxMileage: '0' })).toThrow(
      'Maximum mileage must be greater than zero.',
    );
  });
  it('round trips applied filters including a zero minimum', () => {
    const filters = { brand: 'Land Rover', price: 80, minMileage: 0, maxMileage: 6500 };
    expect(filtersFromQuery(new URLSearchParams(filterQuery(filters)))).toEqual(filters);
  });
  it('ignores an invalid range from a shared URL', () => {
    expect(filtersFromQuery(new URLSearchParams('minMileage=9000&maxMileage=10'))).toEqual({});
  });
});

describe('API response validation', () => {
  it('recognizes valid empty pages and rejects malformed pages', () => {
    expect(isCarPage({ cars: [], totalCars: 0, totalPages: 0, page: 1 })).toBe(true);
    expect(isCarPage({ cars: [null], totalCars: 1, totalPages: 1, page: 1 })).toBe(false);
    expect(isCarPage({ cars: [], totalCars: '0', totalPages: 0, page: 1 })).toBe(false);
  });
  it('checks price limits, brand arrays and booking response', () => {
    expect(isFilterOptions({ brands: ['Kia'], price: { min: 30, max: 80 } })).toBe(true);
    expect(isFilterOptions({ brands: ['Kia'], price: { min: 80, max: 30 } })).toBe(false);
    expect(isBookingResponse({ message: 'Accepted' })).toBe(true);
    expect(isBookingResponse({ message: null })).toBe(false);
  });
});

describe('API request error handling', () => {
  afterEach(() => vi.restoreAllMocks());
  it('rejects malformed successful responses rather than asserting their type', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ cars: 'bad' })),
    );
    await expect(getCars({}, 1)).rejects.toMatchObject({ status: 502 });
  });
  it('returns an actionable timeout error', async () => {
    const deadline = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(deadline.signal);
    vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async (_url, options) => {
      deadline.abort(new DOMException('Timed out', 'TimeoutError'));
      throw options?.signal?.reason;
    });
    await expect(getCars({}, 1)).rejects.toMatchObject({ status: 408 });
  });
});
