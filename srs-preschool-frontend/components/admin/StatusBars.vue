<script setup>
const props = defineProps({ items: { type: Array, required: true } })
const total = computed(() => props.items.reduce((sum, i) => sum + i.value, 0) || 1)
const max = computed(() => Math.max(1, ...props.items.map(i => i.value)))
</script>

<template>
  <ul class="space-y-4"><li v-for="item in items" :key="item.label"><NuxtLink :to="{ path: '/admin/admissions', query: { status: item.label } }" class="group block"><span class="mb-1.5 flex justify-between"><span class="font-semibold text-navy-900 group-hover:underline">{{ item.label }}</span><span class="text-navy-500"><span class="font-semibold text-navy-900">{{ item.value }}</span> ({{ Math.round(item.value / total * 100) }}%)</span></span><span class="block h-3 rounded-r bg-sky-100"><span class="block h-3 rounded-r bg-[#2F7FC1] transition-all group-hover:bg-sky-700" :style="{ width: `${item.value / max * 100}%` }" /></span></NuxtLink></li></ul>
</template>
