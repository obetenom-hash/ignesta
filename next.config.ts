import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets devices on the same Wi-Fi (phones, tablets) load the dev server via
  // its LAN IP without the dev server's cross-origin chunk protection
  // returning 403s and silently breaking hydration. Update/add IPs here if
  // your machine's LAN address changes (check with `ipconfig`).
  allowedDevOrigins: ["10.70.187.40"],
};

export default nextConfig;
