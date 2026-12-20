import type { Metadata } from 'next';
import Catalog from '@/components/Catalog';
import styles from './CatalogPage.module.css';

export const metadata: Metadata = {
  title: 'Car catalog',
  description: 'Browse available rental cars and filter by brand, price and mileage.',
};

export default function CatalogPage() {
  return (
    <section className={`container ${styles.catalog}`} aria-labelledby="catalog-heading">
      <h1 className="sr-only" id="catalog-heading">
        Car catalog
      </h1>
      <Catalog />
    </section>
  );
}
