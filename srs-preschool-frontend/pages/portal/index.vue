<script setup>
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { session } = useAuth()
const { api } = usePortal()
const { data } = await useAsyncData('portal-home', async () => {
  const [children, applications, updates, events, announcements] = await Promise.all([api.children(), api.applications(), api.updates(), publicApi.upcomingEvents(3), publicApi.announcements(3)])
  return { children, applications, update: updates[0], events, announcements }
})
</script>

<template>
  <div>
    <DashTitle :title="`Hello, ${session?.name.split(' ')[0]}`" text="Here is what is happening at school." />
    <div class="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <div class="space-y-6">
        <section v-if="data.children.length" class="grid gap-4 sm:grid-cols-2"><NuxtLink v-for="(child, i) in data.children" :key="child.id" to="/portal/children" class="flex items-center gap-4 rounded-4xl p-5 transition hover:-translate-y-0.5" :class="themeAt(i).mid"><UiAvatar :name="child.name" class="h-16 w-16 rounded-full" /><span><span class="block font-display text-xl font-bold text-navy-900">{{ child.name }}</span>{{ child.className }}</span></NuxtLink></section>
        <UiEmpty v-else icon="Baby" title="No children linked yet" text="Your child appears here once an application is approved and enrolled."><UiButton to="/admissions/apply">Apply for a place</UiButton></UiEmpty>
        <section v-if="data.applications.length" class="panel p-6"><h2 class="text-xl">Latest application</h2><div class="mt-4 flex flex-wrap items-center justify-between gap-3"><p><span class="block font-semibold text-navy-900">{{ data.applications[0].childName }}</span>{{ data.applications[0].reference }}, {{ data.applications[0].program }}</p><UiBadge :value="data.applications[0].status" /></div><NuxtLink to="/portal/applications" class="link mt-4 inline-block">See the full history</NuxtLink></section>
        <section v-if="data.update" class="panel overflow-hidden sm:grid sm:grid-cols-2"><AppImage :src="data.update.image" alt="Sample class photo" class="h-52 w-full sm:h-full" /><div class="p-6"><p class="text-sm">{{ formatLongDate(data.update.date) }}</p><h2 class="mt-1 text-2xl">{{ data.update.title }}</h2><p class="mt-2">{{ data.update.body }}</p><NuxtLink to="/portal/updates" class="link mt-4 inline-block">All class updates</NuxtLink></div></section>
      </div>
      <div class="space-y-6">
        <section class="panel p-6"><h2 class="text-xl">Next events</h2><ul class="mt-4 space-y-4"><li v-for="(event, i) in data.events" :key="event.id"><NuxtLink to="/portal/events" class="flex items-center gap-4"><span class="grid w-14 shrink-0 rounded-2xl py-2 text-center font-display leading-none text-navy-900" :class="themeAt(i).strong"><span class="text-xl font-extrabold">{{ dayNumber(event.date) }}</span><span class="text-sm">{{ monthShort(event.date) }}</span></span><span><span class="block font-semibold text-navy-900">{{ event.title }}</span>{{ formatTimeRange(event) }}</span></NuxtLink></li></ul></section>
        <section class="panel p-6"><h2 class="mb-5 text-xl">Announcements</h2><AnnouncementList :items="data.announcements" /></section>
      </div>
    </div>
  </div>
</template>
