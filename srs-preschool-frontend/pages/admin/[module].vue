<script setup>
definePageMeta({
  layout: 'admin',
  key: route => route.path,
  validate: route => !!ADMIN_MODULES[route.params.module]?.fields
})
const route = useRoute()
</script>

<template><AdminResource :module-key="route.params.module" /></template>
