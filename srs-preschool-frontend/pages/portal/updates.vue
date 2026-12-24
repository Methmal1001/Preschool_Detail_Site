<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: updates } = await useAsyncData('portal-updates', () => api.updates())
</script>

<template>
  <div>
    <DashTitle title="Class updates" text="Small moments from the week, shared by the teachers." />
    <UiEmpty v-if="!updates.length" icon="Newspaper" title="No updates yet" />
    <ul class="grid gap-6 md:grid-cols-2"><li v-for="item in updates" :key="item.id" class="panel overflow-hidden"><AppImage v-if="item.image" :src="item.image" alt="Sample class photo" class="aspect-[16/9] w-full" /><div class="p-6"><p class="text-sm">{{ formatLongDate(item.date) }}</p><h2 class="mt-1 text-2xl">{{ item.title }}</h2><p class="mt-2">{{ item.body }}</p></div></li></ul>
  </div>
</template>
