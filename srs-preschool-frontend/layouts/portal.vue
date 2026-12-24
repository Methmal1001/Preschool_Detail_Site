<script setup>
const { unread, refreshUnread } = usePortal()
onMounted(refreshUnread)
const groups = computed(() => [
  { title: '', items: [{ label: 'Overview', to: '/portal', icon: 'LayoutDashboard' }] },
  { title: 'My family', items: [{ label: 'My children', to: '/portal/children', icon: 'Baby' }, { label: 'Applications', to: '/portal/applications', icon: 'ClipboardList' }, { label: 'My account', to: '/portal/account', icon: 'User' }] },
  { title: 'At school', items: [{ label: 'Class updates', to: '/portal/updates', icon: 'Newspaper' }, { label: 'Announcements', to: '/portal/announcements', icon: 'Megaphone' }, { label: 'Events', to: '/portal/events', icon: 'Calendar' }, { label: 'Gallery', to: '/portal/gallery', icon: 'Images' }] },
  { title: 'Stay in touch', items: [{ label: 'Notifications', to: '/portal/notifications', icon: 'Bell', count: unread.value }, { label: 'Message the office', to: '/portal/messages', icon: 'MessageCircle' }] }
])
</script>

<template>
  <DashboardShell :groups="groups" home="/portal" label="Parent portal">
    <template #tools><NuxtLink to="/portal/notifications" class="icon-btn relative" :aria-label="`Notifications, ${unread} unread`"><UiIcon name="Bell" :size="22" /><span v-if="unread" class="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-blush-600" /></NuxtLink></template>
    <slot />
  </DashboardShell>
</template>
