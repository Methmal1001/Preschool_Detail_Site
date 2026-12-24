<script setup>
definePageMeta({ layout: 'admin' })
const list = ref(null)
</script>

<template><AdminResource ref="list" module-key="gallery"><template #top><PhotoUploader @added="list.reload()" /></template></AdminResource></template>
