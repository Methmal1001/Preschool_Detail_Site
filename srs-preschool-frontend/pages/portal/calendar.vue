<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children } = await useAsyncData('calendar-children', () => api.children())
const childId = ref(children.value[0]?.id || 0)
const classId = computed(() => Number(children.value.find(c => c.id === childId.value)?.classId) || 0)
</script>

<template><div><DashTitle title="Calendar" text="Class days, holidays and special events." /><ChildTabs v-if="children.length" v-model="childId" :items="children" /><MonthCalendar :class-id="classId" /></div></template>
