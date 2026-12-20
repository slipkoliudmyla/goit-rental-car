'use client';

import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useSyncExternalStore } from 'react';
import { getCars, getFilterOptions } from '@/lib/api';
import type { Filters } from '@/types/car';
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
  const [filters, setFilters] = useState<Filters>({});
  // The filter form is remounted on an external reset, clearing both draft and applied state.
  const [formKey, setFormKey] = useState(0);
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
    queryKey: ['cars', filters],
    queryFn: ({ pageParam, signal }) => getCars(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 0,
  });
  const reset = () => {
    apply({});
    setFormKey((value) => value + 1);
  };
  // Every filter combination has its own key. Removing other catalog queries means returning to
  // a previous filter always starts at page one rather than reusing appended pages.
  const queryClient = useQueryClient();
  const apply = (next: Filters) => {
    if (JSON.stringify(next) === JSON.stringify(filters)) {
      void cars.refetch();
      return;
    }
    queryClient.removeQueries({ queryKey: ['cars'], type: 'inactive' });
    setFilters(next);
  };
  const listings = cars.data?.pages.flatMap((page) => page.cars) ?? [];
  return (
    <>
      <CarFilters
        key={formKey}
        options={filterOptions.data}
        isLoading={filterOptions.isPending}
        onApply={apply}
        onReset={() => apply({})}
      />
      {filterOptions.isError && (
        <div className={styles.notice}>
          <ErrorState
            message="Filter options could not be loaded."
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
          message="We could not load the cars. Please try again."
          retry={() => void cars.refetch()}
        />
      )}
      {cars.isSuccess && listings.length === 0 && <EmptyState reset={reset} />}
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
                disabled={cars.isFetchingNextPage}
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
