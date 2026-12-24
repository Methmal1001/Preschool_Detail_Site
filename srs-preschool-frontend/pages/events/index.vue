<script setup>
import { publicApi } from '~/services/public.js'
const { data } = await usePublicData('events', async () => {
  const [upcoming, past, announcements] = await Promise.all([publicApi.upcomingEvents(), publicApi.pastEvents({ pageSize: 100 }), publicApi.announcements()])
  return { upcoming, past: past.items, announcements }
})
const tab = ref('upcoming')
const events = computed(() => data.value[tab.value])
useSeo({ title: 'Events and announcements', description: 'Upcoming events, holiday notices and announcements from SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="Events and announcements" text="Dates for the fridge door, plus notices from the office." image="/images/balloons" alt="Colourful balloons floating at a ceiling" tone="blush" sample />
    <section class="section !pt-10"><div class="wrap grid gap-14 lg:grid-cols-[2fr_1fr]">
      <div>
        <div class="mb-8 inline-flex rounded-full bg-sky-100 p-1" role="group" aria-label="Choose events"><button v-for="[key, label] in [['upcoming', 'Upcoming'], ['past', 'Previous']]" :key="key" type="button" :aria-pressed="tab === key" class="min-h-11 rounded-full px-5 font-semibold text-navy-900" :class="{ 'bg-white shadow-soft': tab === key }" @click="tab = key">{{ label }} events</button></div>
        <ul v-if="events.length" class="grid gap-6 sm:grid-cols-2" data-test="events"><li v-for="(event, i) in events" :key="event.id"><EventCard :event="event" :tone="THEME_KEYS[i % 5]" /></li></ul>
        <UiEmpty v-else icon="Calendar" title="Nothing to show yet" text="New dates are added at the start of each term." />
      </div>
      <aside class="self-start rounded-4xl bg-sky-50 p-7"><h2 class="mb-6 text-2xl">Notices</h2><AnnouncementList :items="data.announcements" /></aside>
    </div></section>
  </div>
</template>
