<script setup>
import { publicApi } from '~/services/public.js'
/** Month view of events, holidays and class dates. classId 0 shows both classes. */
const props = defineProps({ classId: { type: Number, default: 0 }, canAdd: Boolean })
defineEmits(['add'])
const today = schoolToday()
const month = ref(today.slice(0, 7))
const selected = ref(today)
const items = ref([])
const TONES = { 'Special event': 'blush', Holiday: 'sun', 'Class activity': 'mint', Reminder: 'sky', Meeting: 'lav' }
const days = computed(() => { const first = weekStart(`${month.value}-01`); return Array.from({ length: 42 }, (_, i) => addDays(first, i)).filter((day, i, all) => i < 35 || all[35].startsWith(month.value)) })
const title = computed(() => new Date(`${month.value}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }))
const on = day => items.value.filter(item => item.date === day)
const load = async () => {
  const all = await publicApi.calendar(days.value[0], days.value.at(-1))
  items.value = all.filter(item => !props.classId || !Number(item.classId) || Number(item.classId) === props.classId)
}
function shift(step) {
  const next = step > 0 ? addDays(`${month.value}-28`, 7) : addDays(`${month.value}-01`, -1)
  month.value = next.slice(0, 7)
  selected.value = month.value === today.slice(0, 7) ? today : `${month.value}-01`
}
onMounted(load)
watch([month, () => props.classId], load)
defineExpose({ load })
</script>

<template>
  <div class="grid gap-6 2xl:grid-cols-[1.9fr_1fr]" data-test="calendar">
    <section class="panel p-3 sm:p-6" aria-label="Month">
      <div class="mb-4 flex items-center justify-between gap-2 px-1"><button type="button" class="icon-btn bg-sky-100" aria-label="Previous month" @click="shift(-1)"><UiIcon name="ChevronLeft" /></button><h2 class="text-2xl" aria-live="polite">{{ title }}</h2><button type="button" class="icon-btn bg-sky-100" aria-label="Next month" @click="shift(1)"><UiIcon name="ChevronRight" /></button></div>
      <div class="grid grid-cols-7 text-center text-sm font-semibold text-navy-500" aria-hidden="true"><span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day" class="pb-2">{{ day }}</span></div>
      <div class="grid grid-cols-7 gap-1 sm:gap-1.5">
        <button
          v-for="day in days" :key="day" type="button" :data-day="day" :aria-pressed="selected === day" :aria-current="day === today ? 'date' : undefined" :aria-label="`${formatLongDate(day)}, ${on(day).length} entries`"
          class="flex min-h-12 min-w-0 flex-col items-center gap-1 rounded-2xl p-1 text-navy-900 transition hover:bg-sky-100 sm:min-h-20 sm:items-stretch sm:p-1.5"
          :class="[day.startsWith(month) ? '' : 'opacity-40', isWeekend(day) ? 'bg-navy-900/[.03]' : 'bg-sky-50', { 'ring-2 ring-navy-900': selected === day }]" @click="selected = day"
        >
          <span class="grid h-7 w-7 place-items-center rounded-full text-sm font-bold" :class="{ 'scope-light bg-sun-300 text-navy-900': day === today }">{{ dayNumber(day) }}</span>
          <span class="flex flex-wrap justify-center gap-0.5 sm:hidden"><span v-for="item in on(day).slice(0, 3)" :key="item.key" class="h-2 w-2 rounded-full" :class="themeOf(TONES[item.type]).dot" /></span>
          <span v-for="item in on(day).slice(0, 2)" :key="item.key" class="hidden truncate rounded-lg px-1.5 py-0.5 text-left text-xs font-semibold text-navy-900 sm:block" :class="themeOf(TONES[item.type]).strong">{{ item.title }}</span>
        </button>
      </div>
      <ul class="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-1 text-sm"><li v-for="(tone, type) in TONES" :key="type" class="flex items-center gap-1.5"><span class="h-3 w-3 rounded-full" :class="themeOf(tone).dot" />{{ type }}</li></ul>
    </section>
    <section class="panel self-start p-6" aria-live="polite">
      <h2 class="text-2xl">{{ formatLongDate(selected) }}</h2>
      <ul v-if="on(selected).length" class="mt-4 space-y-3"><li v-for="item in on(selected)" :key="item.key" class="rounded-3xl p-4" :class="themeOf(TONES[item.type]).soft"><p class="text-sm font-semibold">{{ item.type }}</p><h3 class="text-lg"><NuxtLink v-if="item.to" :to="item.to" class="underline underline-offset-4">{{ item.title }}</NuxtLink><template v-else>{{ item.title }}</template></h3><p v-if="item.note" class="mt-1">{{ item.note }}</p></li></ul>
      <p v-else class="mt-3">{{ isWeekend(selected) ? 'The preschool is closed at the weekend.' : 'Nothing special is planned.' }}</p>
      <UiButton v-if="canAdd" class="mt-5" variant="sun" icon="Plus" data-test="add-on-day" @click="$emit('add', selected)">Add to this day</UiButton>
    </section>
  </div>
</template>
