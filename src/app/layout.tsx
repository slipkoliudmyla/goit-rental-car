import type { Metadata } from 'next';
import Header from '@/components/Header';
import Providers from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'RentalCar — Find your perfect rental car', template: '%s | RentalCar' },
  description:
    'Explore rental cars, compare prices and mileage, and send a booking request for your next journey.',
  applicationName: 'RentalCar',
  openGraph: {
    type: 'website',
    siteName: 'RentalCar',
    title: 'RentalCar',
    description: 'Reliable and budget-friendly car rentals for any journey.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Providers>
          <Header />
          <main id="main-content">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
