import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
    // relative asset paths: works under https://jordaledb.github.io/<repo>/ whatever the repo is called
    base: "./",
    resolve: {
        alias: {
            "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
        },
    },
    server: {
        port: 5173,
    },
});
