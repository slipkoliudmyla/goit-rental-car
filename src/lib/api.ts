import type {
  BookingRequest,
  BookingResponse,
  Car,
  CarPage,
  FilterOptions,
  Filters,
} from '@/types/car';

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'https://car-rental-api.goit.study'
).replace(/\/$/, '');
export const PAGE_SIZE = 12;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { Accept: 'application/json', ...options.headers },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new ApiError(response.status, `Request failed with status ${response.status}.`);
  }

  return (await response.json()) as T;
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
  return request<CarPage>(`/cars?${carSearchParams(filters, page)}`, { signal });
}

export function getFilterOptions(signal?: AbortSignal): Promise<FilterOptions> {
  return request<FilterOptions>('/cars/filters', { signal });
}

export function getCar(id: string): Promise<Car> {
  return request<Car>(`/cars/${encodeURIComponent(id)}`);
}

export function bookCar(carId: string, data: BookingRequest): Promise<BookingResponse> {
  return request<BookingResponse>(`/cars/${encodeURIComponent(carId)}/booking-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
