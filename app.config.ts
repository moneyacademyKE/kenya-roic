import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
    ssr: true,
    server: {
        preset: "cloudflare-module"
    },
    vite: {
        base: "/nse",
        build: {
            rollupOptions: {
                external: ["cloudflare:workers"]
            }
        }
    }
});
