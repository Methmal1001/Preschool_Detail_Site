<script setup>
defineProps({ items: { type: Array, required: true } })
const icon = { Important: 'Megaphone', Holiday: 'Sun', General: 'Bell' }
const tone = { Important: 'bg-blush-100 text-blush-600', Holiday: 'bg-sun-100 text-sun-600', General: 'bg-sky-100 text-sky-700' }
</script>

<template>
  <ul class="divide-y divide-navy-900/10">
    <li v-for="item in items" :key="item.id" class="flex gap-4 py-5 first:pt-0 last:pb-0">
      <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" :class="tone[item.category]"><UiIcon :name="icon[item.category]" /></span>
      <div>
        <h3 class="text-lg">{{ item.title }}</h3>
        <p class="text-sm text-navy-500">{{ item.category }}, {{ formatDate(item.date) }}</p>
        <p class="mt-1.5">{{ item.body }}</p>
      </div>
    </li>
  </ul>
</template>
