/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Serve modern image formats (smaller transfer, same visual resolution).
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Trim unused icon/animation exports at compile time without changing UI.
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
