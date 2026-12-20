'use client';

import Image from 'next/image';
import { useState } from 'react';
import { FiImage } from 'react-icons/fi';
import carPhotos from '@/lib/car-photos.json';
import styles from './CarImage.module.css';

interface Props {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

function supportedImage(src: string) {
  try {
    const url = new URL(src);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'ac.goit.global' &&
      url.pathname.startsWith('/car-rental-task/')
    );
  } catch {
    return false;
  }
}

export default function CarImage({ src, alt, sizes, className, priority }: Props) {
  const [failed, setFailed] = useState(false);
  const optimized = Object.hasOwn(carPhotos, src)
    ? (carPhotos as Record<string, string>)[src]
    : undefined;
  if (failed || !supportedImage(src)) {
    return (
      <div className={styles.fallback} role="img" aria-label={`${alt}: photo unavailable`}>
        <FiImage aria-hidden="true" size={32} />
        <span>Photo unavailable</span>
      </div>
    );
  }
  return (
    <Image
      src={optimized ?? src}
      unoptimized={!optimized}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}
