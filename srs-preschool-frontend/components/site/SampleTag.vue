<script setup>
const { settings } = useSite()
</script>

<template>
  <span v-if="settings.showSampleLabels" class="inline-flex items-center gap-1.5 rounded-full border border-dashed border-navy-500/60 px-3 py-1 text-sm font-medium text-navy-500"><UiIcon name="Info" :size="14" />Sample content</span>
</template>
