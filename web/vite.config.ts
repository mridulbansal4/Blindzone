import { defineConfig } from "vite"

// The engine lives in ../Assets/Scripts/core and is imported as-is.
export default defineConfig({
  base: "./",
  server: { port: 5178, fs: { allow: [".."] } },
  build: { outDir: "dist", target: "es2021", chunkSizeWarningLimit: 700 },
})
