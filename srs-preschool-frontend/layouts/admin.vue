<script setup>
const { session } = useAuth()
const menu = computed(() => adminMenu(session.value?.role))
</script>

<template>
  <DashboardShell :groups="menu" home="/admin" :label="session?.role === 'Teacher' ? 'Teacher workbench' : 'School administration'">
    <template #tools><NuxtLink to="/admin/account" class="icon-btn" aria-label="Change my password"><UiIcon name="Settings" /></NuxtLink></template>
    <slot />
  </DashboardShell>
</template>
