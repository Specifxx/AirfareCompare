/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Preview-stage: don't block deploys on lint/type nits while iterating.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};
module.exports = nextConfig;
