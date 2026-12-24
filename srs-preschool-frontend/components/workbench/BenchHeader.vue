<script setup>
defineProps({ title: { type: String, required: true }, si: { type: String, default: '' } })
const { stars } = useWorkbench()
</script>

<template>
  <div class="mb-8 flex items-center gap-3 sm:gap-5"><NuxtLink to="/workbench" class="icon-btn !h-14 !w-14 bg-white shadow-soft" aria-label="Back to the workbench"><UiIcon name="ArrowLeft" :size="26" /></NuxtLink><div class="min-w-0 flex-1"><h1 class="text-3xl leading-tight sm:text-4xl">{{ title }}</h1><p v-if="si" lang="si" class="text-lg">{{ si }}</p></div><p class="scope-light flex items-center gap-2 rounded-full bg-sun-300 px-4 py-2 font-display text-xl font-extrabold text-navy-900"><UiIcon name="Star" class="fill-sun-600 text-sun-600" /><span class="sr-only">Stars:</span>{{ stars }}</p></div>
</template>
