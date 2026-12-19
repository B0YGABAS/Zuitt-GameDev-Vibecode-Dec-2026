import { defineConfig } from 'vite'

// // https://vite.dev/config/
// export default defineConfig({
//   devtools: {
//     // Remove this `apply` property to enable devtools for build as well
//     apply: 'serve',
//   },
//   // Replace 'my-runner' with your exact GitHub repository name
//   // base: '/di-me-adik/',
//   build: {
//     // assetsDir: "",
//     minify: false,
//     cssMinify: false,
//     // rollupOptions: {
//     //   output: {
//     //     entryFileNames: "main.js",
//     //     chunkFileNames: "main.js",
//     //     assetFileNames: (assetInfo) => {
//     //       if (assetInfo.name && assetInfo.name.endsWith(".css")) {
//     //         return "style.css";
//     //       }
//     //       return "[name][extname]";
//     //     }
//     //   }
//     // }
//   }
// })

export default defineConfig(({ command }) => ({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  // Uses relative paths locally and '/di-me-adik/' when building for GitHub Pages
  base: command === 'build' ? './' : '/',
  build: {
    assetsDir: "",
    minify: false,
    cssMinify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'script.js',
        chunkFileNames: 'script.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'style.css';
          }
          return '[name][extname]';
        },
      },
    },
  },
}));
