<script setup>
/** The window above the bench: sun and clouds by day, moon and stars by night. `low` keeps the middle free for a title. */
defineProps({ low: Boolean })
</script>

<template>
  <div class="absolute inset-0 -z-10 overflow-hidden bg-gradient-to-b from-sky-200 to-sky-100 dark:from-[#0B1230] dark:to-[#24306B]" aria-hidden="true">
    <NightStars />
    <div class="bob absolute" :class="low ? 'left-[18%] top-[46%] h-16 w-16 sm:h-24 sm:w-24' : '-right-5 -top-5 h-24 w-24 sm:right-[8%] sm:top-8 sm:h-32 sm:w-32'">
      <span class="block h-full w-full rounded-full bg-sun-400 shadow-[0_0_0_12px_rgb(251_201_61/.25)] dark:hidden" />
      <svg class="hidden h-full w-full dark:block" viewBox="0 0 100 100"><path d="M68 8a44 44 0 1 0 24 62A38 38 0 0 1 68 8z" fill="#FFEAA3" /></svg>
    </div>
    <template v-if="!low"><svg v-for="(place, i) in ['left-[48%] top-9 w-36', 'left-[68%] top-32 w-24']" :key="place" class="drift absolute hidden overflow-visible dark:opacity-15 md:block" :class="place" :style="{ animationDelay: `${-i * 6}s` }" viewBox="0 0 180 70"><path d="M30 60a22 22 0 0 1 2-44 34 34 0 0 1 62-4 26 26 0 0 1 42 12 19 19 0 0 1 12 36z" fill="#fff" /></svg></template>
    <PaperHills class="absolute inset-x-0 -bottom-px w-full" :class="low ? 'h-12 sm:h-16' : 'h-20 sm:h-28'" :base="low ? 'rgb(var(--white))' : 'rgb(var(--sky-50))'" />
  </div>
</template>
