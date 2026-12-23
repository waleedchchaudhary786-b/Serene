import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Goes to the part of the page named after the # in the link, once the page has slid in. */
export function useHashSpot() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 750)
    return () => clearTimeout(t)
  }, [hash])
}
