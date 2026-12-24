<script setup>
defineProps({ value: { type: Number, required: true } })
</script>

<template>
  <span class="inline-flex gap-0.5" role="img" :aria-label="`${value} out of 5 stars`"><UiIcon v-for="n in 5" :key="n" name="Star" :size="20" :class="n <= value ? 'fill-sun-400 text-sun-400' : 'text-navy-900/20'" /></span>
</template>
