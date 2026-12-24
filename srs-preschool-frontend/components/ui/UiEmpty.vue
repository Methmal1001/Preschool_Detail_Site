<script setup>
defineProps({ title: { type: String, required: true }, text: { type: String, default: '' }, icon: { type: String, default: 'Shapes' } })
</script>

<template>
  <div class="flex flex-col items-center rounded-3xl bg-sky-50 px-6 py-12 text-center">
    <span class="mb-4 grid h-14 w-14 place-items-center rounded-full bg-white text-sky-600"><UiIcon :name="icon" :size="26" /></span>
    <h3 class="text-xl">{{ title }}</h3>
    <p v-if="text" class="mt-1 max-w-md">{{ text }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
  </div>
</template>
