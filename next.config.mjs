/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/soins/drainage-lymphatique", destination: "/prestations/drainage-lymphatique-corps", permanent: true },
      { source: "/soins/:slug", destination: "/prestations/drainage-lymphatique-corps", permanent: true },
      { source: "/prestations/cure-drainage-lymphatique-corps", destination: "/?soin=cure-corps#reserver", permanent: true },
      { source: "/prestations/cure-drainage-lymphatique-corps-et-visage", destination: "/?soin=cure-corps-visage#reserver", permanent: true },
      { source: "/prestations/cure-drainage-lymphatique-jambes", destination: "/?soin=cure-jambes#reserver", permanent: true },
      { source: "/prestations/cure-massage-drainant-ventre", destination: "/?soin=cure-ventre#reserver", permanent: true },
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
