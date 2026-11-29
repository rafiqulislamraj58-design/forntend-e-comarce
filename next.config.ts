import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // Fixes the "inferred your workspace root" warning by locking the root to this project
  outputFileTracingRoot: path.join(__dirname),

  images: {
    // Enable modern formats for faster loading
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Replace '**' with your actual image hosts (e.g., Cloudinary, AWS S3, Unsplash)
      // Keeping '**' allows any external site to use your server for image optimization
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // Optional: Removes the "X-Powered-By: Next.js" header for slightly better security
  poweredByHeader: false,
};

export default nextConfig;