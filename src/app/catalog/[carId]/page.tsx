import { cache, type ReactNode } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { FiMapPin, FiCheckCircle, FiCalendar, FiSettings, FiDroplet } from 'react-icons/fi';
import { PiCarProfile } from 'react-icons/pi';
import BookingForm from '@/components/BookingForm';
import { ApiError, getCar } from '@/lib/api';
import { formatMileage } from '@/lib/filters';
import styles from './Details.module.css';

type Props = { params: Promise<{ carId: string }> };

// Request-scoped memoization shares the backend call between metadata and page.
const loadCar = cache(async (id: string) => {
  try {
    return await getCar(id);
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) return notFound();
    throw cause;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { carId } = await params;
  const car = await loadCar(carId);
  return {
    title: `${car.brand} ${car.model}, ${car.year}`,
    description: car.description,
    openGraph: { images: [{ url: car.img, alt: `${car.brand} ${car.model}` }] },
  };
}

function DetailsList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.detailsList}>
      <h2>{title}</h2>
      <ul>{children}</ul>
    </section>
  );
}

export default async function CarDetailsPage({ params }: Props) {
  const { carId } = await params;
  const car = await loadCar(carId);
  return (
    <div className={`container ${styles.layout}`}>
      <div className={styles.left}>
        <div className={styles.photo}>
          <Image
            src={car.img}
            alt={`${car.brand} ${car.model}, ${car.year}`}
            fill
            sizes="(max-width: 900px) 94vw, 640px"
            unoptimized
            priority
            className={styles.image}
          />
        </div>
        <BookingForm carId={car.id} />
      </div>
      <div className={styles.information}>
        <section aria-labelledby="car-name">
          <div className={styles.title}>
            <h1 id="car-name">
              {car.brand} {car.model}, {car.year}
            </h1>
            <span className={styles.id}>Id: {car.stockNumber ?? car.id.slice(0, 8)}</span>
          </div>
          <div className={styles.location}>
            <span>
              <FiMapPin aria-hidden="true" />
              {car.location.city}, {car.location.country}
            </span>
            <span>Mileage: {formatMileage(car.mileage)} km</span>
          </div>
          <p className={styles.price}>${car.rentalPrice}</p>
          <p className={styles.description}>{car.description}</p>
          <p className={styles.address}>
            {car.rentalCompany} · {car.location.address}
          </p>
        </section>
        <DetailsList title="Rental Conditions:">
          {car.rentalConditions.map((condition) => (
            <li key={condition}>
              <FiCheckCircle aria-hidden="true" />
              {condition}
            </li>
          ))}
        </DetailsList>
        <DetailsList title="Car Specifications:">
          <li>
            <FiCalendar aria-hidden="true" />
            Year: {car.year}
          </li>
          <li>
            <PiCarProfile aria-hidden="true" />
            Type: {car.type}
          </li>
          <li>
            <FiDroplet aria-hidden="true" />
            Fuel Consumption: {car.fuelConsumption}
          </li>
          <li>
            <FiSettings aria-hidden="true" />
            Engine Size: {car.engine}
          </li>
        </DetailsList>
        <DetailsList title="Accessories and functionalities:">
          {car.features.map((feature) => (
            <li key={feature}>
              <FiCheckCircle aria-hidden="true" />
              {feature}
            </li>
          ))}
        </DetailsList>
      </div>
    </div>
  );
}
