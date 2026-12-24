<script setup>
/** Interactive timetable: the sun crosses the sky as you move through the day. */
defineProps({ title: { type: String, default: 'A day at SRS' }, text: { type: String, default: '' } })
const { content } = useSite()
const scenes = [
  { image: 'friends', alt: 'Three laughing children sitting close together', tone: 'blush' }, { image: 'letters-table', alt: 'A classroom table with wooden letters and modelling clay', tone: 'sun' },
  { image: 'reading-girl', alt: 'A young girl reading a picture book at a table', tone: 'sky' }, { image: 'rain-boots', alt: 'Children in colourful rain boots standing in a row', tone: 'mint' },
  { image: 'finger-paint', alt: 'A child’s hand painting with bright colours', tone: 'lav' }, { image: 'backpacks', alt: 'Children with bright backpacks walking together', tone: 'blush' }
]
const moments = computed(() => splitLines(content.value.day).map(([time, title = '', text = ''], i) => ({ time, title, text, ...scenes[i % scenes.length] })))
const index = ref(0)
const now = computed(() => moments.value[Math.min(index.value, moments.value.length - 1)])
const sun = computed(() => {
  const angle = Math.PI * (1 - (index.value + 0.5) / moments.value.length)
  return { left: `${50 + Math.cos(angle) * 46}%`, top: `${100 - Math.sin(angle) * 82}%` }
})
const buttons = ref([])
function onKey(event) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  index.value = (index.value + step + moments.value.length) % moments.value.length
  buttons.value[index.value]?.focus()
}
</script>

<template>
  <section class="overflow-hidden pt-16 transition-colors duration-700 sm:pt-20 dark:pb-16 lg:pt-28" :class="themeOf(now.tone).mid" data-test="day">
    <div class="wrap">
      <div class="mx-auto max-w-2xl text-center">
        <h2 class="h-section">{{ title }}</h2>
        <p v-if="text" class="lead mt-4">{{ text }}</p>
      </div>
      <div class="relative mx-auto mt-6 h-36 max-w-4xl sm:h-52" aria-hidden="true">
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" class="absolute inset-0 h-full w-full"><path d="M4 50A46 41 0 0 1 96 50" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round" vector-effect="non-scaling-stroke" /></svg>
        <span class="absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun-400 shadow-[0_0_0_12px_rgb(251_201_61/.28)] transition-all duration-700 ease-out sm:h-20 sm:w-20" :style="sun" />
      </div>
      <div class="relative z-10 grid grid-cols-3 gap-2 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none" role="tablist" aria-label="Time of day" @keydown="onKey">
        <button
          v-for="(moment, i) in moments" :id="`day-tab-${i}`" :key="moment.time" ref="buttons" type="button" role="tab" :aria-selected="i === index" aria-controls="day-panel" :tabindex="i === index ? 0 : -1"
          class="min-h-12 rounded-full font-display text-lg font-bold transition" :class="i === index ? 'bg-navy-900 text-white' : 'bg-white/75 text-navy-900 hover:bg-white'" @click="index = i"
        >{{ moment.time }}</button>
      </div>
      <div id="day-panel" role="tabpanel" :aria-labelledby="`day-tab-${index}`" tabindex="0" class="mt-6 grid overflow-hidden rounded-t-5xl bg-white dark:rounded-b-5xl sm:mt-8 md:grid-cols-2">
        <AppImage :key="now.image" :src="`/images/${now.image}`" :alt="now.alt" sizes="(min-width: 768px) 50vw, 100vw" class="aspect-[16/10] h-full w-full" />
        <div class="flex flex-col justify-center p-7 sm:p-12 md:min-h-80">
          <h3 class="text-3xl sm:text-4xl">{{ now.title }}</h3>
          <p class="lead mt-4">{{ now.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
