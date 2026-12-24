<script setup>
const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-4 bottom-24 z-[100] flex flex-col items-center gap-2 sm:left-auto sm:right-6 lg:bottom-6 sm:items-end" aria-live="polite">
    <TransitionGroup name="pop">
      <div v-for="toast in toasts" :key="toast.id" :role="toast.type === 'error' ? 'alert' : 'status'" class="scope-light pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-navy-900 py-2 pl-4 pr-2 text-white shadow-lift">
        <UiIcon :name="toast.type === 'error' ? 'CircleAlert' : 'CircleCheck'" class="mt-2.5" :class="toast.type === 'error' ? 'text-blush-300' : 'text-mint-300'" />
        <p class="flex-1 py-2 font-medium">{{ toast.message }}</p>
        <button type="button" class="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" aria-label="Dismiss message" @click="dismiss(toast.id)"><UiIcon name="X" :size="17" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>
