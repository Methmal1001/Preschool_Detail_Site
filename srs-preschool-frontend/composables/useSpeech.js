/** Reads English aloud with the voice built into the browser. */
export function useSpeech() {
  const speaking = ref(false)
  const supported = ref(true)
  onMounted(() => { supported.value = 'speechSynthesis' in window })
  const say = (text) => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(text)
    line.lang = 'en-GB'
    line.rate = 0.8
    line.pitch = 1.1
    line.onstart = () => { speaking.value = true }
    line.onend = line.onerror = () => { speaking.value = false }
    speechSynthesis.speak(line)
  }
  onBeforeUnmount(() => { if ('speechSynthesis' in window) speechSynthesis.cancel() })
  return { say, speaking, supported }
}
