let resolver = null

/** `await confirm({ title, message, action, danger })` resolves to true or false. */
export function useConfirm() {
  const dialog = useState('confirm', () => null)
  const confirm = options => new Promise((resolve) => {
    resolver = resolve
    dialog.value = options
  })
  const answer = (value) => {
    dialog.value = null
    resolver?.(value)
    resolver = null
  }
  return { dialog, confirm, answer }
}
