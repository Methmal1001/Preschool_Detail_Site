<script setup>
const props = defineProps({ words: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const { say } = useSpeech()
const words = shuffle(props.words).slice(0, 6)
const cards = shuffle(words.flatMap(w => [{ id: `${w.en}-p`, en: w.en, face: w.picture, picture: true }, { id: `${w.en}-w`, en: w.en, face: w.en }]))
const open = ref([])
const matched = ref([])
const turns = ref(0)
function turn(card) {
  if (open.value.length === 2 || open.value.includes(card) || matched.value.includes(card.en)) return
  open.value = [...open.value, card]
  if (open.value.length < 2) return
  turns.value++
  const [a, b] = open.value
  if (a.en === b.en) { matched.value.push(a.en); open.value = []; say(a.en); if (matched.value.length === words.length) setTimeout(() => emit('finish', turns.value <= words.length + 4 ? 3 : 2), 1000) }
  else setTimeout(() => { open.value = [] }, 950)
}
const shown = card => open.value.includes(card) || matched.value.includes(card.en)
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <p class="mb-6 text-center text-xl">Match each picture with its word.</p>
    <ul class="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4"><li v-for="(card, i) in cards" :key="card.id">
      <button type="button" class="block w-full rounded-3xl [perspective:800px]" :aria-label="shown(card) ? card.en : `Hidden card ${i + 1}`" :data-pair="card.en" @click="turn(card)">
        <span class="relative block aspect-square w-full transition-transform duration-300 [transform-style:preserve-3d]" :class="{ '[transform:rotateY(180deg)]': shown(card) }">
          <span class="scope-light absolute inset-0 grid place-items-center rounded-3xl text-navy-900 [backface-visibility:hidden]" :class="themeAt(i).strong"><UiIcon name="Star" :size="32" /></span>
          <span class="absolute inset-0 grid place-items-center rounded-3xl bg-white p-1 text-center font-display font-bold text-navy-900 shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]" :class="[card.picture ? 'text-6xl' : 'text-base xs:text-lg sm:text-2xl', { 'ring-4 ring-mint-400': matched.includes(card.en) }]">{{ card.face }}</span>
        </span>
      </button>
    </li></ul>
    <p class="mt-6 text-center font-semibold" aria-live="polite">{{ matched.length }} of {{ words.length }} pairs found</p>
  </div>
</template>
