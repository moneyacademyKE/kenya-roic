import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
    ssr: true,
    server: {
        preset: "cloudflare-module",
        baseURL: "/nse"
    },
    vite: {
        build: {
            rollupOptions: {
                external: ["cloudflare:workers"]
            }
        }
    }
});
