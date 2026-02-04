import { defineConfig } from "vitest/config";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [solidPlugin()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    server: {
      deps: {
        inline: [/solid-js/, /@solidjs\/router/, /@solidjs\/start/],
      },
    },
    alias: {
      "cloudflare:workers": "/Users/brixelectronics/Documents/mac/roic/src/test/cf-mock.ts",
    }
  },
  resolve: {
    alias: {
      "~": "/Users/brixelectronics/Documents/mac/roic/src",
    },
  },
});
