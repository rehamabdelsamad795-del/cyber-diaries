/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: `${process.env.API_INTERNAL_URL || "http://localhost:5080"}/api/:path*`
    }];
  },
  poweredByHeader: false,
  reactStrictMode: true
};
export default nextConfig;
