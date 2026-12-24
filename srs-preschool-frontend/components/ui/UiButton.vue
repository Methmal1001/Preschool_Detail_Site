<script setup>
import { NuxtLink } from '#components'

const props = defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: '' },
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  icon: { type: String, default: '' },
  iconEnd: { type: String, default: '' },
  busy: Boolean,
  disabled: Boolean,
  type: { type: String, default: 'button' }
})
const tag = computed(() => props.to ? NuxtLink : props.href ? 'a' : 'button')
const attributes = computed(() => props.to ? { to: props.to } : props.href ? { href: props.href } : { type: props.type, disabled: props.disabled || props.busy, 'aria-busy': props.busy || undefined })
const variants = {
  primary: 'bg-navy-900 text-white hover:bg-navy-700',
  sun: 'scope-light bg-sun-400 text-navy-900 hover:bg-sun-300',
  blush: 'scope-light bg-blush-300 text-navy-900 shadow-[0_0_0_6px_rgb(255_173_194/.28)] hover:bg-blush-200',
  white: 'bg-white text-navy-900 hover:bg-sky-50',
  outline: 'border-2 border-navy-900/15 bg-white text-navy-900 hover:border-navy-900/40',
  ghost: 'text-navy-900 hover:bg-navy-900/[.06]',
  danger: 'bg-blush-600 text-white hover:opacity-85'
}
const sizes = { sm: 'min-h-10 px-4 text-sm', md: 'min-h-11 px-5 text-base', lg: 'min-h-14 px-7 text-lg' }
</script>

<template>
  <component
    :is="tag" v-bind="attributes"
    class="inline-flex shrink-0 items-center justify-center gap-2 rounded-full py-2 text-center font-display font-semibold transition duration-200 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-55"
    :class="[variants[variant], sizes[size]]"
  >
    <span v-if="busy" class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
    <UiIcon v-else-if="icon" :name="icon" :size="size === 'sm' ? 16 : 19" />
    <slot />
    <UiIcon v-if="iconEnd" :name="iconEnd" :size="size === 'sm' ? 16 : 19" />
  </component>
</template>
