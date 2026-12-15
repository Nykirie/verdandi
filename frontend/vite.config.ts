import react from "@vitejs/plugin-react";
import {defineConfig} from "vite";

export default defineConfig({
    base: "/app/",
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {"/api": "http://localhost:8080"}
    },
    build: {outDir: "../target/classes/static/app", emptyOutDir: true}
})
