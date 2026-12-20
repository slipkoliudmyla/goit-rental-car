'use client';

import { useMutation } from '@tanstack/react-query';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { apiErrorMessage, bookCar, ApiError } from '@/lib/api';
import { bookingPayload, type BookingDraft } from '@/lib/booking';
import { Spinner } from './Status';
import styles from './BookingForm.module.css';

const EMPTY: BookingDraft = { name: '', email: '', date: '', comment: '' };

function localToday() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
}

function subscribeToDate(callback: () => void) {
  window.addEventListener('focus', callback);
  document.addEventListener('visibilitychange', callback);
  return () => {
    window.removeEventListener('focus', callback);
    document.removeEventListener('visibilitychange', callback);
  };
}

export default function BookingForm({ carId }: { carId: string }) {
  const today = useSyncExternalStore(subscribeToDate, localToday, () => '');
  const [draft, setDraft] = useState<BookingDraft>({ ...EMPTY });
  const [validationError, setValidationError] = useState('');
  const mutation = useMutation({
    mutationFn: (data: BookingDraft) => bookCar(carId, bookingPayload(data)),
    onSuccess: () => {
      setDraft({ ...EMPTY });
      setValidationError('');
    },
  });
  const update = (key: keyof BookingDraft, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setValidationError('');
    if (mutation.isSuccess || mutation.isError) mutation.reset();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    if (!draft.name.trim()) {
      setValidationError('Please enter your name.');
      return;
    }
    if (!draft.email.trim()) {
      setValidationError('Please enter your email.');
      return;
    }
    if (draft.date && draft.date < localToday()) {
      setValidationError('Please choose today or a future date.');
      return;
    }
    mutation.mutate(draft);
  };
  return (
    <section className={styles.booking} aria-labelledby="booking-heading">
      <h2 id="booking-heading">Book your car now</h2>
      <p className={styles.intro}>Stay connected! We are always ready to help you.</p>
      <form className={styles.form} onSubmit={submit} aria-busy={mutation.isPending}>
        <label className="sr-only" htmlFor="name">
          Name (required)
        </label>
        <input
          id="name"
          autoComplete="name"
          required
          placeholder="Name*"
          maxLength={100}
          value={draft.name}
          onChange={(event) => update('name', event.target.value)}
          disabled={mutation.isPending}
        />
        <label className="sr-only" htmlFor="email">
          Email (required)
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Email*"
          maxLength={254}
          value={draft.email}
          onChange={(event) => update('email', event.target.value)}
          disabled={mutation.isPending}
        />
        <div className={styles.dateWrap}>
          <label htmlFor="date" className={draft.date ? 'sr-only' : styles.datePlaceholder}>
            Booking date
          </label>
          <input
            id="date"
            type="date"
            min={today || undefined}
            className={draft.date ? styles.dateSelected : styles.dateEmpty}
            value={draft.date}
            onChange={(event) => update('date', event.target.value)}
            disabled={mutation.isPending}
          />
        </div>
        <label className="sr-only" htmlFor="comment">
          Comment
        </label>
        <textarea
          id="comment"
          placeholder="Comment"
          rows={4}
          maxLength={500}
          value={draft.comment}
          onChange={(event) => update('comment', event.target.value)}
          disabled={mutation.isPending}
        />
        {validationError && (
          <p role="alert" className={styles.error}>
            {validationError}
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className={styles.error}>
            {mutation.error instanceof ApiError && mutation.error.status === 408
              ? 'The booking response timed out. Your request may have been received.'
              : apiErrorMessage(
                  mutation.error,
                  'Could not send your booking request. Please check your details and try again.',
                )}
          </p>
        )}
        {mutation.isSuccess && (
          <div role="status" className={styles.success}>
            <FiCheckCircle aria-hidden="true" size={22} />
            <div>
              <strong>Booking successful!</strong>
              <p>{mutation.data.message}</p>
            </div>
          </div>
        )}
        <button className="button button-primary" disabled={mutation.isPending} type="submit">
          {mutation.isPending ? <Spinner label="Sending…" /> : 'Send'}
        </button>
      </form>
    </section>
  );
}
