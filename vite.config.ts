import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** GitHub project pages need a subpath; user/org root sites do not. */
function baseForGitHubPages(): string {
  const [, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
  if (!repo) return '/'
  if (repo.endsWith('.github.io')) return '/'
  return `/${repo}/`
}

// https://vite.dev/config/
export default defineConfig({
  base: baseForGitHubPages(),
  plugins: [react(), tailwindcss()],
})
