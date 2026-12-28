// // next.config.mjs
// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     unoptimized: process.env.NODE_ENV === 'development',
//     remotePatterns: [
//       { protocol: 'https', hostname: 'utfs.io' },
//       { protocol: 'https', hostname: '*.ufs.sh' },
//       { protocol: 'https', hostname: 'placehold.co' },
//       { protocol: 'https', hostname: 'images.unsplash.com' },
      
//     ],
//     formats: ['image/webp', 'image/avif'],
//     deviceSizes: [320, 480, 640, 750, 828, 1080, 1200],
//     imageSizes: [64, 96, 128, 200, 256],
//   },
//   async headers() {
//     return [
//       {
//         source: '/(.*)',
//         headers: [
//           { key: 'X-Frame-Options', value: 'DENY' },
//           { key: 'X-Content-Type-Options', value: 'nosniff' },
//           { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
//           { key: 'X-DNS-Prefetch-Control', value: 'on' },
//         ],
//       },
//     ]
//   },
// }

// export default nextConfig  // ← changed from module.exports


// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'utfs.io' },
      { protocol: 'https', hostname: '*.ufs.sh' },
      { protocol: 'https', hostname: 'placehold.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [320, 480, 640, 750, 828, 1080, 1200],
    imageSizes: [64, 96, 128, 200, 256],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig