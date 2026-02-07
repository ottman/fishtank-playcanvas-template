/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  // Transpile PlayCanvas for proper ESM support
  transpilePackages: ['playcanvas', '@playcanvas/react'],
};

module.exports = nextConfig;
