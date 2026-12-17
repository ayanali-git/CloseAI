/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PRODUCTION_APP_URL: process.env.NEXT_PRODUCTION_APP_URL,
  },
  // output: 'export', // Removed to enable dynamic API routes
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async redirects() {
    return [
      {
        source: '/help',
        destination: '/support/help-center',
        permanent: true,
      },
      {
        source: '/support/help',
        destination: '/support/help-center',
        permanent: true,
      },
      {
        source: '/privacy-center',
        destination: '/support/privacy-center',
        permanent: true,
      },
      {
        source: '/support/terms',
        destination: '/policy/terms',
        permanent: true,
      },
      {
        source: '/support/privacy',
        destination: '/policy/privacy',
        permanent: true,
      },
      {
        source: '/support/cookies',
        destination: '/policy/cookies',
        permanent: true,
      },
      {
        source: '/policies/terms',
        destination: '/policy/terms',
        permanent: true,
      },
      {
        source: '/policies/privacy',
        destination: '/policy/privacy',
        permanent: true,
      },
      {
        source: '/policies/cookies',
        destination: '/policy/cookies',
        permanent: true,
      },
      {
        source: '/plans',
        destination: '/product/plans',
        permanent: true,
      },
      {
        source: '/pricing',
        destination: '/product/plans',
        permanent: true,
      },
      {
        source: '/product/pricing',
        destination: '/product/plans',
        permanent: true,
      },
      {
        source: '/settings',
        destination: '/#settings',
        permanent: false,
      },
      {
        source: '/upgrade',
        destination: '/product/plans',
        permanent: false,
      },
    ];
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      "bufferutil": false,
      "utf-8-validate": false,
    };
    return config;
  },
};

module.exports = nextConfig;
