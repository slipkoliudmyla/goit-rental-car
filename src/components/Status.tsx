import styles from './Status.module.css';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <span role="status" className={styles.status}>
      <span className={styles.spinner} aria-hidden="true" />
      {label}
    </span>
  );
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className={styles.panel} role="alert">
      <p>{message}</p>
      <button className="button button-outline" type="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}

export function EmptyState({ reset }: { reset: () => void }) {
  return (
    <div className={styles.panel}>
      <h2>No cars found</h2>
      <p>Try another brand, price or mileage range.</p>
      <button className="button button-outline" type="button" onClick={reset}>
        Clear filters
      </button>
    </div>
  );
}
