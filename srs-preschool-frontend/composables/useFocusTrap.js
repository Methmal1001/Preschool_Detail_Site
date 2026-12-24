const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])'
let locks = 0

/** Keeps keyboard focus inside an open dialog, closes on Escape, locks page scroll and restores focus. */
export function useFocusTrap(container, isOpen, close) {
  let previous = null
  const onKey = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); return close() }
    if (event.key !== 'Tab' || !container.value) return
    const items = [...container.value.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null)
    if (!items.length) return event.preventDefault()
    const first = items[0]
    const last = items.at(-1)
    if (event.shiftKey && (document.activeElement === first || document.activeElement === container.value)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }
  const release = () => {
    if (!previous) return
    locks--
    if (!locks) document.documentElement.style.overflow = ''
    previous.focus?.()
    previous = null
  }
  watch(isOpen, async (open) => {
    if (!import.meta.client) return
    if (!open) return release()
    previous = document.activeElement || document.body
    locks++
    document.documentElement.style.overflow = 'hidden'
    await nextTick()
    container.value?.focus()
  }, { immediate: true, flush: 'post' })
  onBeforeUnmount(release)
  return { onKey }
}
