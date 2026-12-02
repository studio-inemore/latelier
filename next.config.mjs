/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Miniatures des publications Instagram (pied de page)
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
  },
};
export default nextConfig;
