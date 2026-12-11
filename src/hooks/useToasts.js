import { useCallback, useState } from 'react'

export default function useToasts() {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const toast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random()
      // Keep at most 3 on screen; newest replaces oldest
      setToasts((t) => [...t.slice(-2), { id, message, type }])
      setTimeout(() => dismiss(id), 1800)
    },
    [dismiss],
  )

  return { toasts, toast, dismiss }
}
