import type { NextConfig } from "next";
import path from "path";
import fs from "fs";

// Garantir que .env.local seja carregado (Next já faz isso pelo cwd; este fallback ajuda se o servidor for iniciado de outro diretório)
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim();
        if (key) process.env[key] = value;
      }
    }
  }
}

const nextConfig: NextConfig = {
  // Raiz do app: use cwd (sempre rodar npm run dev de dentro de dashboard-app).
  turbopack: {
    root: process.cwd(),
  },
  // Webpack (PostCSS/Tailwind): forçar context e resolução em dashboard-app (sempre rodar npm run dev de dentro de dashboard-app).
  webpack: (config) => {
    const cwd = process.cwd();
    config.context = cwd;
    const cwdModules = path.join(cwd, "node_modules");
    config.resolve.modules = [
      cwdModules,
      ...(Array.isArray(config.resolve.modules) ? config.resolve.modules : ["node_modules"]),
    ];
    return config;
  },
};

export default nextConfig;
