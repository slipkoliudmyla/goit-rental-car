import type { FilterDraft, Filters } from '@/types/car';

export const EMPTY_DRAFT: FilterDraft = { brand: '', price: '', minMileage: '', maxMileage: '' };

export function filtersFromDraft(draft: FilterDraft): Filters {
  const filters: Filters = {};
  if (draft.brand) filters.brand = draft.brand;
  if (draft.price) filters.price = Number(draft.price);
  for (const key of ['minMileage', 'maxMileage'] as const) {
    const value = draft[key].trim();
    if (!value) continue;
    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < 0) {
      throw new Error('Please enter a valid non-negative mileage.');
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
