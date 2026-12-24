<script setup>
/** Single-series column chart. Every value is printed on its column. */
const props = defineProps({ items: { type: Array, required: true }, unit: { type: String, required: true } })
const max = computed(() => Math.max(1, ...props.items.map(i => i.value)))
const active = ref(-1)
</script>

<template>
  <div>
    <div class="flex h-56 items-end gap-2 border-b border-navy-900/20 sm:gap-4" aria-hidden="true">
      <div v-for="(item, i) in items" :key="item.label" class="relative flex h-full flex-1 flex-col items-center justify-end" @mouseenter="active = i" @mouseleave="active = -1">
        <span class="mb-1.5 font-semibold text-navy-900">{{ item.value }}</span>
        <span class="w-full max-w-6 rounded-t transition-colors" :class="active === i ? 'bg-sky-700' : 'bg-[#2F7FC1]'" :style="{ height: `${item.value / max * 80}%` }" />
        <span v-if="active === i" class="pointer-events-none absolute bottom-3 z-10 whitespace-nowrap rounded-xl bg-navy-900 px-3 py-2 text-sm font-semibold text-white">{{ item.label }}: {{ item.value }} {{ unit }}</span>
      </div>
    </div>
    <div class="mt-2 flex gap-2 text-sm text-navy-500 sm:gap-4" aria-hidden="true"><span v-for="item in items" :key="item.label" class="flex-1 text-center">{{ item.label }}</span></div>
    <table class="sr-only"><caption>{{ unit }} per month</caption><tbody><tr v-for="item in items" :key="item.label"><th scope="row">{{ item.label }}</th><td>{{ item.value }}</td></tr></tbody></table>
  </div>
</template>
