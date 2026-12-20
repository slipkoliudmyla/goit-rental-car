import Image from 'next/image';
import Link from 'next/link';
import { FiHeart } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { formatMileage } from '@/lib/filters';
import type { Car } from '@/types/car';
import styles from './CarCard.module.css';

export default function CarCard({
  car,
  favorite,
  toggleFavorite,
}: {
  car: Car;
  favorite: boolean;
  toggleFavorite: () => void;
}) {
  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <Image
          src={car.img}
          alt={`${car.year} ${car.brand} ${car.model}`}
          fill
          sizes="(max-width: 520px) 95vw, (max-width: 800px) 46vw, (max-width: 1100px) 30vw, 276px"
          className={styles.image}
          unoptimized
        />
        <button
          type="button"
          className={styles.favorite}
          aria-pressed={favorite}
          aria-label={`${favorite ? 'Remove' : 'Add'} ${car.brand} ${car.model} ${favorite ? 'from' : 'to'} favorites`}
          onClick={toggleFavorite}
        >
          {favorite ? (
            <FaHeart aria-hidden="true" className={styles.selected} />
          ) : (
            <FiHeart aria-hidden="true" />
          )}
        </button>
      </div>
      <div className={styles.title}>
        <h2 title={`${car.brand} ${car.model}, ${car.year}`}>
          {car.brand} <span>{car.model}</span>, {car.year}
        </h2>
        <strong>${car.rentalPrice}</strong>
      </div>
      <div className={styles.meta}>
        <p>
          <span>{car.location.city}</span>
          <span>{car.location.country}</span>
          <span>{car.rentalCompany}</span>
        </p>
        <p>
          <span>{car.type}</span>
          <span>{formatMileage(car.mileage)} km</span>
        </p>
      </div>
      <Link
        href={`/catalog/${car.id}`}
        className="button button-primary"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Read more about ${car.brand} ${car.model} (opens in a new tab)`}
      >
        Read more
      </Link>
    </article>
  );
}
