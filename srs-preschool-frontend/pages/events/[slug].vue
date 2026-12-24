<script setup>
import { publicApi } from '~/services/public.js'
const route = useRoute()
const { data: event } = await usePublicData(`event-${route.params.slug}`, () => publicApi.event(route.params.slug))
if (!event.value && import.meta.server) setResponseStatus(useRequestEvent(), 404)
useSeo({ title: () => event.value?.title || 'Event', description: () => event.value?.description || '' })

function addToCalendar() {
  const { title, date, startTime, endTime, location, description } = event.value
  const at = time => `${date.replaceAll('-', '')}T${time.replace(':', '')}00`
  const text = value => value.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SRS Preschool//EN', 'BEGIN:VEVENT', `UID:${route.params.slug}@srspreschool`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${at(startTime)}`, `DTEND:${at(endTime || startTime)}`, `SUMMARY:${text(title)}`, `LOCATION:${text(location)}`, `DESCRIPTION:${text(description)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([file], { type: 'text/calendar' })), download: `${route.params.slug}.ics` })
  link.click()
  URL.revokeObjectURL(link.href)
}
</script>

<template>
  <div v-if="event">
    <PageHero :title="event.title" :text="event.description" :image="event.image" :alt="`Sample photo for ${event.title}`" tone="sky" :crumbs="[{ label: 'Events', to: '/events' }]" />
    <section class="section !pt-10"><div class="wrap">
      <dl class="grid gap-6 md:grid-cols-3"><div v-for="[icon, label, value, tone] in [['Calendar', 'Date', formatLongDate(event.date), 'blush'], ['Clock', 'Time', formatTimeRange(event), 'sun'], ['MapPin', 'Place', event.location, 'mint']]" :key="label" class="rounded-4xl p-7" :class="themeOf(tone).soft"><UiIcon :name="icon" :size="28" class="text-navy-900" /><dt class="mt-4">{{ label }}</dt><dd class="font-display text-2xl font-bold text-navy-900">{{ value }}</dd></div></dl>
      <div class="mt-10 flex flex-wrap gap-3"><UiButton icon="Calendar" size="lg" @click="addToCalendar">Add to my calendar</UiButton><UiButton to="/events" variant="outline" size="lg">All events</UiButton></div>
    </div></section>
  </div>
  <div v-else class="wrap section"><UiEmpty icon="Calendar" title="This event is not available" text="It may have been cancelled or renamed."><UiButton to="/events">See all events</UiButton></UiEmpty></div>
</template>
