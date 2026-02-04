import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  // Support large file uploads
  experimental: {
    serverActions: {
      bodySizeLimit: '5gb',
    },
  },

  // Map /data/* URL to the /api/data/* endpoint
  async rewrites() {
    return [
      {
        source: '/data/:path*',
        destination: '/api/data/:path*',
      },
    ];
  },
};

export default nextConfig;
