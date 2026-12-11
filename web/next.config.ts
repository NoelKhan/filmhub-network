import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pin the workspace root to this folder so a lockfile in a parent directory is ignored.
  // /api/* is proxied to the backend by src/app/api/[...path]/route.ts (API_URL, read at runtime).
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
