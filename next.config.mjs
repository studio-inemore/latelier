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
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://*.stripe.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com https://js.stripe.com data:",
            "img-src 'self' data: blob: https://*.cdninstagram.com https://*.fbcdn.net https://*.stripe.com",
            "connect-src 'self' https://api.stripe.com https://*.stripe.com https://m.stripe.com ws://localhost:* wss://localhost:*",
            "frame-src https://js.stripe.com https://hooks.stripe.com https://*.stripe.com",
            "worker-src 'self' blob:",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
          ].join("; ") },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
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
