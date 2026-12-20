import type { FilterDraft, Filters } from '@/types/car';

export const EMPTY_DRAFT: FilterDraft = { brand: '', price: '', minMileage: '', maxMileage: '' };

export function filtersFromDraft(draft: FilterDraft): Filters {
  const filters: Filters = {};
  if (draft.brand) filters.brand = draft.brand;
  if (draft.price) {
    const price = Number(draft.price);
    if (!Number.isFinite(price) || price <= 0) throw new Error('Please enter a valid price.');
    filters.price = price;
  }
  for (const key of ['minMileage', 'maxMileage'] as const) {
    const value = draft[key].trim();
    if (!value) continue;
    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < 0) {
      throw new Error('Please enter a valid non-negative mileage.');
    }
    // The GoIT API treats maxMileage=0 as an omitted filter. Reject it explicitly
    // instead of displaying cars outside the requested range.
    if (key === 'maxMileage' && number === 0) {
      throw new Error('Maximum mileage must be greater than zero.');
    }
    filters[key] = number;
  }
  if (
    filters.minMileage !== undefined &&
    filters.maxMileage !== undefined &&
    filters.minMileage > filters.maxMileage
  ) {
    throw new Error('Minimum mileage cannot exceed maximum mileage.');
  }
  return filters;
}

export function priceChoices(min: number, max: number): number[] {
  const values = new Set([min, max]);
  for (let n = Math.ceil(min / 10) * 10; n <= max; n += 10) values.add(n);
  return [...values].sort((a, b) => a - b);
}

export function formatMileage(mileage: number): string {
  return mileage.toLocaleString('en-US');
}

export function draftFromFilters(filters: Filters): FilterDraft {
  return {
    brand: filters.brand ?? '',
    price: filters.price?.toString() ?? '',
    minMileage: filters.minMileage?.toString() ?? '',
    maxMileage: filters.maxMileage?.toString() ?? '',
  };
}

export function filterQuery(filters: Filters): string {
  const params = new URLSearchParams();
  const draft = draftFromFilters(filters);
  for (const key of Object.keys(draft) as (keyof FilterDraft)[]) {
    if (draft[key]) params.set(key, draft[key]);
  }
  return params.toString();
}

export function filtersFromQuery(params: Pick<URLSearchParams, 'get'>): Filters {
  try {
    return filtersFromDraft({
      brand: params.get('brand') ?? '',
      price: params.get('price') ?? '',
      minMileage: params.get('minMileage') ?? '',
      maxMileage: params.get('maxMileage') ?? '',
    });
  } catch {
    // A malformed shared link must not send an invalid range to the API.
    return {};
  }
}
