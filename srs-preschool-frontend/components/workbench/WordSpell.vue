<script setup>
const props = defineProps({ words: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const { say, supported } = useSpeech()
const short = props.words.filter(w => /^[a-z]{2,9}$/i.test(w.en))
const list = shuffle(short.length ? short : props.words).slice(0, 5)
const index = ref(0)
const placed = ref([])
const slips = ref(0)
const wrong = ref(-1)
const word = computed(() => list[index.value])
const target = computed(() => word.value.en.toLowerCase().split(''))
const tiles = computed(() => shuffle(target.value.map((letter, id) => ({ letter, id }))))
const complete = computed(() => placed.value.length === target.value.length)
function place(tile) {
  if (complete.value || placed.value.includes(tile)) return
  if (tile.letter !== target.value[placed.value.length]) { wrong.value = tile.id; slips.value++; setTimeout(() => { wrong.value = -1 }, 350); return }
  placed.value = [...placed.value, tile]
  if (!complete.value) return
  say(word.value.en)
  setTimeout(() => {
    if (index.value === list.length - 1) return emit('finish', slips.value < 3 ? 3 : slips.value < 9 ? 2 : 1)
    index.value++
    placed.value = []
  }, 1200)
}
</script>

<template>
  <div class="mx-auto max-w-2xl text-center">
    <p class="text-xl">Tap the letters in order.</p>
    <div class="mt-5 rounded-5xl bg-white p-6 shadow-soft sm:p-10">
      <span :key="index" class="pop-in block text-[6rem] leading-none sm:text-[8rem]">{{ word.picture }}</span><p lang="si" class="mt-3 text-2xl font-semibold">{{ word.si }}</p>
      <div class="mt-6 flex flex-wrap justify-center gap-2" aria-live="polite" :aria-label="`${placed.map(t => t.letter).join('')}`"><span v-for="(letter, i) in target" :key="i" class="grid h-12 w-10 place-items-center rounded-2xl border-b-4 font-display text-3xl font-extrabold uppercase text-navy-900 sm:h-16 sm:w-14 sm:text-4xl" :class="placed[i] ? 'pop-in border-mint-400 bg-mint-100' : 'border-navy-400 bg-sky-50'">{{ placed[i]?.letter }}</span></div>
    </div>
    <div class="mt-7 flex flex-wrap justify-center gap-3"><button v-for="(tile, i) in tiles" :key="`${index}-${tile.id}`" type="button" :data-letter="tile.letter" :disabled="placed.includes(tile)" class="h-14 w-14 rounded-2xl font-display text-3xl font-extrabold uppercase text-navy-900 shadow-soft transition hover:-translate-y-1 disabled:scale-75 disabled:opacity-20 sm:h-16 sm:w-16" :class="[themeAt(i).strong, { shake: wrong === tile.id }]" @click="place(tile)">{{ tile.letter }}</button></div>
    <UiButton v-if="supported" class="mt-7" variant="white" icon="Volume2" @click="say(word.en)">Listen</UiButton>
    <p class="mt-4 font-semibold">Word {{ index + 1 }} of {{ list.length }}</p>
  </div>
</template>
