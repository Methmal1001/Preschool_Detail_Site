<script setup>
import { classroomApi, ATTENDANCE_STATUSES } from '~/services/classroom.js'
definePageMeta({ layout: 'admin' })
const today = schoolToday()
const sheet = useClassSheet({ period: today, load: classroomApi.attendanceSheet, save: classroomApi.saveAttendance, saved: count => `Attendance saved for ${count} children.` })
const { classes, classId, period, rows, loading, busy, dirty } = sheet
const closed = computed(() => isWeekend(period.value))
const counts = computed(() => Object.fromEntries(ATTENDANCE_STATUSES.map(s => [s, rows.value.filter(r => r.status === s).length])))
const unmarked = computed(() => rows.value.filter(r => !r.status).length)
const look = { Present: ['Check', 'peer-checked:bg-mint-300'], Late: ['Clock', 'peer-checked:bg-sun-300'], Absent: ['X', 'peer-checked:bg-blush-300'] }
const all = (status) => { rows.value.forEach((row) => { if (!row.status) row.status = status }) }
const pickDate = (event) => { const value = event.target.value; if (value && value <= today) sheet.go({ period: value }); event.target.value = period.value }
</script>

<template>
  <div>
    <DashTitle title="Attendance" :text="formatLongDate(period)"><UiButton size="lg" :busy="busy" :disabled="!dirty || closed" icon="Check" class="!hidden lg:!inline-flex" data-test="save-sheet" @click="sheet.submit">Save attendance</UiButton></DashTitle>
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <ClassTabs :classes="classes" :model-value="classId" @choose="id => sheet.go({ classId: id })" />
      <div class="flex items-center gap-1"><button type="button" class="icon-btn bg-white" aria-label="Previous day" @click="sheet.go({ period: addDays(period, -1) })"><UiIcon name="ChevronLeft" /></button><input :value="period" type="date" name="date" :max="today" aria-label="Date" class="input !w-auto" @change="pickDate"><button type="button" class="icon-btn bg-white disabled:opacity-30" aria-label="Next day" :disabled="period >= today" @click="sheet.go({ period: addDays(period, 1) })"><UiIcon name="ChevronRight" /></button></div>
    </div>
    <UiEmpty v-if="closed" icon="Sun" title="The preschool is closed on this day" text="Choose a day from Monday to Friday." />
    <section v-else class="panel overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/[.07] p-4 sm:px-6">
        <p class="flex flex-wrap gap-x-5 gap-y-1" aria-live="polite" data-test="counts"><span v-for="(count, status) in counts" :key="status"><span class="text-xl font-bold text-navy-900">{{ count }}</span> {{ status.toLowerCase() }}</span><span v-if="unmarked"><span class="text-xl font-bold text-navy-900">{{ unmarked }}</span> not marked</span></p>
        <UiButton v-if="unmarked" variant="sun" size="sm" icon="ListChecks" data-test="mark-all" @click="all('Present')">Mark the rest present</UiButton>
      </div>
      <ul class="divide-y divide-navy-900/[.07]" :class="{ 'opacity-50': loading }" data-test="sheet">
        <li v-for="row in rows" :key="row.studentId" class="grid items-center gap-3 p-4 sm:px-6 lg:grid-cols-[1fr_auto] xl:grid-cols-[1fr_auto_16rem]">
          <p class="flex items-center gap-3 font-display text-lg font-bold text-navy-900"><UiAvatar :name="row.name" class="h-12 w-12 rounded-full" />{{ row.name }}</p>
          <fieldset class="grid grid-cols-3 gap-1.5 sm:flex sm:gap-2"><legend class="sr-only">{{ row.name }}</legend><label v-for="status in ATTENDANCE_STATUSES" :key="status" class="cursor-pointer"><input v-model="row.status" type="radio" :name="`status-${row.studentId}`" :value="status" class="peer sr-only"><span class="flex min-h-12 items-center justify-center gap-1 rounded-full border-2 border-navy-900/10 px-1 sm:gap-1.5 sm:px-3.5 font-semibold text-navy-700 transition active:scale-95 peer-checked:border-transparent peer-checked:text-[#16213F] peer-focus-visible:ring-4 peer-focus-visible:ring-sky-400" :class="look[status][1]"><UiIcon :name="look[status][0]" :size="17" />{{ status }}</span></label></fieldset>
          <input v-model="row.note" type="text" class="input lg:col-span-2 xl:col-span-1" :aria-label="`Note for ${row.name}`" placeholder="Note" maxlength="120">
        </li>
      </ul>
    </section>
    <SaveBar :show="dirty && !closed" :busy="busy" label="Save attendance" @save="sheet.submit" />
  </div>
</template>
