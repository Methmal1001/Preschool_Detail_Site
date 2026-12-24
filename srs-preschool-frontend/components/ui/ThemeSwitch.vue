<script setup>
const { mode, dark, setMode } = useTheme()
const open = ref(false)
const root = ref(null)
const choices = [{ value: 'auto', label: 'Automatic', hint: 'Light 6.30 am – 5.00 pm', icon: 'Clock' }, { value: 'light', label: 'Light', icon: 'Sun' }, { value: 'dark', label: 'Dark', icon: 'Moon' }]
const pick = (value) => { setMode(value); open.value = false }
const outside = (event) => { if (!root.value?.contains(event.target)) open.value = false }
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <div ref="root" class="relative" @keydown.esc="open = false">
    <button type="button" class="icon-btn" aria-haspopup="true" :aria-expanded="open" aria-label="Choose light or dark theme" data-test="theme" @click="open = !open"><Transition name="pop" mode="out-in"><UiIcon :key="dark" :name="dark ? 'Moon' : 'Sun'" :size="22" /></Transition></button>
    <Transition name="pop">
      <div v-if="open" class="absolute right-0 top-12 z-50 w-60 rounded-3xl border border-navy-900/10 bg-white p-2 shadow-lift">
        <button v-for="item in choices" :key="item.value" type="button" :aria-pressed="mode === item.value" :data-test="`theme-${item.value}`" class="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-navy-900 hover:bg-sky-100" :class="{ 'bg-sky-100': mode === item.value }" @click="pick(item.value)">
          <UiIcon :name="item.icon" /><span class="flex-1"><span class="block font-semibold">{{ item.label }}</span><span v-if="item.hint" class="block text-sm text-navy-500">{{ item.hint }}</span></span><UiIcon v-if="mode === item.value" name="Check" :size="18" />
        </button>
      </div>
    </Transition>
  </div>
</template>
