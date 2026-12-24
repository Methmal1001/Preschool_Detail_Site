export const PLAY_ICONS = { Colouring: 'Palette', Drawing: 'Brush', Tracing: 'PenLine', Counting: 'Hash', Story: 'BookOpen', Video: 'Clapperboard' }
export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] }
  return copy
}
export const linkTo = link => link ? `/workbench/${link.replace('word-', 'words/').replace('play-', 'play/')}` : ''
