import { createHash } from 'node:crypto'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// Reuse the static hosting policy when previewing the production build locally.
const headers = Object.fromEntries(
  readFileSync(new URL('./public/_headers', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const index = line.indexOf(':')
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
    }),
)
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'offline-academy',
      apply: 'build',
      generateBundle: {
        order: 'post',
        handler(_,bundle) {
          const files = ['index.html','favicon.svg','phishingshield.svg','manifest.webmanifest','shield-192.png','shield-512.png',
            ...Object.keys(bundle).filter(name => /^assets\/.*\.(js|css|woff2?)$/.test(name))]
          const worker = readFileSync('offline-worker.js','utf8')
          const hash = createHash('sha256').update(worker)
          for (const name of files) {
            const file = bundle[name]
            hash.update(name).update(file ? file.code ?? file.source : readFileSync('public/'+name))
          }
          const version = 'ps-academy-'+hash.digest('hex').slice(0,16)
          this.emitFile({ type:'asset', fileName:'sw.js', source:
            'const CACHE_NAME = '+JSON.stringify(version)+';\nconst PUBLIC_FILES = '+
            JSON.stringify(files.map(name=>'/'+name))+';\n'+worker })
        },
      },
    },
    {
      name: 'production-policy',
      apply: 'build',
      transformIndexHtml(html) {
        const policy = headers['Content-Security-Policy'].split('; frame-ancestors')[0]
        return html.replace(
          '<head>',
          '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">',
        )
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: ['index.html', 'privacy.html'],
      output: {
        codeSplitting: {
          groups: [
            { name: 'academy-content', test: /[\\/]src[\\/]academy[\\/]data[\\/]/ },
            { name: 'translations', test: /[\\/]src[\\/]messages\.json$/ },
          ],
        },
      },
    },
  },
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': headers['Permissions-Policy'],
    },
    watch: { ignored: ['**/server/data/**'] },
    fs: { deny: ['**/*.sqlite*', '.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/server/**'] },
    proxy: { '/api': 'http://127.0.0.1:8791' },
  },
  preview: { headers, proxy: { '/api': 'http://127.0.0.1:8791' } },
})
