import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages project sites are served from /<repository>/.
// Relative asset URLs make the same dist/ work there and at a domain root.
// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [react(), tailwindcss()]

  try {
    // @ts-expect-error -- preview-only picker plugin ships without type declarations
    const m = await import('./.vite-source-tags.js')
    plugins.push(m.sourceTags())
  } catch (error) {
    // The optional picker is absent in ordinary GitHub Pages checkouts.
    console.debug('Optional source-tags plugin unavailable; continuing without it.', error)
  }

  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_'])
  const processEnvDefines: Record<string, string> = {}
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value)
  }

  return {
    base: './',
    plugins,
    server: { host: true, allowedHosts: true as const },
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: processEnvDefines,
  }
})
