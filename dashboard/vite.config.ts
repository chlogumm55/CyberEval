
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// ==========================================
// CYBEREVAL VITE CONFIGURATION
// ==========================================

export default defineConfig({

    // ======================================
    // REACT SUPPORT
    // ======================================

    plugins: [
        react()
    ],

    // ======================================
    // CLOUDFLARE PAGES COMPATIBILITY
    // ======================================

    base: "/",

    // ======================================
    // DEVELOPMENT SERVER
    // ======================================

    server: {
        port: 5173,
        open: true
    },

    // ======================================
    // PRODUCTION BUILD
    // ======================================

    build: {

        outDir: "dist",

        assetsDir: "assets",

        emptyOutDir: true,

        sourcemap: false,

        minify: true,

        cssCodeSplit: true,

        reportCompressedSize: true,

        chunkSizeWarningLimit: 500,

        // ==================================
        // JAVASCRIPT CODE SPLITTING
        // ==================================

        rolldownOptions: {

            output: {

                strictExecutionOrder: true,

                codeSplitting: {

                    groups: [

                        // React framework

                        {
                            name: "react-vendor",

                            test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,

                            priority: 30
                        },

                        // Research charts

                        {
                            name: "charts-vendor",

                            test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/,

                            priority: 20
                        },

                        // Dashboard icons

                        {
                            name: "icons-vendor",

                            test: /[\\/]node_modules[\\/]lucide-react[\\/]/,

                            priority: 15
                        },

                        // Remaining dependencies

                        {
                            name: "vendor",

                            test: /[\\/]node_modules[\\/]/,

                            priority: 10
                        }
                    ]
                }
            }
        }
    },

    // ======================================
    // PRODUCTION PREVIEW SERVER
    // ======================================

    preview: {
        port: 4173,
        open: true
    }
});
