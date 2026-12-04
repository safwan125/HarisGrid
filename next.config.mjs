/** @type {(phase: string) => import('next').NextConfig} */
const config = (phase) => ({
  reactStrictMode: true,
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
  devIndicators: false,
});
export default config;
