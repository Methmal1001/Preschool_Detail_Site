<script setup>
const props = defineProps({ open: Boolean, title: { type: String, required: true }, wide: Boolean, role: { type: String, default: 'dialog' } })
const emit = defineEmits(['close'])
const panel = ref(null)
const id = useId()
const { onKey } = useFocusTrap(panel, () => props.open, () => emit('close'))
</script>

<template>
  <ClientOnly><Teleport to="#teleports">
    <Transition name="fade">
      <div v-if="open" class="scope-light fixed inset-0 z-[80] bg-navy-900/60" @click="emit('close')" />
    </Transition>
    <Transition name="pop">
      <div v-if="open" class="pointer-events-none fixed inset-0 z-[81] flex items-end justify-center sm:items-center sm:p-6">
        <div
          ref="panel" :role="role" aria-modal="true" :aria-labelledby="id" tabindex="-1"
          class="pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-4xl bg-white shadow-lift outline-none sm:rounded-4xl"
          :class="wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'" @keydown="onKey"
        >
          <header class="flex items-center justify-between gap-4 border-b border-navy-900/[.07] py-3 pl-6 pr-3">
            <h2 :id="id" class="text-xl">{{ title }}</h2>
            <button type="button" class="icon-btn" aria-label="Close" @click="emit('close')"><UiIcon name="X" /></button>
          </header>
          <div class="overflow-y-auto overscroll-contain p-5 sm:p-6"><slot /></div>
          <footer v-if="$slots.footer" class="grid auto-cols-fr grid-flow-col gap-3 border-t border-navy-900/[.07] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:flex sm:justify-end sm:px-6"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport></ClientOnly>
</template>
