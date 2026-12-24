<script setup>
definePageMeta({ layout: 'portal' })
const { api, refreshUnread } = usePortal()
const { data: notes, refresh } = await useAsyncData('portal-notes', () => api.notifications())
const read = async (list) => { for (const note of list) await api.markRead(note.id); await Promise.all([refresh(), refreshUnread()]) }
const unread = computed(() => notes.value.filter(n => !n.read))
const icon = { Admission: 'ClipboardList', Event: 'Calendar', Gallery: 'Images', General: 'Bell' }
</script>

<template>
  <div>
    <DashTitle title="Notifications" :text="unread.length ? `${unread.length} unread` : 'You are up to date.'"><UiButton v-if="unread.length" variant="outline" icon="Check" data-test="read-all" @click="read(unread)">Mark all as read</UiButton></DashTitle>
    <UiEmpty v-if="!notes.length" icon="Bell" title="No notifications" />
    <ul v-else class="panel divide-y divide-navy-900/[.07]"><li v-for="note in notes" :key="note.id" class="flex flex-wrap items-start gap-4 p-5 sm:flex-nowrap"><span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" :class="note.read ? 'bg-navy-900/[.05]' : 'bg-sun-200 text-navy-900'"><UiIcon :name="icon[note.type] || 'Bell'" /></span><div class="min-w-0 flex-1"><h2 class="text-lg">{{ note.title }}<span v-if="!note.read" class="sr-only"> (unread)</span></h2><p>{{ note.body }}</p><p class="mt-1 text-sm text-navy-500">{{ formatDate(note.createdAt) }}</p></div><UiButton v-if="!note.read" size="sm" variant="ghost" @click="read([note])">Mark as read</UiButton></li></ul>
  </div>
</template>
