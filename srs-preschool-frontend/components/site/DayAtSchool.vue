<script setup>
/** Interactive timetable: the sun crosses the sky as you move through the day. */
const moments = [
  { time: '8.00', title: 'Good morning circle', text: 'Shoes off, hugs done, hello song. Children choose how they want to be greeted: a wave, a high five or a dance.', image: 'friends', alt: 'Three laughing children sitting close together', sky: '#FFE6ED' },
  { time: '9.00', title: 'Choose and explore', text: 'Blocks, letters, puzzles or the science table. Teachers join in, ask questions and note what each child is working on.', image: 'letters-table', alt: 'A classroom table with wooden letters and modelling clay', sky: '#FFF4CF' },
  { time: '10.00', title: 'Snack and stories', text: 'Fresh fruit, water and a story on the rug. Allergy plans are followed for every child, every day.', image: 'reading-girl', alt: 'A young girl reading a picture book at a table', sky: '#DDF0FC' },
  { time: '10.45', title: 'Outside, whatever the weather', text: 'Climbing, running, digging and watering the garden. Boots and raincoats are part of the plan.', image: 'rain-boots', alt: 'Children in colourful rain boots standing in a row', sky: '#BFE3F9' },
  { time: '11.45', title: 'Make something', text: 'Paint, clay, glue or music. The making matters more than how it looks at the end.', image: 'finger-paint', alt: 'A child’s hand painting with bright colours', sky: '#ECE7FC' },
  { time: '1.00', title: 'See you tomorrow', text: 'We share one good moment from the day with you at the gate, and wave until you turn the corner.', image: 'backpacks', alt: 'Children with bright backpacks walking together', sky: '#FFD0DC' }
]
const index = ref(1)
const now = computed(() => moments[index.value])
const sun = computed(() => {
  const angle = Math.PI * (1 - (index.value + 0.5) / moments.length)
  return { left: `${50 + Math.cos(angle) * 46}%`, top: `${100 - Math.sin(angle) * 82}%` }
})
const buttons = ref([])
function onKey(event) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  index.value = (index.value + step + moments.length) % moments.length
  buttons.value[index.value]?.focus()
}
</script>

<template>
  <section class="overflow-hidden pt-16 transition-colors duration-700 sm:pt-20 lg:pt-28" :style="{ backgroundColor: now.sky }" data-test="day">
    <div class="wrap">
      <div class="mx-auto max-w-2xl text-center">
        <h2 class="h-section">A day at SRS</h2>
        <p class="lead mt-4">Pick a time to see what your child might be doing.</p>
      </div>
      <div class="relative mx-auto mt-6 h-36 max-w-4xl sm:h-52" aria-hidden="true">
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" class="absolute inset-0 h-full w-full"><path d="M4 50A46 41 0 0 1 96 50" fill="none" stroke="#16213F" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round" vector-effect="non-scaling-stroke" /></svg>
        <span class="absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun-400 shadow-[0_0_0_12px_rgb(251_201_61/.28)] transition-all duration-700 ease-out sm:h-20 sm:w-20" :style="sun" />
      </div>
      <div class="relative z-10 grid grid-cols-3 gap-2 sm:grid-cols-6" role="tablist" aria-label="Time of day" @keydown="onKey">
        <button
          v-for="(moment, i) in moments" :id="`day-tab-${i}`" :key="moment.time" ref="buttons" type="button" role="tab" :aria-selected="i === index" aria-controls="day-panel" :tabindex="i === index ? 0 : -1"
          class="min-h-12 rounded-full font-display text-lg font-bold transition" :class="i === index ? 'bg-navy-900 text-white' : 'bg-white/80 text-navy-900 hover:bg-white'" @click="index = i"
        >{{ moment.time }}</button>
      </div>
      <div id="day-panel" role="tabpanel" :aria-labelledby="`day-tab-${index}`" tabindex="0" class="mt-6 grid overflow-hidden rounded-t-5xl bg-white sm:mt-8 md:grid-cols-2">
        <AppImage :key="now.image" :src="`/images/${now.image}`" :alt="now.alt" sizes="(min-width: 768px) 50vw, 100vw" class="aspect-[16/10] h-full w-full" />
        <div class="flex flex-col justify-center p-7 sm:p-12 md:min-h-80">
          <h3 class="text-3xl sm:text-4xl">{{ now.title }}</h3>
          <p class="lead mt-4">{{ now.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
