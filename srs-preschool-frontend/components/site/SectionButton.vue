<script setup>
defineProps({ label: { type: String, required: true }, to: { type: String, default: '' }, href: { type: String, default: '' } })
</script>

<template>
  <div><WorkbenchButton v-if="to === '/workbench'" :label="label" variant="sun" /><UiButton v-else-if="to" :to="to" size="lg" variant="sun" icon-end="ArrowRight">{{ label }}</UiButton><UiButton v-else :href="href" target="_blank" rel="noopener" size="lg" variant="sun" icon-end="ArrowRight">{{ label }}</UiButton></div>
</template>
