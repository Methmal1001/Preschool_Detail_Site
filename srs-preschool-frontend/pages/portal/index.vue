<script setup>
import { classroomApi } from '~/services/classroom.js'
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { session } = useAuth()
const { api } = usePortal()
const today = schoolToday()
const { data } = await useAsyncData('portal-home', async () => {
  const [children, applications, updates, events, announcements, bench] = await Promise.all([api.children(), api.applications(), api.updates(), publicApi.upcomingEvents(3), publicApi.announcements(3), publicApi.workbench()])
  const daily = await Promise.all(children.map(async (child) => {
    const [attendance, investments, done] = await Promise.all([api.attendance(child.id), api.investments(child.id), classroomApi.doneTasks(child.id)])
    const tasks = bench.tasks.filter(t => !Number(t.classId) || Number(t.classId) === Number(child.classId))
    const month = attendance.slice(0, 20)
    return { ...child, today: attendance.find(a => a.date === today)?.status || '', here: month.filter(a => a.status !== 'Absent').length, days: month.length, week: investments.find(i => i.week === weekStart(today))?.amount ?? null, total: investments.reduce((sum, i) => sum + i.amount, 0), tasks: tasks.length, done: tasks.filter(t => done.includes(t.id)).length }
  }))
  return { children: daily, applications, update: updates[0], events, announcements }
})
</script>

<template>
  <div>
    <DashTitle :title="`Hello, ${session?.name.split(' ')[0]}`" text="Here is your child’s day at preschool." />
    <div class="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <div class="space-y-6">
        <section v-for="(child, i) in data.children" :key="child.id" class="rounded-5xl p-5 sm:p-7" :class="themeAt(i).mid" data-test="child-day">
          <div class="flex flex-wrap items-center gap-4"><UiAvatar :name="child.name" class="h-16 w-16 rounded-full" /><div class="min-w-0 flex-1"><h2 class="text-2xl">{{ child.name }}</h2><p>{{ child.className }}</p></div><UiButton to="/workbench" variant="sun" icon="Puzzle">Open the workbench</UiButton></div>
          <ul class="mt-5 grid gap-3 sm:grid-cols-3"><li v-for="[label, value, info, icon, to] in [['Today', child.today || (isWeekend(today) ? 'No school' : 'Not marked yet'), `Here ${child.here} of the last ${child.days} days`, 'ClipboardCheck', '/portal/attendance'], ['This week', child.week === null ? 'Not entered yet' : formatMoney(child.week), `${formatMoney(child.total)} in total`, 'PiggyBank', '/portal/investment'], ['Daily tasks', child.tasks ? `${child.done} of ${child.tasks} done` : 'No tasks today', 'On the workbench', 'ListChecks', '/workbench']]" :key="label"><NuxtLink :to="to" class="block h-full rounded-3xl bg-white p-4 transition hover:-translate-y-1 hover:shadow-soft"><span class="flex items-center gap-2 text-sm font-semibold"><UiIcon :name="icon" :size="18" />{{ label }}</span><span class="mt-2 block font-display text-xl font-bold text-navy-900">{{ value }}</span><span class="text-sm">{{ info }}</span></NuxtLink></li></ul>
        </section>
        <UiEmpty v-if="!data.children.length" icon="Baby" title="No children linked yet" text="Your child appears here once an application is approved and enrolled."><UiButton to="/admissions/apply">Apply for a place</UiButton></UiEmpty>
        <section v-if="data.applications.length" class="panel p-6"><h2 class="text-xl">Latest application</h2><div class="mt-4 flex flex-wrap items-center justify-between gap-3"><p><span class="block font-semibold text-navy-900">{{ data.applications[0].childName }}</span>{{ data.applications[0].reference }}, {{ data.applications[0].program }}</p><UiBadge :value="data.applications[0].status" /></div><NuxtLink to="/portal/applications" class="link mt-4 inline-block">See the full history</NuxtLink></section>
        <section v-if="data.update" class="panel overflow-hidden sm:grid sm:grid-cols-2"><AppImage :src="data.update.image" alt="Sample class photo" class="h-52 w-full sm:h-full" /><div class="p-6"><p class="text-sm">{{ formatLongDate(data.update.date) }}</p><h2 class="mt-1 text-2xl">{{ data.update.title }}</h2><p class="mt-2">{{ data.update.body }}</p><NuxtLink to="/portal/updates" class="link mt-4 inline-block">All daily updates</NuxtLink></div></section>
      </div>
      <div class="space-y-6">
        <section class="panel p-6"><h2 class="text-xl">Next events</h2><ul class="mt-4 space-y-4"><li v-for="(event, i) in data.events" :key="event.id"><NuxtLink to="/portal/events" class="flex items-center gap-4"><span class="grid w-14 shrink-0 rounded-2xl py-2 text-center font-display leading-none text-navy-900" :class="themeAt(i).strong"><span class="text-xl font-extrabold">{{ dayNumber(event.date) }}</span><span class="text-sm">{{ monthShort(event.date) }}</span></span><span><span class="block font-semibold text-navy-900">{{ event.title }}</span>{{ formatTimeRange(event) }}</span></NuxtLink></li></ul></section>
        <section class="panel p-6"><h2 class="mb-5 text-xl">Announcements</h2><AnnouncementList :items="data.announcements" /></section>
      </div>
    </div>
  </div>
</template>
