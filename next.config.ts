import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The tortoise's page moved when its name was corrected (Texas, not Teksas).
  redirects: async () => [{ source: '/teksas', destination: '/texas', permanent: true }],
};

export default nextConfig;
