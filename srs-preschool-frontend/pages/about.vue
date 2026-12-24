<script setup>
import { publicApi } from '~/services/public.js'
const { content } = useSite()
useSeo({ title: 'About us', description: 'Our story, vision, values, educational philosophy and safety standards at SRS Preschool.' })
const { data: programs } = await usePublicData('about-programs', () => publicApi.programs())
const facilities = computed(() => [...new Set(programs.value.flatMap(p => p.facilities))])
const looks = [['Heart', 'blush'], ['Languages', 'sky'], ['Puzzle', 'mint'], ['MessageCircle', 'lav'], ['Star', 'sun']]
const reasons = computed(() => splitLines(content.value.reasons).map(([title, text = ''], i) => ({ title, text, icon: looks[i % 5][0], tone: looks[i % 5][1] })))
const tones = ['blush', 'sun', 'sky', 'mint', 'lav']
const values = computed(() => splitLines(content.value.values).map(([name, text = ''], i) => [name, text, tones[i % 5]]))
const safetyIcons = ['ShieldCheck', 'Heart', 'Utensils', 'Users', 'Sparkles', 'Images']
const safety = computed(() => splitLines(content.value.safety).map(([title, text = ''], i) => [safetyIcons[i % 6], title, text]))
const achievements = computed(() => splitLines(content.value.stats))
</script>

<template>
  <div>
    <PageHero title="A small school with a big heart" :text="content.introText" image="/images/story-wall" alt="A smiling toddler holding a red balloon in front of a drawing of a storybook" tone="blush" sample />
    <section class="section"><div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <div v-reveal><h2 class="h-section">Our story</h2><p class="lead mt-5">{{ content.story }}</p></div>
      <AppImage v-reveal="100" src="/images/toys-flat" alt="Toy trains, blocks and a knitted monkey laid out neatly" class="aspect-[4/3] w-full rounded-5xl" />
    </div></section>
    <section class="pb-16 sm:pb-20 lg:pb-28"><div class="wrap grid gap-6 lg:grid-cols-2">
      <div v-reveal class="rounded-5xl bg-sky-200 p-8 sm:p-12"><h2 class="text-3xl">Our vision</h2><p class="mt-4 text-xl leading-relaxed text-navy-900">{{ content.vision }}</p></div>
      <div v-reveal="100" class="rounded-5xl bg-sun-200 p-8 sm:p-12"><h2 class="text-3xl">Our mission</h2><p class="mt-4 text-xl leading-relaxed text-navy-900">{{ content.mission }}</p></div>
    </div></section>
    <section class="scope-light section bg-navy-900"><div class="wrap">
      <h2 class="h-section !text-white">What we hold on to</h2>
      <ul class="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5"><li v-for="([name, text, tone], i) in values" :key="name" v-reveal="i * 80"><span class="block h-3 w-14 rounded-full" :class="themeOf(tone).strong" /><h3 class="mt-5 text-2xl !text-white">{{ name }}</h3><p class="mt-2 text-sky-100">{{ text }}</p></li></ul>
    </div></section>
    <section id="approach" class="section"><div class="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div class="grid grid-cols-2 gap-4 self-start"><AppImage src="/images/seedlings" alt="Seedlings growing in small pots" class="arch aspect-[3/4] w-full" /><AppImage src="/images/reading-boy" alt="A laughing boy sitting on a bench with a book" class="mt-12 aspect-[3/4] w-full rounded-4xl" /></div>
      <div class="space-y-10">
        <div v-reveal><h2 class="text-3xl">Our educational philosophy</h2><p class="lead mt-3">{{ content.philosophy }}</p></div>
        <div v-reveal><h2 class="text-3xl">The learning environment</h2><p class="lead mt-3">{{ content.environment }}</p></div>
        <div v-reveal><h2 class="text-3xl">How we support development</h2><p class="lead mt-3">{{ content.development }}</p></div>
      </div>
    </div></section>
    <GrowthPath />
    <section class="section">
      <div class="wrap grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div v-reveal>
          <h2 class="h-section">Why choose SRS Preschool?</h2>
          <p class="lead mt-4">Because the small things are the big things when you are three.</p>
          <h3 class="mt-10 text-xl">On site for the children</h3>
          <ul class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 xs:grid-cols-2">
            <li v-for="item in facilities" :key="item" class="flex items-center gap-3 font-semibold text-navy-900"><UiIcon name="CircleCheck" class="text-mint-600" />{{ item }}</li>
          </ul>
        </div>
        <ul class="grid gap-5 sm:grid-cols-2">
          <li v-for="(reason, i) in reasons" :key="reason.title" v-reveal="i * 80" class="rounded-4xl p-7" :class="[themeOf(reason.tone).soft, i % 2 ? 'sm:translate-y-8' : '']">
            <span class="grid h-14 w-14 place-items-center rounded-full text-navy-900" :class="themeOf(reason.tone).strong"><UiIcon :name="reason.icon" :size="26" /></span>
            <h3 class="mt-5 text-2xl">{{ reason.title }}</h3>
            <p class="mt-2">{{ reason.text }}</p>
          </li>
        </ul>
      </div>
    </section>
    <section class="section bg-mint-100"><div class="wrap">
      <SectionHeading title="Safety and care standards" text="The checks we run so that you can go to work without worrying." />
      <ul class="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"><li v-for="([icon, title, text], i) in safety" :key="title" v-reveal="i * 60" class="flex gap-4"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-mint-600"><UiIcon :name="icon" :size="24" /></span><div><h3 class="text-xl">{{ title }}</h3><p class="mt-1">{{ text }}</p></div></li></ul>
    </div></section>
    <section class="section"><div class="wrap grid items-center gap-10 lg:grid-cols-[22rem_1fr] lg:gap-16">
      <div class="arch mx-auto w-full max-w-xs overflow-hidden"><UiAvatar :name="content.principalName" :look="{ skin: 2, hair: 0, style: 'long', bg: 'lav' }" class="block aspect-[4/5] w-full" /></div>
      <div v-reveal><h2 class="h-section">A welcome from our principal</h2><blockquote class="mt-6 text-xl leading-relaxed text-navy-800">{{ content.principalMessage }}</blockquote><p class="mt-6 font-display text-xl font-bold text-navy-900">{{ content.principalName }}</p><p>Principal</p><SampleTag class="mt-4" /></div>
    </div></section>
    <section class="section bg-sun-50"><div class="wrap">
      <SectionHeading title="Where we are today" sample />
      <dl class="grid grid-cols-1 gap-8 xs:grid-cols-2 lg:grid-cols-4"><div v-for="[figure, label] in achievements" :key="label" class="flex flex-col-reverse justify-end"><dt class="text-lg">{{ label }}</dt><dd class="font-display text-6xl font-extrabold text-navy-900">{{ figure }}</dd></div></dl>
    </div></section>
    <div class="pt-16 lg:pt-28"><ApplyBanner /></div>
  </div>
</template>
