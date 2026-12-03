import { useEffect, useState } from 'react'

export function useLoad(loader) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ data: null, error: '', loading: true })

  useEffect(() => {
    const request = new AbortController()
    setState({ data: null, error: '', loading: true })
    loader(request.signal).then(data => {
      if (!request.signal.aborted) setState({ data, error: '', loading: false })
    }).catch(error => {
      if (!request.signal.aborted) setState({ data: null, error: error.message, loading: false })
    })
    return () => request.abort()
  }, [loader, attempt])

  return { ...state, retry: () => setAttempt(current => current + 1) }
}
