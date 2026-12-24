<script setup>
/** Files for an application. They are sent with the form and stored privately by the API. */
const model = defineModel({ type: Array, default: () => [] })
const error = ref('')
const over = ref(false)
const TYPES = ['application/pdf', 'image/jpeg', 'image/png']
function add(list) {
  error.value = ''
  for (const file of list) {
    if (!TYPES.includes(file.type)) error.value = `${file.name} was not added. Use a PDF, JPG or PNG file.`
    else if (file.size > 5 * 1024 * 1024) error.value = `${file.name} was not added. Files can be up to 5 MB.`
    else if (model.value.length >= 5) error.value = 'You can add up to 5 files.'
    else if (!model.value.some(doc => doc.name === file.name)) model.value = [...model.value, { name: file.name, size: file.size, file }]
  }
}
const pick = (event) => { add(event.target.files); event.target.value = '' }
</script>

<template>
  <div>
    <label class="flex cursor-pointer flex-col items-center rounded-4xl border-2 border-dashed px-6 py-10 text-center transition focus-within:ring-4 focus-within:ring-sky-300 hover:bg-sky-50" :class="over ? 'border-sky-500 bg-sky-50' : 'border-navy-900/25'" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="over = false; add($event.dataTransfer.files)">
      <UiIcon name="Upload" :size="30" class="text-sky-600" />
      <span class="mt-3 font-display text-lg font-bold text-navy-900">Choose files or drop them here</span>
      <span class="mt-1">Birth certificate and immunisation record. PDF, JPG or PNG, up to 5 MB each.</span>
      <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" class="sr-only" data-test="documents" @change="pick">
    </label>
    <p v-if="error" role="alert" class="mt-3 font-semibold text-blush-600">{{ error }}</p>
    <ul v-if="model.length" class="mt-4 space-y-2"><li v-for="doc in model" :key="doc.name" class="flex items-center gap-3 rounded-2xl bg-mint-50 py-1.5 pl-4 pr-2"><UiIcon name="FileText" class="text-mint-600" /><span class="min-w-0 flex-1 truncate font-semibold text-navy-900">{{ doc.name }}</span><span class="text-sm">{{ formatSize(doc.size) }}</span><button type="button" class="icon-btn" :aria-label="`Remove ${doc.name}`" @click="model = model.filter(d => d !== doc)"><UiIcon name="X" :size="18" /></button></li></ul>
  </div>
</template>
