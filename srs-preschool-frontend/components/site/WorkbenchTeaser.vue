<script setup>
const props = defineProps({ words: { type: Array, required: true }, play: { type: Array, required: true }, tasks: { type: Array, required: true } })
const tilts = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3']
const cards = computed(() => props.words.slice(0, 4).map(set => ({ ...set, picture: toWords(set.words)[0]?.picture })))
const kinds = computed(() => [...new Map(props.play.map(p => [p.type, p])).values()].slice(0, 5))
</script>

<template>
  <section class="section" aria-labelledby="bench-title">
    <div class="wrap">
      <div class="relative isolate overflow-hidden rounded-5xl"><BenchWindow />
        <div class="grid items-center gap-10 p-6 pb-24 sm:p-12 sm:pb-32 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div v-reveal>
            <h2 id="bench-title" class="h-section">A workbench for little hands</h2>
            <p class="lead mt-4">Our teachers put new things on the bench every day. Children learn, practise English and play, at preschool or at home.</p>
            <ul v-if="tasks.length" class="mt-6 space-y-2"><li v-for="task in tasks.slice(0, 3)" :key="task.id" class="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-semibold text-navy-900"><UiIcon name="Star" class="fill-sun-400 text-sun-400" />{{ task.title }}</li></ul>
            <UiButton to="/workbench" class="mt-7" size="lg" variant="sun" icon-end="ArrowRight">Open the workbench</UiButton>
          </div>
          <div>
            <ul class="grid grid-cols-2 gap-3 sm:gap-5"><li v-for="(set, i) in cards" :key="set.id" v-reveal="i * 90"><NuxtLink :to="`/workbench/words/${set.id}`" class="tile group flex aspect-square flex-col items-center justify-center p-3 text-center text-navy-900 hover:rotate-0" :class="[themeOf(set.color).strong, tilts[i]]"><span class="wiggle text-6xl sm:text-7xl">{{ set.picture }}</span><span class="mt-3 font-display text-xl font-extrabold sm:text-2xl">{{ set.title }}</span><span lang="si">{{ set.titleSi }}</span></NuxtLink></li></ul>
            <ul class="mt-5 flex flex-wrap justify-center gap-2"><li v-for="item in kinds" :key="item.type"><NuxtLink :to="`/workbench/play/${item.id}`" class="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-semibold text-navy-900 transition hover:-translate-y-1"><UiIcon :name="PLAY_ICONS[item.type]" :size="18" />{{ item.type }}</NuxtLink></li></ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
