import { useEffect, useState } from 'react'

// Hash-based routing keeps deep links and browser back/forward working without a router dependency.
function read() {
  const h = window.location.hash.replace(/^#\/?/, '')
  return h || 'overview'
}

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => {
      setRoute(read())
      document.getElementById('main-scroll')?.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function navigate(path: string) {
  window.location.hash = '/' + path
}
