import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "clsx", "tailwind-merge"],
    serverActions: {
      allowedOrigins: [
        "crm.adlight.kz",
        "adlight.kz",
        "www.adlight.kz",
        "172.20.10.5:3000",
        "172.20.10.1:3000",
        "172.20.10.2:3000",
        "172.20.10.3:3000",
        "172.20.10.4:3000",
        "172.20.10.5",
        "192.168.0.15:3000",
        "192.168.0.15",
        "localhost:3000",
        "127.0.0.1:3000",
      ],
    },
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.adlight.kz",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload", // Защита от перехвата SSL (HSTS)
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "DENY", // Защита от кликджекинга (встраивания во фреймы)
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // Защита от MIME-sniffing
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block", // Защита от XSS-атак в старых браузерах
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin", // Конфиденциальность реферера
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()", // Полное отключение доступа к датчикам на уровне браузера
          },
        ],
      },
    ];
  },
};

export default nextConfig;
