<script setup>
const props = defineProps({ title: { type: String, required: true }, text: { type: String, default: '' }, area: { type: String, default: '' } })
useHead({ title: () => `${props.title} | SRS Preschool` })
</script>

<template>
  <div class="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 class="text-3xl tracking-tight">{{ title }}</h1><p v-if="text" class="mt-1">{{ text }}</p></div><div class="flex flex-wrap gap-2"><slot /></div></div>
</template>
