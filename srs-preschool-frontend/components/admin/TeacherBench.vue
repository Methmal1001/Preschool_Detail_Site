<script setup>
import { classroomApi } from '~/services/classroom.js'
/** The teacher's morning: school clock, what still needs doing, and one-tap shortcuts. */
const { settings } = useSite()
const { session } = useAuth()
const { data } = await useAsyncData('teacher-today', () => classroomApi.today())
const now = ref(minutesNow())
let timer
onMounted(() => { timer = setInterval(() => { now.value = minutesNow() }, 10000) })
onBeforeUnmount(() => clearInterval(timer))
const today = schoolToday()
const start = computed(() => toMinutes(settings.value.schoolStart))
const end = computed(() => toMinutes(settings.value.schoolEnd))
const progress = computed(() => Math.min(100, Math.max(0, (now.value - start.value) / (end.value - start.value) * 100)))
const clock = computed(() => formatTime(`${Math.floor(now.value / 60)}:${now.value % 60}`))
const state = computed(() => {
  if (isWeekend(today)) return 'No school today. Enjoy your weekend!'
  if (now.value < start.value) return `School starts in ${spell(start.value - now.value)}`
  if (now.value < end.value) return `${spell(end.value - now.value)} until home time`
  return 'School is over for today'
})
const spell = minutes => minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} hr ${minutes % 60} min`
const greeting = computed(() => now.value < 720 ? 'Good morning' : now.value < 1020 ? 'Good afternoon' : 'Good evening')
const jobs = computed(() => [
  ...(isWeekend(today) ? [] : data.value.classes.map(c => ({ label: `Attendance, ${c.name}`, info: c.marked ? `${c.present} of ${c.children} are here` : 'Not marked yet', done: c.children > 0 && c.marked >= c.children, to: { path: '/admin/attendance', query: { class: c.id } }, icon: 'ClipboardCheck' }))),
  { label: 'Daily tasks for children', info: data.value.tasks.length ? `${data.value.tasks.length} on the workbench` : 'No tasks for today', done: !!data.value.tasks.length, to: '/admin/tasks', icon: 'ListChecks' },
  { label: 'Daily update for parents', info: data.value.updates ? `${data.value.updates} shared today` : 'Nothing shared yet', done: !!data.value.updates, to: '/admin/updates', icon: 'Newspaper' },
  ...data.value.classes.map(c => ({ label: `Weekly investment, ${c.name}`, info: `${c.invested} of ${c.children} entered this week`, done: c.children > 0 && c.invested >= c.children, to: { path: '/admin/investments', query: { class: c.id } }, icon: 'PiggyBank' }))
])
const finished = computed(() => jobs.value.filter(j => j.done).length)
const quick = [['Announcement', 'announcements', 'Megaphone'], ['Daily update', 'updates', 'Newspaper'], ['Daily task', 'tasks', 'ListChecks'], ['Calendar entry', 'calendar', 'Calendar'], ['Special event', 'events', 'PartyPopper'], ['Photos', 'gallery', 'Images', false], ['New section', 'sections', 'LayoutGrid'], ['Parent login', 'parents', 'Users']]
</script>

<template>
  <div data-test="teacher-bench">
    <section class="relative isolate overflow-hidden rounded-5xl"><BenchWindow />
      <div class="p-6 pb-24 sm:p-10 sm:pb-28">
        <h1 class="text-3xl sm:text-4xl">{{ greeting }}, {{ session?.name.split(' ')[0] }}</h1><p class="mt-1 text-lg">{{ formatLongDate(today) }}</p>
        <p class="mt-6 font-display text-5xl font-extrabold tabular-nums text-navy-900 sm:text-6xl">{{ clock }}</p>
        <div class="mt-4 max-w-md"><div class="h-4 overflow-hidden rounded-full bg-white"><div class="h-full rounded-full bg-sun-400 transition-all duration-1000" :style="{ width: `${isWeekend(today) ? 0 : progress}%` }" /></div><div class="mt-1.5 flex justify-between text-sm font-semibold text-navy-900"><span>{{ formatTime(settings.schoolStart) }}</span><span>{{ state }}</span><span>{{ formatTime(settings.schoolEnd) }}</span></div></div>
      </div>
    </section>
    <div class="relative z-10 -mt-14 px-3 sm:px-6"><ul class="grid grid-cols-2 gap-3 sm:grid-cols-4"><li v-for="([label, key, icon, form = true], i) in quick" :key="key"><NuxtLink :to="{ path: `/admin/${key}`, query: form ? { new: 1 } : {} }" class="tile group flex h-full min-h-28 flex-col justify-between px-3 py-4 font-display text-sm font-bold leading-tight text-navy-900 min-[350px]:px-4 min-[350px]:text-base xs:text-lg sm:px-3 sm:text-base lg:px-4 lg:text-lg" :class="themeAt(i).strong"><span class="flex justify-between"><UiIcon :name="icon" :size="28" class="wiggle" /><UiIcon name="Plus" /></span>{{ label }}</NuxtLink></li></ul></div>
    <section v-if="data.applications.total" class="mt-6 rounded-3xl bg-lav-100 p-5" data-test="applications"><div class="flex flex-wrap items-center justify-between gap-x-4"><h2 class="text-xl">{{ data.applications.total }} new {{ data.applications.total === 1 ? 'application' : 'applications' }} to review</h2><NuxtLink :to="{ path: '/admin/admissions', query: { status: 'Pending' } }" class="link inline-flex min-h-11 items-center">See all</NuxtLink></div><ul class="mt-2 grid gap-2 md:grid-cols-3"><li v-for="item in data.applications.newest" :key="item.id"><NuxtLink :to="{ path: '/admin/admissions', query: { view: item.id } }" class="flex min-h-14 items-center gap-3 rounded-3xl bg-white px-4 py-2 text-navy-900"><UiIcon name="ClipboardList" /><span class="min-w-0"><span class="block font-semibold">{{ item.childName }}</span><span class="text-sm">{{ item.guardianName }}, {{ formatDate(item.createdAt) }}</span></span></NuxtLink></li></ul></section>
    <section v-if="data.withoutChild.length" class="mt-6 rounded-3xl bg-mint-100 p-5" data-test="without-child"><h2 class="text-xl">Add a child for these parents</h2><p>They have a login, but no child is linked to it yet.</p><ul class="mt-3 flex flex-wrap gap-2"><li v-for="parent in data.withoutChild" :key="parent.id"><NuxtLink :to="addChildLink(parent)" class="flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold text-navy-900"><UiIcon name="Plus" :size="18" />{{ parent.name }}</NuxtLink></li></ul></section>
    <div class="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <section class="panel p-6"><div class="mb-4 flex items-center justify-between"><h2 class="text-2xl">To do today</h2><p class="font-display text-xl font-bold text-navy-900">{{ finished }}/{{ jobs.length }}</p></div>
        <ul class="space-y-2" data-test="jobs"><li v-for="job in jobs" :key="job.label"><NuxtLink :to="job.to" class="flex items-center gap-4 rounded-3xl p-3 transition hover:translate-x-1 hover:bg-sky-100" :class="job.done ? '' : 'bg-sky-50'"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-navy-900" :class="job.done ? 'scope-light bg-mint-300' : 'bg-white'"><UiIcon :name="job.done ? 'Check' : job.icon" /></span><span class="min-w-0 flex-1"><span class="block font-semibold text-navy-900">{{ job.label }}</span>{{ job.info }}</span><UiIcon name="ChevronRight" /></NuxtLink></li></ul>
      </section>
      <div class="space-y-6">
        <section class="panel p-6"><h2 class="text-2xl">Children at school</h2><p class="mb-4">Last five school days</p><ColumnChart :items="data.attendanceDays" unit="children" /></section>
        <section class="scope-light flex items-center gap-4 rounded-3xl bg-sun-300 p-6 text-navy-900"><UiIcon name="PiggyBank" :size="40" /><p><span class="block font-display text-3xl font-extrabold">{{ formatMoney(data.investedTotal) }}</span>invested by the children this week</p></section>
      </div>
    </div>
    <section class="panel mt-6 p-6"><div class="mb-4 flex items-center justify-between gap-3"><h2 class="text-2xl">Tasks on the workbench</h2><NuxtLink to="/workbench" class="link">Open the workbench</NuxtLink></div>
      <ul v-if="data.tasks.length" class="grid gap-4 md:grid-cols-2"><li v-for="task in data.tasks" :key="task.id" class="rounded-3xl bg-sky-50 p-4"><p class="flex justify-between gap-3 font-semibold text-navy-900"><span>{{ task.title }}</span><span>{{ task.done }}/{{ task.of }}</span></p><div class="mt-2 h-3 overflow-hidden rounded-full bg-white"><div class="h-full rounded-full bg-mint-400" :style="{ width: `${task.of ? Math.min(100, task.done / task.of * 100) : 0}%` }" /></div></li></ul>
      <UiEmpty v-else icon="ListChecks" title="No tasks for today"><UiButton :to="{ path: '/admin/tasks', query: { new: 1 } }">Add a task</UiButton></UiEmpty>
    </section>
  </div>
</template>
