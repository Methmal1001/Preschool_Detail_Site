<script setup>
const props = defineProps({ row: { type: Object, required: true }, column: { type: Object, required: true }, lookups: { type: Object, required: true } })
const value = computed(() => props.row[props.column.key])
const refName = computed(() => [].concat(value.value).map(id => props.lookups[props.column.key]?.find(o => String(o.value) === String(id))?.label).filter(Boolean).join(', ') || props.column.empty || 'Not set')
</script>

<template>
  <UiBadge v-if="column.type === 'badge'" :value="String(value)" />
  <UiBadge v-else-if="column.type === 'published'" :value="value ? 'Published' : 'Draft'" />
  <span v-else-if="column.type === 'yesno'" class="inline-flex items-center gap-1.5"><UiIcon :name="value ? 'CircleCheck' : 'CircleX'" :size="18" :class="value ? 'text-mint-600' : 'text-navy-400'" />{{ value ? 'Given' : 'Not given' }}</span>
  <StarRating v-else-if="column.type === 'stars'" :value="Number(value)" />
  <template v-else-if="column.type === 'date'">{{ formatDate(value) }}</template>
  <template v-else-if="column.type === 'ref'">{{ refName }}</template>
  <span v-else-if="column.type === 'capital'" class="capitalize">{{ value === 'image' ? 'photo' : value }}</span>
  <span v-else-if="column.type === 'long'" class="line-clamp-2 max-w-sm">{{ value }}</span>
  <template v-else>{{ value }}</template>
</template>
