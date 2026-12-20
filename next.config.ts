import type { NextConfig } from 'next';

const config: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'ac.goit.global', pathname: '/car-rental-task/**' },
    ],
  },
  poweredByHeader: false,
};

export default config;
