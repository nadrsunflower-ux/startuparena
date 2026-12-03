import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 발표 화면에 Next 개발 표시가 뜨지 않게
  devIndicators: false,
};

export default nextConfig;
