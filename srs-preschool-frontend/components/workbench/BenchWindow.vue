<!-- The window above the bench: sun and clouds by day, moon and stars by night. -->
<template>
  <div class="absolute inset-0 -z-10 overflow-hidden bg-gradient-to-b from-sky-200 to-sky-100 dark:from-[#0B1230] dark:to-[#24306B]" aria-hidden="true">
    <span class="bob absolute right-[8%] top-8 h-24 w-24 rounded-full bg-sun-400 shadow-[0_0_0_16px_rgb(251_201_61/.25)] dark:hidden sm:h-32 sm:w-32" />
    <svg class="bob absolute right-[8%] top-8 hidden h-24 w-24 dark:block sm:h-32 sm:w-32" viewBox="0 0 100 100"><path d="M68 8a44 44 0 1 0 24 62A38 38 0 0 1 68 8z" fill="#FFEAA3" /></svg>
    <NightStars />
    <svg v-for="(place, i) in ['left-[48%] top-9 w-36', 'left-[68%] top-32 w-24']" :key="place" class="drift absolute overflow-visible dark:opacity-15" :class="place" :style="{ animationDelay: `${-i * 6}s` }" viewBox="0 0 180 70"><path d="M30 60a22 22 0 0 1 2-44 34 34 0 0 1 62-4 26 26 0 0 1 42 12 19 19 0 0 1 12 36z" fill="#fff" /></svg>
    <PaperHills class="absolute inset-x-0 -bottom-px h-20 w-full sm:h-28" base="rgb(var(--sky-50))" />
  </div>
</template>
