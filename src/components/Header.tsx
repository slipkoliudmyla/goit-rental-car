'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';

export default function Header() {
  const pathname = usePathname();
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link className={styles.logo} href="/" aria-label="RentalCar home">
          Rental<span>Car</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link
            href="/"
            className={pathname === '/' ? styles.active : undefined}
            aria-current={pathname === '/' ? 'page' : undefined}
          >
            Home
          </Link>
          <Link
            href="/catalog"
            className={pathname.startsWith('/catalog') ? styles.active : undefined}
            aria-current={pathname.startsWith('/catalog') ? 'page' : undefined}
          >
            Catalog
          </Link>
        </nav>
      </div>
    </header>
  );
}
