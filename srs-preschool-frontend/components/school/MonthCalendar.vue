<script setup>
import { workbenchApi } from '~/services/workbench.js'
/** The school month at a glance. `source(from, to)` returns the entries; classIds limits them to some classes. */
const props = defineProps({ source: { type: Function, default: workbenchApi.calendar }, classIds: { type: Array, default: () => [] }, canAdd: Boolean })
defineEmits(['add'])
const TYPES = {
  Announcement: ['blush', 'Megaphone'], 'Special event': ['lav', 'PartyPopper'], Holiday: ['sun', 'Sun'], 'Class activity': ['mint', 'Palette'],
  Reminder: ['sky', 'Bell'], Meeting: ['sky', 'Users'], 'Daily update': ['mint', 'Newspaper']
}
const lookOf = type => ({ tone: themeOf(TYPES[type]?.[0]), icon: TYPES[type]?.[1] || 'Calendar' })
const today = schoolToday()
const month = ref(today.slice(0, 7))
const selected = ref(today)
const items = ref([])
const upcoming = ref([])
const loading = ref(true)
const forUs = item => !props.classIds.length || !Number(item.classId) || props.classIds.includes(Number(item.classId))
const days = computed(() => { const first = weekStart(`${month.value}-01`); return Array.from({ length: 42 }, (_, i) => addDays(first, i)).filter((day, i, all) => i < 35 || all[35].startsWith(month.value)) })
const title = computed(() => new Date(`${month.value}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }))
// Daily updates arrive almost every day, so the more important kinds are listed first.
const order = Object.keys(TYPES)
const on = day => items.value.filter(item => item.date === day).sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
const shownTypes = computed(() => order.filter(type => items.value.some(item => item.type === type)))
let request = 0
async function load() {
  const current = ++request
  const [inMonth, next] = await Promise.all([props.source(days.value[0], days.value.at(-1)), props.source(addDays(today, 1), addDays(today, 60))])
  if (current !== request) return
  items.value = inMonth.filter(forUs)
  upcoming.value = next.filter(forUs).slice(0, 3)
  loading.value = false
}
function shift(step) {
  const next = step > 0 ? addDays(`${month.value}-28`, 7) : addDays(`${month.value}-01`, -1)
  month.value = next.slice(0, 7)
  selected.value = month.value === today.slice(0, 7) ? today : `${month.value}-01`
}
function open(day) { if (!day.startsWith(month.value)) month.value = day.slice(0, 7); selected.value = day }
// Swipe left or right on a phone to change the month.
let startX = 0
let startY = 0
const touch = (event) => { startX = event.changedTouches[0].clientX; startY = event.changedTouches[0].clientY }
const release = (event) => { const x = event.changedTouches[0].clientX - startX; const y = event.changedTouches[0].clientY - startY; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 2) shift(x < 0 ? 1 : -1) }
onMounted(load)
watch([month, () => props.classIds.join()], load)
defineExpose({ load })
</script>

<template>
  <div class="grid items-start gap-5 xl:grid-cols-[1.75fr_1fr]" data-test="calendar">
    <section class="overflow-hidden rounded-4xl bg-white shadow-soft sm:rounded-5xl" aria-label="Month">
      <div class="relative isolate flex h-32 items-start justify-between gap-2 p-4 sm:h-44 sm:p-6"><BenchWindow low />
        <button type="button" class="icon-btn !h-12 !w-12 bg-white shadow-soft" aria-label="Previous month" @click="shift(-1)"><UiIcon name="ChevronLeft" /></button>
        <h2 class="pt-1.5 text-center text-2xl font-extrabold sm:text-4xl" aria-live="polite">{{ title }}</h2>
        <button type="button" class="icon-btn !h-12 !w-12 bg-white shadow-soft" aria-label="Next month" @click="shift(1)"><UiIcon name="ChevronRight" /></button>
      </div>
      <div class="p-2 pb-4 xs:p-3 sm:p-6 sm:pt-4" @touchstart.passive="touch" @touchend.passive="release">
        <div class="grid grid-cols-7 text-center text-sm font-bold text-navy-500 sm:text-base" aria-hidden="true"><span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day" class="pb-2">{{ day }}</span></div>
        <div class="grid grid-cols-7 gap-1 sm:gap-2" :aria-busy="loading">
          <button
            v-for="day in days" :key="day" type="button" :data-day="day" :aria-pressed="selected === day" :aria-current="day === today ? 'date' : undefined" :aria-label="`${formatLongDate(day)}${on(day).length ? `: ${on(day).map(i => i.title).join(', ')}` : ''}`"
            class="relative flex min-h-[3.75rem] min-w-0 flex-col items-center gap-0.5 rounded-2xl pt-1 text-navy-900 transition duration-200 hover:-translate-y-0.5 active:scale-95 sm:min-h-24 sm:gap-1 sm:rounded-3xl sm:px-1.5 sm:pt-2"
            :class="[day.startsWith(month) ? '' : 'opacity-40', on(day).length ? lookOf(on(day)[0].type).tone.strong : isWeekend(day) ? 'bg-navy-900/[.03]' : 'bg-sky-50', { 'z-10 ring-[3px] ring-navy-900 ring-offset-2 ring-offset-white': selected === day }]" @click="open(day)"
          >
            <span class="grid h-7 min-w-7 place-items-center rounded-full text-base font-bold sm:text-lg" :class="{ 'scope-light bg-navy-900 px-1 !text-white': day === today }">{{ dayNumber(day) }}</span>
            <template v-if="on(day).length">
              <UiIcon :name="lookOf(on(day)[0].type).icon" :size="19" class="sm:hidden" />
              <span class="hidden w-full items-center justify-center gap-1 text-center text-xs font-bold leading-tight sm:flex"><span class="line-clamp-2 [overflow-wrap:anywhere]">{{ on(day)[0].title }}</span></span>
              <span v-if="on(day).length > 1" class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-bold shadow-soft">{{ on(day).length }}</span>
            </template>
          </button>
        </div>
        <ul v-if="shownTypes.length" class="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm font-semibold"><li v-for="type in shownTypes" :key="type" class="flex items-center gap-1.5"><span class="grid h-6 w-6 place-items-center rounded-full text-navy-900" :class="lookOf(type).tone.strong"><UiIcon :name="lookOf(type).icon" :size="14" /></span>{{ type }}</li></ul>
      </div>
    </section>

    <section class="rounded-4xl bg-white p-5 shadow-soft sm:rounded-5xl sm:p-6" aria-live="polite" data-test="day">
      <h2 class="text-2xl">{{ selected === today ? 'Today' : formatLongDate(selected) }}</h2><p v-if="selected === today">{{ formatLongDate(today) }}</p>
      <ul v-if="on(selected).length" class="mt-4 space-y-3"><li v-for="item in on(selected)" :key="item.key" class="overflow-hidden rounded-3xl" :class="lookOf(item.type).tone.soft">
        <AppImage v-if="item.image" :src="item.image" alt="" class="aspect-[16/8] w-full" />
        <div class="flex gap-3 p-4"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-navy-900" :class="lookOf(item.type).tone.strong"><UiIcon :name="lookOf(item.type).icon" /></span><div class="min-w-0"><p class="text-sm font-semibold">{{ item.type }}</p><h3 class="text-xl leading-tight">{{ item.title }}</h3><p v-if="item.note" class="mt-1">{{ item.note }}</p><NuxtLink v-if="item.to" :to="item.to" class="link mt-2 inline-block">See more</NuxtLink></div></div>
      </li></ul>
      <p v-else class="mt-3 text-lg">{{ isWeekend(selected) ? 'The preschool is closed at the weekend.' : 'Nothing special on this day.' }}</p>
      <UiButton v-if="canAdd" class="mt-5" variant="sun" icon="Plus" data-test="add-on-day" @click="$emit('add', selected)">Add to this day</UiButton>
      <template v-if="upcoming.length"><h3 class="mb-3 mt-7 text-xl">Coming next</h3><ul class="space-y-2"><li v-for="item in upcoming" :key="item.key"><button type="button" class="flex min-h-14 w-full items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-sky-100" @click="open(item.date)"><span class="grid w-12 shrink-0 rounded-2xl py-1.5 text-center font-display leading-none text-navy-900" :class="lookOf(item.type).tone.strong"><span class="text-lg font-extrabold">{{ dayNumber(item.date) }}</span><span class="text-xs font-bold">{{ monthShort(item.date) }}</span></span><span class="min-w-0"><span class="block font-semibold leading-tight text-navy-900">{{ item.title }}</span><span class="text-sm">{{ item.type }}</span></span></button></li></ul></template>
    </section>
  </div>
</template>
