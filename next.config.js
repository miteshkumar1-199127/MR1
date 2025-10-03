/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize development experience
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      // Reduce file watching overhead
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
  // Disable source maps in development for faster compilation
  productionBrowserSourceMaps: false,
}

module.exports = nextConfig
