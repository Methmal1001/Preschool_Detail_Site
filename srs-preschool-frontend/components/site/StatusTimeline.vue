<script setup>
defineProps({ entries: { type: Array, required: true } })
</script>

<template>
  <ol class="space-y-5"><li v-for="(entry, i) in entries" :key="i" class="relative flex gap-4">
    <span v-if="i < entries.length - 1" class="absolute left-[.6875rem] top-6 h-full w-0.5 bg-navy-900/15" aria-hidden="true" />
    <span class="relative mt-1 h-6 w-6 shrink-0 rounded-full border-4 border-white ring-2" :class="i === entries.length - 1 ? 'bg-sun-400 ring-navy-900' : 'bg-mint-400 ring-mint-400'" />
    <div><p class="font-display text-lg font-bold text-navy-900">{{ entry.status }}</p><p v-if="entry.note">{{ entry.note }}</p><p class="text-sm text-navy-500">{{ formatDate(entry.at) }}</p></div>
  </li></ol>
</template>
