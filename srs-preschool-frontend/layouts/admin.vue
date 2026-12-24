<script setup>
const { session } = useAuth()
const menu = computed(() => adminMenu(session.value?.role))
const tabs = computed(() => [['', 'Home', 'House'], ['attendance', 'Attendance', 'ClipboardCheck'], ['announcements', 'Announce', 'Megaphone'], ['tasks', 'Tasks', 'ListChecks'], ['admissions', 'Admissions', 'ClipboardList'], ['parents', 'Parents', 'Users'], ['gallery', 'Gallery', 'Images']]
  .filter(([key]) => canOpen(session.value?.role, key || 'dashboard')).slice(0, 4).map(([key, label, icon]) => ({ label, icon, to: key ? `/admin/${key}` : '/admin' })))
</script>

<template>
  <DashboardShell :groups="menu" :tabs="tabs" home="/admin" :label="session?.role === 'Teacher' ? 'Teacher workbench' : 'School administration'">
    <template #tools><NuxtLink to="/admin/account" class="icon-btn" aria-label="Change my password"><UiIcon name="Settings" /></NuxtLink></template>
    <slot />
  </DashboardShell>
</template>
