<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children } = await useAsyncData('attendance-children', () => api.children())
const childId = ref(children.value[0]?.id || 0)
const { data: records } = await useAsyncData('portal-attendance', () => childId.value ? api.attendance(childId.value) : [], { watch: [childId] })
const recent = computed(() => records.value.slice(0, 20))
const count = status => recent.value.filter(r => r.status === status).length
</script>

<template>
  <div>
    <DashTitle title="Attendance" text="Marked by the teacher each morning." />
    <UiEmpty v-if="!children.length" icon="Baby" title="No children linked yet" />
    <template v-else>
      <ChildTabs v-model="childId" :items="children" />
      <ul class="mb-6 grid grid-cols-3 gap-3 sm:gap-4"><li v-for="[status, tone] in [['Present', 'mint'], ['Late', 'sun'], ['Absent', 'blush']]" :key="status" class="rounded-4xl p-4 sm:p-6" :class="themeOf(tone).mid"><span class="block font-display text-4xl font-extrabold text-navy-900">{{ count(status) }}</span><span class="font-semibold">{{ status }}</span></li></ul>
      <section class="panel p-5 sm:p-6"><h2 class="mb-2 text-xl">Last {{ recent.length }} school days</h2><ul class="divide-y divide-navy-900/[.07]" data-test="attendance"><li v-for="row in recent" :key="row.id" class="flex flex-wrap items-center justify-between gap-2 py-3"><span class="font-semibold text-navy-900">{{ formatLongDate(row.date) }}<span v-if="row.note" class="block font-normal text-navy-700">{{ row.note }}</span></span><UiBadge :value="row.status" /></li></ul><p v-if="!recent.length">Attendance has not been marked yet.</p></section>
    </template>
  </div>
</template>
