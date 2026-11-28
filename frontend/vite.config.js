import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/** Demo build: inline the JS and CSS into one self-contained demo.html that works from file://. */
function singleFileDemo() {
  return {
    name: 'single-file-demo',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html']
      let source = html.source
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type === 'chunk') {
          const code = item.code.replace(/<\/script/gi, '<\\/script')
          source = source.replace(new RegExp(`<script[^>]*src="[^"]*${name}"[^>]*></script>`),
            () => `<script type="module">${code}</script>`)
        } else if (name.endsWith('.css')) {
          source = source.replace(new RegExp(`<link[^>]*href="[^"]*${name}"[^>]*>`),
            () => `<style>${item.source}</style>`)
        } else continue
        delete bundle[name]
      }
      delete bundle['index.html']
      this.emitFile({ type: 'asset', fileName: 'demo.html', source })
    },
  }
}

export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'
  return {
    plugins: [vue(), demo && singleFileDemo()],
    base: demo ? './' : '/',
    server: {
      proxy: { '/api': 'http://127.0.0.1:5000' },
    },
    build: demo
      ? {
          outDir: '../demo',
          emptyOutDir: true,
          assetsInlineLimit: Infinity,
          cssCodeSplit: false,
          modulePreload: false,
          rollupOptions: { output: { inlineDynamicImports: true } },
        }
      : {},
  }
})
