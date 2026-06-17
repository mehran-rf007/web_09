/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // sharp در سرور برای پردازش تصویر استفاده می‌شود
  experimental: {
    serverComponentsExternalPackages: ["sharp"],
  },
};

export default nextConfig;
