import { useEffect, useState } from 'react'
import { fetcher } from '../services/api'

export function useApi(path, options = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let canceled = false

    async function load() {
      setLoading(true)
      try {
        const result = await fetcher(path, options)
        if (!canceled) {
          setData(result)
          setError(null)
        }
      } catch (err) {
        if (!canceled) {
          setError(err)
        }
      } finally {
        if (!canceled) setLoading(false)
      }
    }

    load()

    return () => {
      canceled = true
    }
  }, [path])

  return { data, loading, error }
}
