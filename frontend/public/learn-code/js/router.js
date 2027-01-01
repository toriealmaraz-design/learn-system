const routes = []

export function route(pattern, handler) {
  routes.push({ parts: pattern.split('/').filter(Boolean), handler })
}

function currentSegments() {
  return location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(decodeURIComponent)
}

function match(segments) {
  for (const { parts, handler } of routes) {
    if (parts.length !== segments.length) continue
    const params = {}
    const hit = parts.every((part, i) => {
      if (part.startsWith(':')) {
        params[part.slice(1)] = segments[i]
        return true
      }
      return part === segments[i]
    })
    if (hit) return { handler, params }
  }
  return null
}

export function navigate(path) {
  location.hash = '#/' + path
}

export function startRouter(render) {
  const fire = () => render(match(currentSegments()))
  addEventListener('hashchange', fire)
  fire()
}
