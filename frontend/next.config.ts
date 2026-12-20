import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
   images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "http",           // Must be http (your image is http)
        hostname: "localhost",      // Must be localhost
        port: "5000",               // Key: your backend port
        pathname: "/uploads/**",    // Must cover /uploads/ 下所有路径
      },
      {
      protocol: "https",
      hostname: "https://dsprimecart.up.railway.app",  
      pathname: "/uploads/**",
    },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  
};

export default nextConfig;
