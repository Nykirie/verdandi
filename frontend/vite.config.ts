import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    base: "/app/",
    plugins: [react(), tailwindcss()],
    server: {
        port: 5173,
        proxy: {
            "/api": "http://localhost:8080",
            // the studio page /{slug} and its built styles and fonts come from Spring
            "^/(?!app$)[a-z0-9-]+$": "http://localhost:8080",
            "/app/page.css": "http://localhost:8080",
            "/app/assets": "http://localhost:8080",
        },
    },
    test: { environment: "jsdom", setupFiles: "./src/test/setup.ts" },
    build: {
        outDir: "../target/classes/static/app",
        emptyOutDir: true,
        rollupOptions: {
            input: { main: "index.html", page: "src/page.css" },
            output: {
                // the Thymeleaf templates link the studio page's styles by this name
                assetFileNames: (asset) =>
                    asset.names.includes("page.css")
                        ? "page.css"
                        : "assets/[name]-[hash][extname]",
            },
        },
    },
});
