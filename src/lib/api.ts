import type {
  BookingRequest,
  BookingResponse,
  Car,
  CarPage,
  FilterOptions,
  Filters,
} from '@/types/car';
import { isBookingResponse, isCar, isCarPage, isFilterOptions } from './validation';

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'https://car-rental-api.goit.study'
).replace(/\/$/, '');
export const PAGE_SIZE = 12;
export const API_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && (error.status === 408 || error.status === 502)
    ? error.message
    : fallback;
}

async function request<T>(
  path: string,
  validate: (value: unknown) => value is T,
  options: RequestInit = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(API_TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...options.headers },
      cache: 'no-store',
      signal,
    });
    if (!response.ok) {
      throw new ApiError(response.status, `Request failed with status ${response.status}.`);
    }
    const result: unknown = await response.json();
    if (!validate(result)) {
      throw new ApiError(502, 'The server returned unexpected data. Please try again later.');
    }
    return result;
  } catch (error) {
    if (timeout.aborted && !options.signal?.aborted) {
      throw new ApiError(408, 'The server took too long to respond. Please try again later.');
    }
    if (error instanceof SyntaxError) {
      throw new ApiError(502, 'The server returned unexpected data. Please try again later.');
    }
    throw error;
  }
}

export function carSearchParams(filters: Filters, page: number): URLSearchParams {
  const params = new URLSearchParams({ page: String(page), perPage: String(PAGE_SIZE) });
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.price !== undefined) params.set('price', String(filters.price));
  if (filters.minMileage !== undefined) params.set('minMileage', String(filters.minMileage));
  if (filters.maxMileage !== undefined) params.set('maxMileage', String(filters.maxMileage));
  return params;
}

export function getCars(filters: Filters, page: number, signal?: AbortSignal): Promise<CarPage> {
  return request(`/cars?${carSearchParams(filters, page)}`, isCarPage, { signal });
}

export function getFilterOptions(signal?: AbortSignal): Promise<FilterOptions> {
  return request('/cars/filters', isFilterOptions, { signal });
}

export function getCar(id: string): Promise<Car> {
  return request(`/cars/${encodeURIComponent(id)}`, isCar);
}

export function bookCar(carId: string, data: BookingRequest): Promise<BookingResponse> {
  return request(`/cars/${encodeURIComponent(carId)}/booking-requests`, isBookingResponse, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
