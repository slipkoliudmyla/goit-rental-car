import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container" style={{ textAlign: 'center', paddingBlock: 100 }}>
      <h1>Car not found</h1>
      <p style={{ marginBlock: '16px 24px' }}>This page or vehicle is no longer available.</p>
      <Link className="button button-primary" href="/catalog">
        Back to catalog
      </Link>
    </section>
  );
}
