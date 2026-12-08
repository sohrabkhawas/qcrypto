import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Inlined into the client bundle at build time, same as NEXT_PUBLIC_* vars,
  // just without that prefix. The film's canvas code reads this in the browser
  // to fetch sprite sheets from Cloudflare R2. See lib/cdn.ts.
  env: {
    CF_SHEETS_BASEURL: process.env.CF_SHEETS_BASEURL
  },
  async redirects() {
    return [
      { source: '/news', destination: '/intel?tab=news', permanent: true },
      { source: '/experts', destination: '/intel?tab=expert', permanent: true },
      { source: '/soon/check', destination: '/check', permanent: true }
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
        ]
      }
    ];
  }
};

export default nextConfig;
