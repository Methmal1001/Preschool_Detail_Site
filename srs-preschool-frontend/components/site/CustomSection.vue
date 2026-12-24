<script setup>
/** Shows one section made in the dashboard. `inside` is the compact form for the parents' home. */
const props = defineProps({ section: { type: Object, required: true }, inside: Boolean })
const { session } = useAuth()
const { settings } = useSite()
const gate = ref(false)
const photo = ref(-1)
const cards = computed(() => splitLines(props.section.items).map(([title, text = '', picture = '']) => ({ title, text, picture })))
const tone = computed(() => themeOf(props.section.color))
const youtube = computed(() => props.section.videoUrl?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1])
const button = computed(() => {
  const { buttonPage, buttonUrl, buttonLabel } = props.section
  if (!buttonPage || buttonPage === 'none') return null
  if (buttonPage === '/admissions/apply' && !settings.value.admissionsOpen) return null
  const label = buttonLabel || SECTION_PAGES.find(p => p.value === buttonPage)?.label || 'Open'
  if (buttonPage === 'other') return /^https?:\/\//.test(buttonUrl) ? { label, href: buttonUrl } : null
  return { label, to: buttonPage }
})
const heading = computed(() => props.inside ? 'text-2xl sm:text-3xl' : 'h-section')
const split = computed(() => ['Picture and text', 'Notice'].includes(props.section.kind))
</script>

<template>
  <section :class="inside ? 'mt-9' : 'py-10 sm:py-12 lg:py-16'" data-test="custom-section"><div :class="{ wrap: !inside }">
    <div v-if="!split" class="mb-6 max-w-2xl"><h2 :class="heading">{{ section.title }}</h2><p v-if="section.text" class="mt-2 whitespace-pre-line text-lg">{{ section.text }}</p></div>

    <div v-if="split" v-reveal class="relative grid overflow-hidden rounded-5xl" :class="[section.kind === 'Notice' ? tone.strong : tone.soft, { 'lg:grid-cols-2': section.image }]">
      <AppImage v-if="section.image" :src="section.image" alt="" class="aspect-[16/10] h-full w-full" />
      <div class="flex flex-col items-start justify-center p-6 sm:p-10" :class="{ 'lg:p-14': !inside }">
        <span v-if="section.kind === 'Notice'" class="bob mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-navy-900"><UiIcon name="Megaphone" :size="28" /></span>
        <h2 :class="heading">{{ section.title }}</h2><p v-if="section.text" class="mt-3 whitespace-pre-line text-lg">{{ section.text }}</p>
        <SectionButton v-if="button" v-bind="button" class="mt-6" />
      </div>
    </div>

    <ul v-else-if="section.kind === 'Cards'" class="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4"><li v-for="(card, i) in cards" :key="i" v-reveal="i * 80" class="tile group p-5 sm:p-6" :class="themeAt(i + THEME_KEYS.indexOf(section.color)).strong"><span v-if="card.picture" class="wiggle mb-3 inline-block text-5xl">{{ card.picture }}</span><h3 class="text-xl">{{ card.title }}</h3><p v-if="card.text" class="mt-1 text-navy-900">{{ card.text }}</p></li></ul>

    <template v-else-if="section.kind === 'Photos'">
      <ul v-if="section.photos.length" class="grid grid-cols-2 gap-3 md:grid-cols-4"><li v-for="(item, i) in section.photos" :key="item.id" v-reveal="i * 50"><button type="button" class="group block aspect-square w-full overflow-hidden rounded-4xl" :aria-label="`Open photo: ${item.title}`" @click="photo = i"><AppImage :src="item.image" alt="" class="h-full w-full transition duration-700 group-hover:scale-105" /></button></li></ul>
      <p v-else>Photos are coming soon.</p>
      <GalleryLightbox v-model="photo" :items="section.photos" />
    </template>

    <template v-else-if="section.kind === 'Video'">
      <iframe v-if="youtube" :src="`https://www.youtube-nocookie.com/embed/${youtube}`" :title="section.title" loading="lazy" allowfullscreen class="aspect-video w-full max-w-4xl rounded-4xl" />
      <video v-else :src="section.videoUrl" controls playsinline preload="metadata" class="aspect-video w-full max-w-4xl rounded-4xl bg-[#16213F]" />
    </template>

    <template v-else-if="section.kind === 'Play activities'">
      <ul v-if="section.play.length" class="grid grid-cols-2 gap-4 lg:grid-cols-4"><li v-for="(item, i) in section.play" :key="item.id" v-reveal="i * 60"><PlayTile :item="item" :locked="!session" @click="gate = !session" /></li></ul>
      <p v-else>New activities are coming soon.</p>
      <MembersOnly :open="gate" @close="gate = false" />
    </template>
    <SectionButton v-if="button && !split" v-bind="button" class="mt-7" />
  </div></section>
</template>
