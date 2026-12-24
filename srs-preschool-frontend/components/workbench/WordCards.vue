<script setup>
const props = defineProps({ words: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const index = ref(0)
const flipped = ref(false)
const { say, supported } = useSpeech()
const word = computed(() => props.words[index.value])
const go = (step) => {
  if (step > 0 && index.value === props.words.length - 1) return emit('finish', 3)
  index.value = Math.max(0, index.value + step)
  flipped.value = false
}
</script>

<template>
  <div class="mx-auto max-w-xl text-center">
    <button type="button" class="block w-full rounded-5xl [perspective:1200px]" :aria-label="flipped ? `${word.si}. Turn the card back` : `${word.en}. Turn the card to see it in Sinhala`" data-test="card" @click="flipped = !flipped">
      <span class="relative block h-72 w-full transition-transform duration-500 [transform-style:preserve-3d] sm:h-96" :class="{ '[transform:rotateY(180deg)]': flipped }">
        <span class="absolute inset-0 flex flex-col items-center justify-center rounded-5xl bg-white shadow-lift [backface-visibility:hidden]"><span :key="index" class="pop-in text-[7rem] leading-none sm:text-[10rem]">{{ word.picture }}</span><span class="mt-5 font-display text-5xl font-extrabold text-navy-900 sm:text-6xl">{{ word.en }}</span></span>
        <span class="scope-light absolute inset-0 flex flex-col items-center justify-center rounded-5xl bg-sun-300 shadow-lift [backface-visibility:hidden] [transform:rotateY(180deg)]"><span class="text-7xl">{{ word.picture }}</span><span lang="si" class="mt-6 font-display text-5xl font-extrabold leading-snug text-navy-900 sm:text-6xl">{{ word.si }}</span></span>
      </span>
    </button>
    <p class="mt-4">Tap the card to see it in Sinhala.</p>
    <div class="mt-5 flex items-center justify-center gap-3">
      <button type="button" class="icon-btn !h-14 !w-14 bg-white shadow-soft disabled:opacity-30" aria-label="Previous word" :disabled="!index" @click="go(-1)"><UiIcon name="ArrowLeft" :size="24" /></button>
      <UiButton v-if="supported" size="lg" variant="sun" icon="Volume2" @click="say(word.en)">Listen</UiButton>
      <button type="button" class="icon-btn !h-14 !w-14 bg-white shadow-soft" :aria-label="index === words.length - 1 ? 'Finish' : 'Next word'" data-test="next-word" @click="go(1)"><UiIcon :name="index === words.length - 1 ? 'Check' : 'ArrowRight'" :size="24" /></button>
    </div>
    <p class="mt-5 font-semibold tabular-nums">{{ index + 1 }} of {{ words.length }}</p>
  </div>
</template>
