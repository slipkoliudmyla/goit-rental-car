'use client';

import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { useMemo, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiErrorMessage, getCars, getFilterOptions } from '@/lib/api';
import { filterQuery, filtersFromQuery } from '@/lib/filters';
import type { CarPage, Filters } from '@/types/car';
import CarFilters from './CarFilters';
import CarCard from './CarCard';
import { EmptyState, ErrorState, Spinner } from './Status';
import styles from './Catalog.module.css';

const FAVORITES_KEY = 'rental-car-favorites';
const FAVORITES_EVENT = 'rental-car-favorites-change';
const EMPTY_FAVORITES = '[]';

function subscribeFavorites(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(FAVORITES_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(FAVORITES_EVENT, callback);
  };
}

function getFavoritesSnapshot() {
  try {
    return localStorage.getItem(FAVORITES_KEY) ?? EMPTY_FAVORITES;
  } catch {
    return EMPTY_FAVORITES;
  }
}

function getFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(getFavoritesSnapshot());
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function toggleFavorite(id: string) {
  try {
    const favorites = new Set(getFavorites());
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
    window.dispatchEvent(new Event(FAVORITES_EVENT));
  } catch {
    /* Favorites are optional when browser storage is disabled. */
  }
}

export default function Catalog() {
  const searchParams = useSearchParams();
  const filters = useMemo(() => filtersFromQuery(searchParams), [searchParams]);
  const queryKey = ['cars', filters] as const;
  const filterKey = filterQuery(filters);
  const serializedFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    () => EMPTY_FAVORITES,
  );
  const favorites = new Set<string>();
  try {
    const ids: unknown = JSON.parse(serializedFavorites);
    if (Array.isArray(ids))
      ids.forEach((id) => {
        if (typeof id === 'string') favorites.add(id);
      });
  } catch {
    /* Recover from corrupt localStorage. */
  }
  const filterOptions = useQuery({
    queryKey: ['car-filter-options'],
    queryFn: ({ signal }) => getFilterOptions(signal),
  });
  const cars = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => getCars(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 0,
    gcTime: 0,
  });
  const queryClient = useQueryClient();
  const apply = (next: Filters) => {
    const nextKey = filterQuery(next);
    if (nextKey === filterKey) {
      // A deliberate repeat search starts at page one; keep the first page visible
      // while refreshing instead of silently re-fetching all appended pages.
      queryClient.setQueryData<InfiniteData<CarPage>>(queryKey, (data) =>
        data
          ? { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) }
          : undefined,
      );
      void cars.refetch();
      return;
    }
    window.history.pushState(null, '', nextKey ? `/catalog?${nextKey}` : '/catalog');
  };
  const listings = cars.data?.pages.flatMap((page) => page.cars) ?? [];
  return (
    <>
      <CarFilters
        key={filterKey}
        applied={filters}
        options={filterOptions.data}
        isLoading={filterOptions.isPending}
        onApply={apply}
        onReset={() => apply({})}
      />
      {filterOptions.isError && (
        <div className={styles.notice}>
          <ErrorState
            message={apiErrorMessage(filterOptions.error, 'Filter options could not be loaded.')}
            retry={() => void filterOptions.refetch()}
          />
        </div>
      )}
      {cars.isPending && (
        <div className={styles.center}>
          <Spinner label="Loading cars…" />
        </div>
      )}
      {cars.isError && !cars.data && (
        <ErrorState
          message={apiErrorMessage(cars.error, 'We could not load the cars. Please try again.')}
          retry={() => void cars.refetch()}
        />
      )}
      {cars.isRefetching && (
        <div className={styles.refresh}>
          <Spinner label="Refreshing cars…" />
        </div>
      )}
      {cars.isRefetchError && cars.data && !cars.isFetchNextPageError && (
        <ErrorState
          message={apiErrorMessage(cars.error, 'Could not refresh cars. Please try again.')}
          retry={() => void cars.refetch()}
        />
      )}
      {cars.isSuccess && listings.length === 0 && !cars.isRefetching && <EmptyState />}
      {listings.length > 0 && (
        <>
          <div className={styles.grid} aria-label="Available cars">
            {listings.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                favorite={favorites.has(car.id)}
                toggleFavorite={() => toggleFavorite(car.id)}
              />
            ))}
          </div>
          <div className={styles.controls}>
            {cars.isFetchNextPageError && (
              <p role="alert">Could not load more cars. Please try again.</p>
            )}
            {cars.hasNextPage && (
              <button
                className="button button-outline"
                onClick={() => void cars.fetchNextPage()}
                disabled={cars.isFetching}
                type="button"
              >
                {cars.isFetchingNextPage ? <Spinner label="Loading…" /> : 'Load More'}
              </button>
            )}
          </div>
          <span aria-live="polite" className="sr-only">
            Showing {listings.length} of {cars.data?.pages[0].totalCars} cars.
          </span>
        </>
      )}
    </>
  );
}
