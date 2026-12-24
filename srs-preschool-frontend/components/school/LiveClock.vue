<script setup>
/** The current time and date in Sri Lanka, always up to date. */
const read = () => { const now = minutesNow(); return { time: formatTime(`${Math.floor(now / 60)}:${now % 60}`), date: formatLongDate(schoolToday()) } }
const now = ref(read())
let timer
onMounted(() => { timer = setInterval(() => { now.value = read() }, 1000) })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="flex items-center gap-3 rounded-full bg-white py-1.5 pl-2 pr-6 shadow-soft" data-test="clock">
    <span class="scope-light grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-200 text-navy-900"><UiIcon name="Clock" :size="22" /></span>
    <p class="leading-tight"><time class="block font-display text-2xl font-extrabold tabular-nums text-navy-900">{{ now.time }}</time><span class="text-sm">{{ now.date }}</span></p>
  </div>
</template>
