<script setup>
definePageMeta({ layout: 'admin' })
const list = ref(null)
const month = ref(null)
</script>

<template><AdminResource ref="list" module-key="calendar" @changed="month?.load()"><template #top><MonthCalendar ref="month" can-add class="mb-7" @add="date => list.create({ date })" /></template></AdminResource></template>
