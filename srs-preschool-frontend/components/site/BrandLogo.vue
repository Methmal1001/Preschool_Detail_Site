<script setup>
defineProps({ light: Boolean, to: { type: String, default: '/' } })
</script>

<template>
  <NuxtLink :to="to" class="inline-flex shrink-0 items-center gap-2.5" aria-label="SRS Preschool home">
    <BrandMark class="h-11 w-11" />
    <span class="font-display leading-none" :class="light ? 'text-white' : 'text-navy-900'">
      <span class="block text-2xl font-extrabold tracking-tight">SRS</span>
      <span class="block text-sm font-semibold">Preschool</span>
    </span>
  </NuxtLink>
</template>
