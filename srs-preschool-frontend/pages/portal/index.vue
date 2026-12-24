<script setup>
import { workbenchApi } from '~/services/workbench.js'
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { session } = useAuth()
const { api } = usePortal()
const today = schoolToday()
const { data } = await useAsyncData('portal-home', async () => {
  const [children, announcements, bench, sections] = await Promise.all([api.children(), publicApi.announcements(20), workbenchApi.everything(), api.sections()])
  const daily = await Promise.all(children.map(async (child) => {
    const [attendance, investments, done] = await Promise.all([api.attendance(child.id), api.investments(child.id), workbenchApi.doneTasks(child.id)])
    const tasks = bench.tasks.filter(t => !Number(t.classId) || Number(t.classId) === Number(child.classId))
    return { ...child, today: attendance.find(a => a.date === today)?.status || '', week: investments.find(i => i.week === weekStart(today))?.amount ?? null, tasks: tasks.length, done: tasks.filter(t => done.includes(t.id)).length }
  }))
  // The newest notice that has already been given out.
  const newest = [...announcements].filter(a => a.date <= today).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0]
  return { children: daily, newest, sections }
})
const classIds = computed(() => data.value.children.map(c => Number(c.classId)))
const facts = child => [
  ['Today', child.today || (isWeekend(today) ? 'No school' : 'Not marked yet'), 'ClipboardCheck', '/portal/attendance'],
  ['Tasks', child.tasks ? `${child.done} of ${child.tasks} done` : 'None today', 'ListChecks', '/workbench'],
  ['This week', child.week === null ? 'Not entered yet' : formatMoney(child.week), 'PiggyBank', '/portal/investment']
]
</script>

<template>
  <div>
    <DashTitle :title="`Hello, ${session?.name.split(' ')[0]}`"><LiveClock /><UiButton to="/workbench" variant="sun" size="lg" icon="Puzzle" class="!hidden sm:!inline-flex">Open the workbench</UiButton></DashTitle>
    <ul v-if="data.children.length" class="mb-5 flex flex-wrap gap-2 sm:gap-3" aria-label="My children"><li v-for="(child, i) in data.children" :key="child.id"><NuxtLink to="/portal/children" class="flex min-h-14 items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 transition active:scale-[.98]" :class="themeAt(i).mid" data-test="my-child"><UiAvatar :name="child.name" class="h-11 w-11 rounded-full" /><span class="leading-tight"><span class="block font-display text-lg font-bold text-navy-900">{{ child.name }}</span>{{ child.className }}</span></NuxtLink></li></ul>
    <NoChildYet v-else class="mb-5" />
    <section v-if="data.newest" class="scope-light mb-5 flex items-start gap-3 rounded-4xl bg-sun-300 p-4 sm:gap-4 sm:p-5 text-navy-900" data-test="newest"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white"><UiIcon name="Megaphone" :size="24" class="bob" /></span><div class="min-w-0"><p class="text-sm font-semibold">From the teacher, {{ formatDate(data.newest.date) }}</p><h2 class="text-xl leading-tight">{{ data.newest.title }}</h2><p class="mt-1 line-clamp-2 sm:line-clamp-none">{{ data.newest.body }}</p></div></section>
    <MonthCalendar :source="api.calendar" :class-ids="classIds" />
    <h2 v-if="data.children.length" class="mb-4 mt-9 text-2xl">My children today</h2>
    <ul class="grid gap-5 xl:grid-cols-2"><li v-for="(child, i) in data.children" :key="child.id" class="rounded-4xl p-4 sm:p-6" :class="themeAt(i).mid" data-test="child-day">
      <div class="flex items-center gap-3"><UiAvatar :name="child.name" class="h-14 w-14 rounded-full" /><div class="min-w-0"><h3 class="text-xl">{{ child.name }}</h3><p>{{ child.className }}</p></div></div>
      <ul class="mt-4 grid gap-2 sm:grid-cols-3"><li v-for="[label, value, icon, to] in facts(child)" :key="label"><NuxtLink :to="to" class="flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 py-2.5 transition active:scale-[.98] sm:h-full sm:flex-col sm:items-start sm:gap-1"><UiIcon :name="icon" /><span class="flex-1 text-sm sm:flex-none">{{ label }}</span><span class="font-display text-lg font-bold leading-tight text-navy-900">{{ value }}</span></NuxtLink></li></ul>
    </li></ul>
    <CustomSection v-for="section in data.sections" :key="section.id" :section="section" inside />
  </div>
</template>
