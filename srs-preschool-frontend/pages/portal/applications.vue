<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { settings } = useSite()
const { data: applications } = await useAsyncData('portal-applications', () => api.applications())
</script>

<template>
  <div>
    <DashTitle title="Applications"><UiButton v-if="settings.admissionsOpen" to="/admissions/apply" icon="Plus">New application</UiButton></DashTitle>
    <UiEmpty v-if="!applications.length" icon="ClipboardList" title="No applications yet" text="Applications you send while signed in are listed here." />
    <div class="space-y-6"><article v-for="item in applications" :key="item.id" class="panel grid gap-8 p-6 sm:p-8 md:grid-cols-2" data-test="application"><div><p>{{ item.reference }}</p><h2 class="mb-3 mt-1 text-2xl">{{ item.childName }}</h2><UiBadge :value="item.status" /><dl class="mt-6 space-y-3"><div v-for="[label, value] in [['Program', item.program], ['Preferred start', formatDate(item.startDate)], ['Sent', formatDate(item.createdAt)], ['Documents', item.documents.map(d => d.name).join(', ') || 'None added']]" :key="label"><dt class="text-sm">{{ label }}</dt><dd class="break-words font-semibold text-navy-900">{{ value }}</dd></div></dl></div><div><h3 class="mb-5 text-lg">History</h3><StatusTimeline :entries="item.timeline" /></div></article></div>
  </div>
</template>
