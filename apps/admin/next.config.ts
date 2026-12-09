import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
// Racine du monorepo (pnpm workspace)
const repoRoot = path.resolve(dirname, '../..')

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@galu-cms/render'],
  // Modules Node natifs utilisés par la publication FTP/SFTP : chargés tels quels, non empaquetés.
  serverExternalPackages: ['ssh2', 'ssh2-sftp-client', 'cpu-features', 'basic-ftp'],
  outputFileTracingRoot: repoRoot,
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
  turbopack: {
    root: repoRoot,
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
