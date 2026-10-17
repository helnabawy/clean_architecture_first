import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  // pnpm hoists `next` to the workspace root, so Turbopack must see the whole monorepo.
  turbopack: {
    root: path.resolve(dirname, '../..'),
  },
  transpilePackages: ['@platform/theme'],
  experimental: {
    // Cookies are shared across ports, so on localhost every admin request
    // carries the landing app's draft-mode cookie. Next clears draft cookies it
    // didn't sign, which silently drops live preview back to published content
    // after the first refresh. The CMS never uses draft mode itself.
    multiZoneDraftMode: true,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
