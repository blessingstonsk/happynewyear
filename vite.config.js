import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Link previews (WhatsApp, iMessage, X…) need absolute URLs. The address is
 * taken from VITE_SITE_URL, or from the host's own build variables.
 */
function siteUrl(env) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      const url = env.VITE_SITE_URL || (vercel && `https://${vercel}`) || process.env.URL || ''
      const base = url ? `${url.replace(/\/+$/, '')}/` : './'
      const out = html.replaceAll('__SITE__', base)
      return url ? out : out.replace(/^.*data-needs-site.*\n/gm, '')
    },
  }
}

export default defineConfig(({ mode }) => ({
  // Relative base: works at a domain root or in a sub-folder such as GitHub Pages.
  base: './',
  plugins: [react(), tailwindcss(), siteUrl(loadEnv(mode, process.cwd(), 'VITE_'))],
}))
