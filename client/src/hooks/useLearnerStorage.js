import { useState } from 'react'

export function readLearnerValue(userId, field, initialValue) {
  try {
    const stored = localStorage.getItem('skillsbridge:' + userId + ':' + field)
    return stored === null ? initialValue : JSON.parse(stored)
  } catch {
    return initialValue
  }
}

export function useLearnerStorage(userId, field, initialValue) {
  const key = 'skillsbridge:' + userId + ':' + field
  const [value, setValue] = useState(() => readLearnerValue(userId, field, initialValue))
  function save(nextValue) {
    localStorage.setItem(key, JSON.stringify(nextValue))
    setValue(nextValue)
  }
  return [value, save]
}
