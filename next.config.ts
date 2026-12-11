import type { NextConfig } from 'next';

// Empty for local development/root sites, /johnceasar for the GitHub project site.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
if (basePath && (!basePath.startsWith('/') || basePath.startsWith('//'))) {
  throw new Error('NEXT_PUBLIC_BASE_PATH must be empty or a path such as /johnceasar');
}
const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
