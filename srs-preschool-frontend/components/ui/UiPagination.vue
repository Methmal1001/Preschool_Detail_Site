<script setup>
const props = defineProps({ total: { type: Number, required: true }, totalPages: { type: Number, required: true }, pageSize: { type: Number, required: true } })
const page = defineModel('page', { type: Number, required: true })
const from = computed(() => props.total ? (page.value - 1) * props.pageSize + 1 : 0)
const to = computed(() => Math.min(page.value * props.pageSize, props.total))
</script>

<template>
  <nav class="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
    <p class="text-sm text-navy-500" aria-live="polite">Showing {{ from }}–{{ to }} of {{ total }}</p>
    <div v-if="totalPages > 1" class="flex items-center gap-1">
      <button type="button" class="icon-btn disabled:opacity-30" aria-label="Previous page" :disabled="page <= 1" @click="page--"><UiIcon name="ChevronLeft" /></button>
      <span class="px-2 text-sm font-semibold tabular-nums text-navy-900">Page {{ page }} of {{ totalPages }}</span>
      <button type="button" class="icon-btn disabled:opacity-30" aria-label="Next page" :disabled="page >= totalPages" @click="page++"><UiIcon name="ChevronRight" /></button>
    </div>
  </nav>
</template>
