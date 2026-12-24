<script setup>
defineProps({ items: { type: Array, required: true } })
const model = defineModel({ type: Number, required: true })
</script>

<template><div v-if="items.length > 1" class="mb-6 inline-flex flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-soft" role="group" aria-label="Choose a child"><button v-for="child in items" :key="child.id" type="button" :aria-pressed="model === child.id" class="min-h-11 rounded-full px-5 font-display text-lg font-bold text-navy-900" :class="{ 'bg-sun-200': model === child.id }" @click="model = child.id">{{ child.name.split(' ')[0] }}</button></div></template>
