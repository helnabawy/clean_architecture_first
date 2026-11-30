import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const cms = new URL(process.env.CMS_URL ?? 'http://localhost:3000')

const nextConfig: NextConfig = {
  // pnpm hoists `next` to the workspace root.
  turbopack: { root: path.resolve(dirname, '../..') },
  // The Docker image (Dockerfile) builds a self-contained server; tracing starts at the monorepo root so workspace packages are included.
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const, outputFileTracingRoot: path.resolve(dirname, '../..') } : {}),
  transpilePackages: ['@platform/theme'],
  images: {
    remotePatterns: [{ protocol: cms.protocol.replace(':', '') as 'http' | 'https', hostname: cms.hostname, port: cms.port, pathname: '/api/media/file/**' }],
    formats: ['image/avif', 'image/webp'],
    // 75 is the default; 90 is for full-bleed renders such as a campaign's image slider.
    qualities: [75, 90],
    // A local CMS resolves to a private IP; allow that only when the CMS really is local.
    dangerouslyAllowLocalIP: ['localhost', '127.0.0.1'].includes(cms.hostname),
  },
  // Only production (APP_ENV=production, or Vercel production) is indexable.
  async headers() {
    if ((process.env.APP_ENV ?? process.env.VERCEL_ENV) === 'production') return []
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  },
  devIndicators: false,
  poweredByHeader: false,
}

export default nextConfig
