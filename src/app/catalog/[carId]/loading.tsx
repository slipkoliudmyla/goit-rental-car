import { Spinner } from '@/components/Status';

export default function LoadingDetails() {
  return (
    <div className="container" style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
      <Spinner label="Loading car details…" />
    </div>
  );
}
