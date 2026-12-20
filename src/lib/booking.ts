import type { BookingRequest } from '@/types/car';

export interface BookingDraft {
  name: string;
  email: string;
  date: string;
  comment: string;
}

/** The API supports name, email and an optional comment; the preferred date is included in the comment. */
export function bookingPayload(draft: BookingDraft): BookingRequest {
  const comment = [draft.date ? `Preferred booking date: ${draft.date}` : '', draft.comment.trim()]
    .filter(Boolean)
    .join('\n');
  return { name: draft.name.trim(), email: draft.email.trim(), ...(comment ? { comment } : {}) };
}
