let nextId = 1

export function useToast() {
  const toasts = useState('toasts', () => [])
  const dismiss = (id) => { toasts.value = toasts.value.filter(toast => toast.id !== id) }
  const push = (type, message) => {
    if (import.meta.server) return
    const id = nextId++
    toasts.value = [...toasts.value.slice(-2), { id, type, message }]
    setTimeout(() => dismiss(id), type === 'error' ? 8000 : 4500)
  }
  return { toasts, dismiss, success: message => push('success', message), error: message => push('error', message) }
}
