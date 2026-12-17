import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Interface language comes from a cookie (see src/i18n/request.ts), not the URL.
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Covers and thumbnails are served from object storage (MinIO locally, R2 or
// S3 in production). Only that host may be optimised by next/image; an open
// `**` pattern would let anyone use this server as an image proxy.
const storageUrl = new URL(
  process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:9000/openshelf'
);

// Local MinIO lives on localhost, which the image optimiser refuses by default.
// Allow it only when storage itself is local.
const storageIsLocal = ['localhost', '127.0.0.1', '::1', 'minio'].includes(storageUrl.hostname);

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowLocalIP: storageIsLocal,
    remotePatterns: [
      {
        protocol: storageUrl.protocol.replace(':', '') as 'http' | 'https',
        hostname: storageUrl.hostname,
        port: storageUrl.port,
        pathname: `${storageUrl.pathname.replace(/\/$/, '')}/**`,
      },
    ],
  },
};

export default withNextIntl(nextConfig);
