<script setup>
defineProps({ filters: { type: Array, default: () => [] }, values: { type: Object, required: true }, filtered: Boolean, label: { type: String, required: true } })
const search = defineModel('search', { type: String, required: true })
defineEmits(['clear'])
const normal = options => (options || []).map(o => typeof o === 'object' ? o : { value: o, label: o })
</script>

<template>
  <div class="flex flex-wrap items-center gap-3 p-4 sm:p-5">
    <div class="relative w-full min-w-0 sm:w-auto sm:min-w-64 sm:flex-1"><UiIcon name="Search" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-500" /><input v-model="search" type="search" :aria-label="`Search ${label.toLowerCase()}`" placeholder="Search" class="input !py-2.5 !pl-11" data-test="search"></div>
    <select v-for="filter in filters" :key="filter.key" v-model="values[filter.key]" :aria-label="`Filter by ${filter.label.toLowerCase()}`" class="input !w-auto min-w-0 max-w-full flex-1 cursor-pointer !py-2.5 sm:flex-none" :data-test="`filter-${filter.key}`"><option value="">{{ filter.label }}: all</option><option v-for="option in normal(filter.options)" :key="option.value" :value="option.value">{{ option.label }}</option></select>
    <UiButton v-if="filtered" variant="ghost" icon="X" @click="$emit('clear')">Clear</UiButton>
  </div>
</template>
