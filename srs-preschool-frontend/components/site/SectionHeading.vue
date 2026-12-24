<script setup>
defineProps({ title: { type: String, required: true }, text: { type: String, default: '' }, to: { type: String, default: '' }, linkLabel: { type: String, default: '' }, sample: Boolean })
</script>

<template>
  <div v-reveal class="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-14">
    <div class="max-w-2xl">
      <h2 class="h-section">{{ title }}</h2>
      <p v-if="text" class="lead mt-4">{{ text }}</p>
      <SampleTag v-if="sample" class="mt-4" />
    </div>
    <UiButton v-if="to" :to="to" variant="outline" icon-end="ArrowRight">{{ linkLabel }}</UiButton>
  </div>
</template>
