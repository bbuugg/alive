import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // instrumentationHook: true, // 在某些版本中需要开启
  }
};

export default nextConfig;
