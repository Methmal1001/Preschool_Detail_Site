<script setup>
const props = defineProps({ words: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const { say, supported } = useSpeech()
const questions = shuffle(props.words).slice(0, 6).map(word => ({ word, choices: shuffle([word, ...shuffle(props.words.filter(w => w.en !== word.en)).slice(0, 3)]) }))
const index = ref(0)
const picked = ref(null)
const wrong = ref([])
const mistakes = ref(0)
const current = computed(() => questions[index.value])
function pick(choice) {
  if (picked.value) return
  if (choice.en !== current.value.word.en) { if (!wrong.value.includes(choice.en)) { wrong.value.push(choice.en); mistakes.value++ } return }
  picked.value = choice.en
  say(choice.en)
  setTimeout(() => {
    if (index.value === questions.length - 1) return emit('finish', mistakes.value === 0 ? 3 : mistakes.value < 4 ? 2 : 1)
    index.value++
    picked.value = null
    wrong.value = []
  }, 1000)
}
</script>

<template>
  <div class="mx-auto max-w-2xl text-center">
    <div class="mb-6 h-3 overflow-hidden rounded-full bg-white" role="progressbar" aria-label="Progress" :aria-valuenow="index" aria-valuemin="0" :aria-valuemax="questions.length"><div class="h-full rounded-full bg-mint-400 transition-all duration-500" :style="{ width: `${(index + (picked ? 1 : 0)) / questions.length * 100}%` }" /></div>
    <h2 class="text-3xl sm:text-4xl">Find: <span class="text-sky-600">{{ current.word.en }}</span></h2>
    <UiButton v-if="supported" class="mt-4" size="lg" variant="sun" icon="Volume2" @click="say(current.word.en)">Listen</UiButton>
    <ul class="mt-7 grid grid-cols-2 gap-4"><li v-for="choice in current.choices" :key="`${index}-${choice.en}`">
      <button type="button" :aria-label="`Picture: ${choice.si}`" :data-word="choice.en" class="grid aspect-square w-full place-items-center rounded-4xl bg-white text-[5rem] shadow-soft transition hover:-translate-y-1 sm:aspect-[4/3] sm:text-[7rem]" :class="{ 'pop-in !bg-mint-200 ring-8 ring-mint-400': picked === choice.en, 'shake opacity-40': wrong.includes(choice.en) }" @click="pick(choice)">{{ choice.picture }}</button>
    </li></ul>
    <p class="mt-5 h-7 text-lg font-semibold" aria-live="polite">{{ picked ? 'Yes, that is right!' : wrong.length ? 'Not that one. Try again!' : '' }}</p>
  </div>
</template>
