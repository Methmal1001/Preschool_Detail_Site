<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children } = await useAsyncData('investment-children', () => api.children())
const childId = ref(children.value[0]?.id || 0)
const { data: records } = await useAsyncData('portal-investment', () => childId.value ? api.investments(childId.value) : [], { watch: [childId] })
const total = computed(() => records.value.reduce((sum, row) => sum + row.amount, 0))
const chart = computed(() => records.value.slice(0, 6).reverse().map(row => ({ label: formatDate(row.week).slice(0, -5), value: row.amount })))
</script>

<template>
  <div>
    <DashTitle title="Weekly investment" text="Entered by the teacher each week, in rupees." />
    <UiEmpty v-if="!children.length" icon="Baby" title="No children linked yet" />
    <template v-else>
      <ChildTabs v-model="childId" :items="children" />
      <div class="scope-light mb-6 flex flex-wrap items-center gap-5 rounded-5xl bg-sun-300 p-6 text-navy-900 sm:p-8"><span class="bob grid h-20 w-20 place-items-center rounded-3xl bg-white"><UiIcon name="PiggyBank" :size="42" /></span><p class="text-lg"><span class="block font-display text-4xl font-extrabold sm:text-5xl" data-test="total">{{ formatMoney(total) }}</span>invested so far</p></div>
      <div class="grid gap-6 lg:grid-cols-2">
        <section class="panel p-6"><h2 class="mb-5 text-xl">Recent weeks</h2><ColumnChart v-if="chart.length" :items="chart" unit="rupees" /><p v-else>No amounts have been entered yet.</p></section>
        <section class="panel p-6"><h2 class="mb-2 text-xl">Every week</h2><ul class="divide-y divide-navy-900/[.07]" data-test="investments"><li v-for="row in records" :key="row.id" class="flex justify-between gap-3 py-3"><span>Week of {{ formatDate(row.week) }}<span v-if="row.note" class="block text-sm">{{ row.note }}</span></span><span class="font-bold text-navy-900">{{ formatMoney(row.amount) }}</span></li></ul></section>
      </div>
      <p class="mt-6 flex items-start gap-3 rounded-3xl bg-sky-100 p-5"><UiIcon name="Info" class="mt-0.5" />Please bring all payments to the preschool in person. This page only shows what the teacher recorded.</p>
    </template>
  </div>
</template>
