import { useEffect, useState } from 'react'

// useState that survives page refreshes.
export default function useLocalStorage(key, initialValue) {
  const init = () => (typeof initialValue === 'function' ? initialValue() : initialValue)
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : init()
    } catch {
      return init()
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked – app still works, data just won't persist */
    }
  }, [key, value])

  return [value, setValue]
}
