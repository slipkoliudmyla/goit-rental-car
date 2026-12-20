import { useState, type FormEvent } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { EMPTY_DRAFT, draftFromFilters, filtersFromDraft, priceChoices } from '@/lib/filters';
import type { FilterDraft, FilterOptions, Filters } from '@/types/car';
import styles from './CarFilters.module.css';

interface Props {
  options?: FilterOptions;
  isLoading: boolean;
  applied: Filters;
  onApply: (filters: Filters) => void;
  onReset: () => void;
}

export default function CarFilters({ options, isLoading, applied, onApply, onReset }: Props) {
  const [draft, setDraft] = useState<FilterDraft>(() => draftFromFilters(applied));
  const [error, setError] = useState('');
  const update = (key: keyof FilterDraft, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setError('');
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      onApply(filtersFromDraft(draft));
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Check your filters.');
    }
  };
  const reset = () => {
    setDraft({ ...EMPTY_DRAFT });
    setError('');
    onReset();
  };
  const prices = options ? priceChoices(options.price.min, options.price.max) : [];
  return (
    <form onSubmit={submit} className={styles.form} aria-label="Filter cars">
      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor="brand">Car brand</label>
          <div className={styles.selectWrap}>
            <select
              id="brand"
              value={draft.brand}
              onChange={(event) => update('brand', event.target.value)}
              disabled={isLoading || !options}
            >
              <option value="">Choose a brand</option>
              {options?.brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            <FiChevronDown aria-hidden="true" />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="price">Price/ 1 hour</label>
          <div className={styles.selectWrap}>
            <select
              id="price"
              value={draft.price}
              onChange={(event) => update('price', event.target.value)}
              disabled={isLoading || !options}
            >
              <option value="">Choose a price</option>
              {prices.map((price) => (
                <option key={price} value={price}>
                  To ${price}
                </option>
              ))}
            </select>
            <FiChevronDown aria-hidden="true" />
          </div>
        </div>
        <fieldset className={styles.mileage}>
          <legend>Car mileage / km</legend>
          <div className={styles.mileageInputs}>
            <label htmlFor="minMileage">
              <span>From</span>
              <input
                id="minMileage"
                aria-label="Mileage from"
                inputMode="numeric"
                pattern="[0-9]*"
                value={draft.minMileage}
                onChange={(event) => update('minMileage', event.target.value)}
              />
            </label>
            <label htmlFor="maxMileage">
              <span>To</span>
              <input
                id="maxMileage"
                aria-label="Mileage to"
                inputMode="numeric"
                pattern="[0-9]*"
                value={draft.maxMileage}
                onChange={(event) => update('maxMileage', event.target.value)}
              />
            </label>
          </div>
        </fieldset>
        <button className="button button-primary" type="submit">
          Search
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {Object.values(draft).some(Boolean) && (
        <button className={styles.reset} type="button" onClick={reset}>
          Clear filters
        </button>
      )}
    </form>
  );
}
