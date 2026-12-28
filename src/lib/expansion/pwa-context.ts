/** Only the installed/published app owns offline app-shell caching, never a development or editor preview. */
export function shouldDisableAppWorker(production: boolean, hostname: string, iframe: boolean, search: string) {
  const host = hostname.toLowerCase()
  const platformDomain = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
  const label = host.split('.')[0]
  return !production || iframe || new URLSearchParams(search).get('sw') === 'off' ||
    (platformDomain && (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) || /^project--.+-dev$/.test(label))) ||
    ['lovableproject.com', 'lovableproject-dev.com', 'beta.lovable.dev'].some(domain => host === domain || host.endsWith(`.${domain}`))
}
