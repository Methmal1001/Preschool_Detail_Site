<script setup>
import { publicApi } from '~/services/public.js'
const { settings } = useSite()
const { isParent } = useAuth()
const bench = useWorkbench()
const { classId, children, child, stars } = bench
const { data } = await usePublicData('workbench', () => publicApi.workbench())
onMounted(() => onNuxtReady(bench.start))
const words = computed(() => data.value.words.filter(bench.forClass))
const play = computed(() => data.value.play.filter(bench.forClass))
const tasks = computed(() => data.value.tasks.filter(bench.forClass))
useSeo({ title: 'Children’s workbench', description: 'Daily tasks, English words, stories, colouring and counting games made by the teachers of SRS Preschool.' })
</script>

<template>
  <div class="bg-sky-50">
    <section class="relative isolate"><BenchWindow />
      <div class="wrap pb-32 pt-10 sm:pb-40 sm:pt-14">
        <p class="font-semibold text-sky-700">{{ formatLongDate(schoolToday()) }}</p>
        <h1 class="mt-1 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">{{ child ? `Hello, ${child.name.split(' ')[0]}!` : 'Hello, little learner!' }}</h1>
        <p lang="si" class="mt-2 text-2xl font-semibold text-navy-800">අද අපි මොනවද ඉගෙන ගන්නේ?</p>
        <div class="mt-7 flex flex-wrap items-center gap-3">
          <div v-if="children.length" class="inline-flex flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-soft" role="group" aria-label="Choose a child"><button v-for="item in children" :key="item.id" type="button" :aria-pressed="child?.id === item.id" class="min-h-11 rounded-full px-5 font-display text-lg font-bold text-navy-900 transition" :class="{ 'bg-sun-200': child?.id === item.id }" @click="bench.chooseChild(item)">{{ item.name.split(' ')[0] }}</button></div>
          <div v-else class="inline-flex flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-soft" role="group" aria-label="Choose a class"><button v-for="item in data.classes" :key="item.id" type="button" :aria-pressed="classId === item.id" class="min-h-11 rounded-full px-5 font-display text-lg font-bold text-navy-900 transition" :class="{ 'bg-sun-200': classId === item.id }" @click="bench.chooseClass(item.id)">{{ item.name }}</button></div>
          <p class="scope-light flex min-h-14 items-center gap-2 rounded-full bg-sun-300 px-5 font-display text-xl font-extrabold text-navy-900" data-test="stars"><UiIcon name="Star" class="fill-sun-600 text-sun-600" />{{ stars }} <span class="text-base font-semibold">stars</span></p>
        </div>
      </div>
    </section>
    <div class="wrap relative z-10 -mt-20 space-y-14 pb-20 sm:-mt-24">
      <TaskBoard :tasks="tasks" />
      <section aria-labelledby="english"><div class="mb-6"><h2 id="english" class="text-3xl sm:text-4xl">Learn English</h2><p lang="si" class="text-lg">ඉංග්‍රීසි ඉගෙන ගමු</p></div>
        <ul v-if="words.length" class="grid grid-cols-1 gap-4 xs:grid-cols-2" :class="words.length === 4 ? '' : 'lg:grid-cols-3'" data-test="word-sets"><li v-for="set in words" :key="set.id"><NuxtLink :to="`/workbench/words/${set.id}`" class="tile group h-full p-6 text-navy-900" :class="themeOf(set.color).strong"><span class="flex justify-between text-5xl sm:text-6xl"><span v-for="word in toWords(set.words).slice(0, 3)" :key="word.en" class="wiggle">{{ word.picture }}</span></span><span class="mt-6 block font-display text-2xl font-extrabold">{{ set.title }}</span><span lang="si" class="block text-lg">{{ set.titleSi }}</span><span class="mt-2 block text-sm font-semibold">{{ set.words.length }} words, 4 games</span></NuxtLink></li></ul>
        <UiEmpty v-else icon="Languages" title="New words are coming soon" />
      </section>
      <section aria-labelledby="play"><div class="mb-6"><h2 id="play" class="text-3xl sm:text-4xl">Play and create</h2><p lang="si" class="text-lg">සෙල්ලම් කරමු, නිර්මාණය කරමු</p></div>
        <ul v-if="play.length" class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" data-test="play"><li v-for="item in play" :key="item.id"><PlayTile :item="item" /></li></ul>
        <UiEmpty v-else icon="Puzzle" title="New games are coming soon" />
      </section>
      <p v-if="!isParent" class="rounded-4xl bg-white p-6 text-center text-lg shadow-soft">Is your child at {{ settings.schoolName }}? <NuxtLink to="/login" class="link">Sign in as a parent</NuxtLink> so the teacher can see finished tasks.</p>
    </div>
  </div>
</template>
