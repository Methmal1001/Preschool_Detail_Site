<script setup>
const props = defineProps({
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  options: { type: Array, default: () => [] },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: Boolean,
  placeholder: { type: String, default: '' },
  rows: { type: Number, default: 4 }
})
const model = defineModel({ type: [String, Number, Boolean, Array, null], default: '' })
defineOptions({ inheritAttrs: false })
// A class (such as the width in a form grid) belongs to the whole field, everything else to the control.
const attrs = useAttrs()
const control = computed(() => { const { class: _, ...rest } = attrs; return rest })
const id = useId()
const visible = ref(false)
const choices = computed(() => props.options.map(option => typeof option === 'object' ? option : { value: option, label: option }))
const lines = computed({ get: () => (model.value || []).join('\n'), set: (value) => { model.value = value.split('\n') } })
const described = computed(() => [props.error && `${id}-error`, props.hint && `${id}-hint`].filter(Boolean).join(' ') || undefined)
const aria = computed(() => ({ id, 'aria-invalid': props.error ? 'true' : undefined, 'aria-describedby': described.value, 'aria-required': props.required || undefined }))
</script>

<template>
  <div :class="$attrs.class">
    <label v-if="type === 'checkbox'" :for="id" class="flex cursor-pointer items-start gap-3 py-1 text-navy-800">
      <input v-model="model" v-bind="{ ...aria, ...control }" type="checkbox" class="mt-0.5 h-6 w-6 shrink-0 cursor-pointer rounded accent-sky-600">
      <span>{{ label }}<span v-if="required" class="text-blush-600" aria-hidden="true"> *</span></span>
    </label>
    <fieldset v-else-if="type === 'choices'" :aria-describedby="described">
      <legend class="mb-1.5 font-semibold text-navy-900">{{ label }}<span v-if="required" class="text-blush-600" aria-hidden="true"> *</span></legend>
      <div class="grid gap-2 sm:grid-cols-2">
        <label v-for="(option, i) in choices" :key="option.value" class="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 text-navy-900 transition focus-within:ring-4 focus-within:ring-sky-300" :class="model.includes(option.value) ? 'border-sky-600 bg-sky-100 font-semibold' : 'border-navy-900/15 hover:bg-sky-50'">
          <input v-model="model" v-bind="control" type="checkbox" :value="option.value" :aria-invalid="error && !i ? 'true' : undefined" class="h-6 w-6 shrink-0 cursor-pointer accent-sky-600">
          <span class="min-w-0 break-words">{{ option.label }}</span>
        </label>
      </div>
    </fieldset>
    <template v-else>
      <label :for="id" class="mb-1.5 block font-semibold text-navy-900">{{ label }}<span v-if="required" class="text-blush-600" aria-hidden="true"> *</span></label>
      <select v-if="type === 'select'" v-model="model" v-bind="{ ...aria, ...control }" class="input cursor-pointer">
        <option value="" disabled>{{ placeholder || 'Choose one' }}</option>
        <option v-for="option in choices" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
      <textarea v-else-if="type === 'textarea'" v-model="model" v-bind="{ ...aria, ...control }" :rows="rows" :placeholder="placeholder" class="input resize-y" />
      <textarea v-else-if="type === 'list'" v-model="lines" v-bind="{ ...aria, ...control }" :rows="rows" :placeholder="placeholder" class="input resize-y" />
      <div v-else class="relative">
        <input v-if="type === 'number'" v-model.number="model" v-bind="{ ...aria, ...control }" type="number" :placeholder="placeholder" class="input">
        <input v-else v-model="model" v-bind="{ ...aria, ...control }" :type="type === 'password' && visible ? 'text' : type" :placeholder="placeholder" class="input" :class="{ 'pr-14': type === 'password' }">
        <button v-if="type === 'password'" type="button" class="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2" :aria-label="visible ? 'Hide password' : 'Show password'" @click="visible = !visible">
          <UiIcon :name="visible ? 'EyeOff' : 'Eye'" />
        </button>
      </div>
    </template>
    <p v-if="hint" :id="`${id}-hint`" class="mt-1.5 text-sm text-navy-500">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-blush-600"><UiIcon name="CircleAlert" :size="16" class="mt-0.5" />{{ error }}</p>
  </div>
</template>
