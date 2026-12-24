<script setup>
const { content, settings } = useSite()
const { session } = useAuth()
</script>

<template>
  <section class="relative isolate overflow-hidden bg-sky-300">
    <AppImage src="/images/playground" alt="" sizes="100vw" eager class="absolute inset-0 -z-20 h-full w-full object-[70%_100%] dark:brightness-[.35]" />
    <NightStars class="-z-10" />
    <div class="absolute inset-0 -z-10 hero-wash" />
    <svg class="drift absolute left-[46%] top-10 -z-10 hidden w-44 overflow-visible dark:opacity-10 lg:block" viewBox="0 0 180 70" aria-hidden="true"><path d="M30 60a22 22 0 0 1 2-44 34 34 0 0 1 62-4 26 26 0 0 1 42 12 19 19 0 0 1 12 36z" fill="#fff" /></svg>
    <div class="wrap grid items-center gap-10 pb-28 pt-12 sm:pb-36 sm:pt-16 lg:min-h-[43rem] lg:grid-cols-[1.12fr_1fr] lg:gap-6 lg:pb-40 lg:pt-12">
      <div class="rise">
        <h1 class="max-w-2xl text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">{{ content.heroTitle }}</h1>
        <p class="mt-6 max-w-lg text-lg text-navy-800 sm:text-xl">{{ content.heroText }}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <UiButton v-if="session" :to="homeFor(session.role)" size="lg" variant="sun" icon="House">Go to my home</UiButton>
          <UiButton v-else-if="settings.admissionsOpen" to="/admissions/apply" size="lg" variant="sun" icon="PenLine">Apply now</UiButton>
          <WorkbenchButton variant="blush" />
          <UiButton to="/programs" size="lg" variant="white" icon-end="ArrowRight">See our classes</UiButton>
        </div>
        <p class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 font-semibold text-navy-900">
          <span class="flex items-center gap-2"><UiIcon name="Languages" />{{ settings.medium }}</span>
          <span class="flex items-center gap-2"><UiIcon name="Users" />Baby Class and Upper Class</span>
          <span class="flex items-center gap-2"><UiIcon name="Clock" />{{ formatTime(settings.schoolStart) }} – {{ formatTime(settings.schoolEnd) }}</span>
        </p>
      </div>
      <div class="rise relative mx-auto w-[82%] max-w-sm [animation-delay:.15s] lg:mr-6 lg:w-full lg:max-w-[25rem]">
        <div class="absolute -inset-x-5 -bottom-24 -top-5 rounded-t-full bg-sun-300" />
        <div class="absolute -inset-x-2 -bottom-24 -top-2 rounded-t-full bg-white" />
        <AppImage src="/images/paint-girl" alt="A smiling young girl with a yellow bow, covered in bright paint" sizes="(min-width: 1024px) 25rem, 80vw" eager class="relative -mb-24 aspect-[2/3] w-full rounded-t-full object-[40%_30%]" />
        <div class="bob absolute -left-7 bottom-10 grid h-16 w-16 place-items-center scope-light rounded-2xl bg-blush-300 font-display text-4xl font-extrabold text-navy-900 shadow-soft [--tilt:-9deg] sm:-left-12 sm:h-20 sm:w-20 sm:text-5xl" aria-hidden="true">S</div>
        <div class="bob absolute -right-4 bottom-28 grid h-14 w-14 place-items-center scope-light rounded-2xl bg-mint-300 font-display text-3xl font-extrabold text-navy-900 shadow-soft [--tilt:8deg] [animation-delay:-2s] sm:-right-10 sm:h-20 sm:w-20 sm:text-5xl" aria-hidden="true">R</div>
        <div class="bob absolute -left-3 top-24 grid h-14 w-14 place-items-center scope-light rounded-2xl bg-lav-300 font-display text-3xl font-extrabold text-navy-900 shadow-soft [--tilt:6deg] [animation-delay:-4s] sm:-left-9 sm:h-16 sm:w-16 sm:text-4xl" aria-hidden="true">S</div>
      </div>
    </div>
    <PaperHills class="absolute inset-x-0 -bottom-px h-20 w-full sm:h-32" />
  </section>
</template>
