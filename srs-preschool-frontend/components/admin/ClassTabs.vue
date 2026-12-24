<script setup>
defineProps({ classes: { type: Array, required: true }, modelValue: { type: Number, required: true } })
defineEmits(['choose'])
</script>

<template><div class="inline-flex flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-soft" role="group" aria-label="Choose a class"><button v-for="item in classes" :key="item.id" type="button" :aria-pressed="modelValue === item.id" :data-class="item.id" class="min-h-11 rounded-full px-5 font-display text-lg font-bold text-navy-900 transition" :class="{ 'bg-sun-200': modelValue === item.id }" @click="modelValue !== item.id && $emit('choose', item.id)">{{ item.name }}</button></div></template>
