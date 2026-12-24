<script setup>
import { classroomApi } from '~/services/classroom.js'
definePageMeta({ layout: 'admin' })
const thisWeek = weekStart(schoolToday())
const sheet = useClassSheet({ period: thisWeek, load: classroomApi.investmentSheet, save: classroomApi.saveInvestments, saved: count => `Weekly amounts saved for ${count} children.` })
const { classes, classId, period, rows, loading, busy, dirty } = sheet
const amount = row => Number(row.amount) || 0
const total = computed(() => rows.value.reduce((sum, row) => sum + amount(row), 0))
const entered = computed(() => rows.value.filter(row => row.amount !== '').length)
</script>

<template>
  <div>
    <DashTitle title="Weekly investment" text="Type the amount each child brought. Money is handed over at the preschool, never online."><UiButton size="lg" :busy="busy" :disabled="!dirty" icon="Check" class="!hidden lg:!inline-flex" data-test="save-sheet" @click="sheet.submit">Save amounts</UiButton></DashTitle>
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <ClassTabs :classes="classes" :model-value="classId" @choose="id => sheet.go({ classId: id })" />
      <div class="flex items-center gap-1"><button type="button" class="icon-btn bg-white" aria-label="Previous week" @click="sheet.go({ period: addDays(period, -7) })"><UiIcon name="ChevronLeft" /></button><p class="min-w-44 text-center font-semibold text-navy-900" data-test="week">{{ period === thisWeek ? 'This week' : 'Week of' }}<span class="block text-sm font-normal">{{ formatDate(period) }}</span></p><button type="button" class="icon-btn bg-white disabled:opacity-30" aria-label="Next week" :disabled="period >= thisWeek" @click="sheet.go({ period: addDays(period, 7) })"><UiIcon name="ChevronRight" /></button></div>
    </div>
    <div class="scope-light mb-6 flex flex-wrap items-center gap-5 rounded-4xl bg-sun-300 p-6 text-navy-900"><span class="bob grid h-16 w-16 place-items-center rounded-3xl bg-white"><UiIcon name="PiggyBank" :size="34" /></span><p><span class="block font-display text-4xl font-extrabold" data-test="total">{{ formatMoney(total) }}</span>from {{ entered }} of {{ rows.length }} children</p></div>
    <section class="panel overflow-hidden">
      <ul class="divide-y divide-navy-900/[.07]" :class="{ 'opacity-50': loading }" data-test="sheet">
        <li v-for="row in rows" :key="row.studentId" class="grid items-center gap-3 p-4 sm:px-6 md:grid-cols-[1fr_11rem] xl:grid-cols-[1fr_11rem_16rem_9rem]">
          <p class="flex items-center gap-3 font-display text-lg font-bold text-navy-900"><UiAvatar :name="row.name" class="h-12 w-12 rounded-full" />{{ row.name }}</p>
          <span class="relative block"><span class="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-navy-500" aria-hidden="true">Rs.</span><input v-model="row.amount" type="number" inputmode="decimal" min="0" max="100000" step="any" class="input !pl-12 text-right font-semibold" :aria-label="`Amount in rupees for ${row.name}`"></span>
          <input v-model="row.note" type="text" class="input" :aria-label="`Note for ${row.name}`" placeholder="Note" maxlength="120">
          <p class="text-sm md:text-right">Total so far<span class="block text-base font-bold text-navy-900">{{ formatMoney(row.before + amount(row)) }}</span></p>
        </li>
      </ul>
    </section>
    <SaveBar :show="dirty" :busy="busy" label="Save amounts" @save="sheet.submit" />
  </div>
</template>
