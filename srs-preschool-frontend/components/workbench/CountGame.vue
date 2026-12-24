<script setup>
const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const { classId } = useWorkbench()
const { say } = useSpeech()
const names = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const max = classId.value === 1 ? 5 : 10
const rounds = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, 5).map((count, i) => {
  const low = Math.max(1, Math.min(max - 3, count - Math.floor(Math.random() * 4)))
  return { count, picture: props.items[i % props.items.length], choices: [0, 1, 2, 3].map(n => low + n) }
})
const index = ref(0)
const right = ref(false)
const wrong = ref([])
const slips = ref(0)
const round = computed(() => rounds[index.value])
function answer(value) {
  if (right.value) return
  if (value !== round.value.count) { if (!wrong.value.includes(value)) { wrong.value.push(value); slips.value++ } return }
  right.value = true
  say(names[value])
  setTimeout(() => { if (index.value === rounds.length - 1) return emit('finish', slips.value < 2 ? 3 : 2); index.value++; right.value = false; wrong.value = [] }, 1200)
}
</script>

<template>
  <div class="mx-auto max-w-2xl text-center">
    <h2 class="text-3xl sm:text-4xl">How many can you see?</h2>
    <div :key="index" class="mt-6 flex min-h-64 flex-wrap content-center items-center justify-center gap-3 rounded-5xl bg-white p-6 shadow-soft" role="img" :aria-label="'Pictures to count'" :data-count="round.count"><span v-for="n in round.count" :key="n" class="pop-in text-6xl sm:text-7xl" :style="{ animationDelay: `${n * 80}ms` }">{{ round.picture }}</span></div>
    <div class="mt-6 grid grid-cols-4 gap-3"><button v-for="(value, i) in round.choices" :key="value" type="button" :data-answer="value" class="h-20 rounded-3xl font-display text-4xl font-extrabold text-navy-900 transition hover:-translate-y-1" :class="[themeAt(i).strong, { 'shake opacity-30': wrong.includes(value), 'pop-in ring-8 ring-mint-400': right && value === round.count }]" @click="answer(value)">{{ value }}</button></div>
    <p class="mt-5 h-7 text-xl font-semibold" aria-live="polite">{{ right ? `Yes! ${names[round.count]}` : wrong.length ? 'Count again slowly.' : '' }}</p>
  </div>
</template>
