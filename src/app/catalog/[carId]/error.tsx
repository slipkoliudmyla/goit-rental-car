'use client';

import { ErrorState } from '@/components/Status';

export default function DetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container" style={{ paddingBlock: 60 }}>
      <ErrorState message="Could not load car details. Please try again." retry={reset} />
    </div>
  );
}
