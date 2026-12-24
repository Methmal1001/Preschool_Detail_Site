<script setup>
/** Table on wide screens, stacked cards on phones. */
defineProps({ rows: { type: Array, required: true }, columns: { type: Array, required: true }, lookups: { type: Object, default: () => ({}) }, ariaSort: { type: Function, required: true }, loading: Boolean, label: { type: String, required: true } })
defineEmits(['sort', 'open'])
</script>

<template>
  <div :aria-busy="loading" class="transition-opacity" :class="{ 'opacity-50': loading }">
    <div class="relative hidden overflow-x-auto lg:block">
      <table class="w-full text-left" data-test="table"><caption class="sr-only">{{ label }}</caption>
        <thead class="border-y border-navy-900/[.07] bg-sky-50"><tr><th v-for="column in columns" :key="column.key" scope="col" :aria-sort="column.sort ? ariaSort(column.key) : undefined" class="px-5 py-1 text-sm font-semibold text-navy-700"><button v-if="column.sort" type="button" class="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 hover:text-navy-900" @click="$emit('sort', column.key)">{{ column.label }}<UiIcon :name="ariaSort(column.key) === 'none' ? 'ArrowUpDown' : 'ChevronDown'" :size="15" :class="{ 'rotate-180': ariaSort(column.key) === 'ascending' }" /></button><template v-else>{{ column.label }}</template></th><th scope="col" class="px-5"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody class="divide-y divide-navy-900/[.06]"><tr v-for="row in rows" :key="row.id" class="hover:bg-sky-50/70">
          <td v-for="column in columns" :key="column.key" class="px-5 py-3"><button v-if="column.primary" type="button" class="flex min-h-11 items-center gap-3 text-left font-semibold text-navy-900 hover:underline" @click="$emit('open', row)"><AppImage v-if="column.thumb && row.image" :src="row.image" alt="" sizes="60px" class="h-11 w-14 shrink-0 rounded-xl" />{{ row[column.key] }}</button><AdminCell v-else :row="row" :column="column" :lookups="lookups" /></td>
          <td class="w-px whitespace-nowrap px-3 py-2 text-right"><slot name="actions" :row="row" /></td>
        </tr></tbody>
      </table>
    </div>
    <ul class="divide-y divide-navy-900/[.07] border-t border-navy-900/[.07] lg:hidden"><li v-for="row in rows" :key="row.id" class="p-4 sm:p-5">
      <button type="button" class="flex min-h-11 w-full items-center gap-3 text-left font-display text-lg font-bold text-navy-900" @click="$emit('open', row)"><AppImage v-if="columns[0].thumb && row.image" :src="row.image" alt="" sizes="60px" class="h-12 w-16 shrink-0 rounded-xl" /><span class="min-w-0 break-words">{{ row[columns[0].key] }}</span></button>
      <dl class="mt-2 space-y-1.5"><div v-for="column in columns.slice(1)" :key="column.key" class="flex items-start justify-between gap-4"><dt class="text-sm text-navy-500">{{ column.label }}</dt><dd class="min-w-0 break-words text-right"><AdminCell :row="row" :column="column" :lookups="lookups" /></dd></div></dl>
      <div class="mt-2 flex flex-wrap justify-end"><slot name="actions" :row="row" /></div>
    </li></ul>
  </div>
</template>
