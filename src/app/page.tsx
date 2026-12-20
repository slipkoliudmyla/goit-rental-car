import Link from 'next/link';
import styles from './Home.module.css';

export default function HomePage() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.content}>
        <h1 id="hero-heading">Find your perfect rental car</h1>
        <p>Reliable and budget-friendly rentals for any journey</p>
        <Link className="button button-primary" href="/catalog">
          View Catalog
        </Link>
      </div>
    </section>
  );
}
