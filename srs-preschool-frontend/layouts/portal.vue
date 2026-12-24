<script setup>
const { unread, refreshUnread } = usePortal()
onMounted(refreshUnread)
const groups = computed(() => [
  { title: '', items: [{ label: 'Home', to: '/portal', icon: 'House' }, { label: 'Workbench', to: '/workbench', icon: 'Puzzle' }, { label: 'My children', to: '/portal/children', icon: 'Baby' }, { label: 'Daily updates', to: '/portal/updates', icon: 'Newspaper' }, { label: 'Attendance', to: '/portal/attendance', icon: 'ClipboardCheck' }, { label: 'Weekly investment', to: '/portal/investment', icon: 'PiggyBank' }, { label: 'Write to the teacher', to: '/portal/messages', icon: 'MessageCircle' }, { label: 'My account', to: '/portal/account', icon: 'User' }] },
  { title: 'More', folded: true, items: [{ label: 'Announcements', to: '/portal/announcements', icon: 'Megaphone' }, { label: 'Special events', to: '/portal/events', icon: 'PartyPopper' }, { label: 'Gallery', to: '/portal/gallery', icon: 'Images' }, { label: 'Notifications', to: '/portal/notifications', icon: 'Bell', count: unread.value }, { label: 'Applications', to: '/portal/applications', icon: 'ClipboardList' }] }
])
const tabs = [{ label: 'Home', to: '/portal', icon: 'House' }, { label: 'Workbench', to: '/workbench', icon: 'Puzzle' }, { label: 'Children', to: '/portal/children', icon: 'Baby' }, { label: 'Updates', to: '/portal/updates', icon: 'Newspaper' }]
</script>

<template>
  <DashboardShell :groups="groups" :tabs="tabs" home="/portal" label="My preschool">
    <template #tools><NuxtLink to="/portal/notifications" class="icon-btn relative" :aria-label="`Notifications, ${unread} unread`"><UiIcon name="Bell" :size="22" /><span v-if="unread" class="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-blush-600" /></NuxtLink></template>
    <slot />
  </DashboardShell>
</template>
