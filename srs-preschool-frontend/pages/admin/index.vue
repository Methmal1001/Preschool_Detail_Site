<script setup>
import { getDashboard } from '~/services/dashboard.js'
definePageMeta({ layout: 'admin' })
const { session } = useAuth()
useHead({ title: 'Today | SRS Preschool' })
const { data } = await useAsyncData('admin-dashboard', () => getDashboard())
const allowed = key => canOpen(session.value?.role, key)
const cards = computed(() => [
  ['Applications', data.value.totals.applications, 'ClipboardList', 'sky', 'admissions', {}], ['Pending', data.value.totals.pending, 'Hourglass', 'sun', 'admissions', { status: 'Pending' }], ['Approved', data.value.totals.approved, 'Check', 'mint', 'admissions', { status: 'Approved' }],
  ['Registered parents', data.value.totals.parents, 'Users', 'lav', 'parents', {}], ['Class pages', data.value.totals.programs, 'BookOpen', 'blush', 'programs', {}], ['Upcoming events', data.value.totals.events, 'Calendar', 'sky', 'events', {}]
].filter(card => session.value?.role !== 'Teacher' && allowed(card[4])))
const bench = computed(() => allowed('attendance'))
</script>

<template>
  <div>
    <TeacherBench v-if="bench" />
    <DashTitle v-if="!bench" :title="`Welcome, ${session?.name.split(' ')[0]}`" text="An overview of the school today."><UiButton v-if="allowed('events')" to="/admin/events" variant="outline" icon="Calendar">Manage events</UiButton><UiButton v-if="allowed('admissions')" to="/admin/admissions" icon="ClipboardList">Review applications</UiButton></DashTitle>
    <h2 v-if="bench && cards.length" class="mb-4 mt-10 text-2xl">School office</h2>
    <ul v-if="cards.length" class="grid grid-cols-1 gap-4 xs:grid-cols-2 xl:grid-cols-3" data-test="stats"><li v-for="[label, value, icon, tone, target, query] in cards" :key="label"><NuxtLink :to="{ path: `/admin/${target}`, query }" class="panel flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-soft"><span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-navy-900" :class="themeOf(tone).mid"><UiIcon :name="icon" :size="25" /></span><span><span class="block text-3xl font-bold leading-tight text-navy-900">{{ value }}</span>{{ label }}</span></NuxtLink></li></ul>
    <template v-if="allowed('admissions') && session?.role !== 'Teacher'">
      <div class="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]"><section class="panel p-6"><h2 class="text-xl">Applications received</h2><p class="mb-5">Last six months</p><ColumnChart :items="data.byMonth" unit="applications" /></section><section class="panel p-6"><h2 class="mb-5 text-xl">Applications by status</h2><StatusBars :items="data.byStatus" /></section></div>
      <div class="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section class="panel p-6"><div class="mb-3 flex items-center justify-between gap-3"><h2 class="text-xl">Recent applications</h2><NuxtLink to="/admin/admissions" class="link">View all</NuxtLink></div><ul class="divide-y divide-navy-900/[.07]"><li v-for="item in data.recentApplications" :key="item.id"><NuxtLink :to="{ path: '/admin/admissions', query: { view: item.id } }" class="flex flex-wrap items-center justify-between gap-2 py-3 hover:underline"><span><span class="block font-semibold text-navy-900">{{ item.childName }}</span><span class="text-sm">{{ item.reference }}, {{ formatDate(item.createdAt) }}</span></span><UiBadge :value="item.status" /></NuxtLink></li></ul></section>
        <section class="panel p-6"><div class="mb-3 flex items-center justify-between gap-3"><h2 class="text-xl">Recent messages</h2><NuxtLink to="/admin/messages" class="link">View all</NuxtLink></div><ul class="divide-y divide-navy-900/[.07]"><li v-for="item in data.recentMessages" :key="item.id" class="flex items-start justify-between gap-3 py-3"><span class="min-w-0"><span class="block font-semibold text-navy-900">{{ item.subject }}</span><span class="block text-sm">{{ item.name }}, {{ formatDate(item.createdAt) }}</span></span><UiBadge :value="item.status" /></li></ul></section>
      </div>
    </template>
    <section v-if="allowed('events')" class="panel mt-6 p-6"><h2 class="mb-4 text-xl">Next events</h2><ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><li v-for="(event, i) in data.upcomingEvents" :key="event.id" class="rounded-3xl p-5" :class="themeAt(i).soft"><p class="font-semibold">{{ formatDate(event.date) }}</p><h3 class="mt-1 text-lg">{{ event.title }}</h3><p class="mt-1 text-sm">{{ event.location }}</p></li></ul></section>
  </div>
</template>
