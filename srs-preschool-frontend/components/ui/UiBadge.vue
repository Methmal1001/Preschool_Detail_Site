<script setup>
const props = defineProps({ value: { type: String, required: true } })
const styles = {
  Pending: ['bg-sun-100 text-sun-600', 'Hourglass'], 'Under Review': ['bg-sky-100 text-sky-700', 'Eye'], Approved: ['bg-mint-100 text-mint-600', 'Check'],
  Rejected: ['bg-blush-100 text-blush-600', 'X'], Waitlisted: ['bg-lav-100 text-lav-600', 'Clock'], Published: ['bg-mint-100 text-mint-600', 'Eye'], Draft: ['bg-navy-900/[.06] text-navy-700', 'EyeOff'],
  Active: ['bg-mint-100 text-mint-600', 'Check'], Inactive: ['bg-navy-900/[.06] text-navy-700', 'X'], Withdrawn: ['bg-navy-900/[.06] text-navy-700', 'X'],
  New: ['bg-sun-100 text-sun-600', 'Mail'], Read: ['bg-navy-900/[.06] text-navy-700', 'Check'], Replied: ['bg-mint-100 text-mint-600', 'Send'],
  Present: ['bg-mint-100 text-mint-600', 'Check'], Late: ['bg-sun-100 text-sun-600', 'Clock'], Absent: ['bg-blush-100 text-blush-600', 'X'],
  Open: ['bg-mint-100 text-mint-600', 'Check'], Limited: ['bg-sun-100 text-sun-600', 'Hourglass'], Waitlist: ['bg-lav-100 text-lav-600', 'Clock']
}
const style = computed(() => styles[props.value] || ['bg-navy-900/[.06] text-navy-700', ''])
</script>

<template>
  <span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold" :class="style[0]"><UiIcon v-if="style[1]" :name="style[1]" :size="14" /><slot>{{ value }}</slot></span>
</template>
