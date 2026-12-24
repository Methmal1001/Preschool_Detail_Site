<script setup>
import { resources } from '~/services/resources.js'
/** Who added a record and who changed it last. */
const props = defineProps({ resource: { type: String, required: true }, item: { type: Object, required: true } })
const info = ref(null)
watch(() => [props.item.id, props.item.updatedAt], async () => { info.value = await resources[props.resource].changes(props.item.id).catch(() => null) }, { immediate: true })
const lines = computed(() => info.value ? [['Added', info.value.createdBy, info.value.createdAt], ['Last changed', info.value.updatedBy, info.value.updatedAt]].filter(([, , at]) => at) : [])
</script>

<template>
  <dl v-if="lines.length" class="mt-6 grid gap-3 rounded-3xl bg-sky-50 p-5 sm:grid-cols-2" data-test="changed-by"><div v-for="[label, name, at] in lines" :key="label"><dt class="text-sm text-navy-500">{{ label }}</dt><dd class="break-words font-medium text-navy-900">{{ name ? `${name}, ` : '' }}{{ formatDate(at) }}</dd></div></dl>
</template>
