import { defineConfig } from 'vite'

// GitHub Pages project site: repository name is the base path.
// If you rename the repo or use a custom domain, change this value.
export default defineConfig({
  base: '/test3menu/',
  build: {
    target: 'es2019',
    assetsInlineLimit: 0,
  },
})
