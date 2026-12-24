<script setup>
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { data } = await useAsyncData('portal-events', () => publicApi.upcomingEvents())
</script>

<template><div><DashTitle title="Upcoming events" /><ul v-if="data.length" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"><li v-for="(event, i) in data" :key="event.id"><EventCard :event="event" :tone="THEME_KEYS[i % 5]" /></li></ul><UiEmpty v-else icon="Calendar" title="No events planned yet" /></div></template>
