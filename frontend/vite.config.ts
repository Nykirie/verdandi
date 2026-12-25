import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    base: "/app/",
    plugins: [react(), tailwindcss()],
    server: {
        port: 5173,
        proxy: { "/api": "http://localhost:8080" },
    },
    test: { environment: "jsdom", setupFiles: "./src/test/setup.ts" },
    build: { outDir: "../target/classes/static/app", emptyOutDir: true },
});
