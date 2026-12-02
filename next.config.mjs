/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/soins/drainage-lymphatique", destination: "/prestations/drainage-lymphatique-corps", permanent: true },
      { source: "/soins/:slug", destination: "/prestations/drainage-lymphatique-corps", permanent: true },
    ];
  },
  images: {
    // Miniatures des publications Instagram (pied de page)
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
  },
};
export default nextConfig;
