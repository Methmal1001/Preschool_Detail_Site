<script setup>
defineProps({ title: { type: String, default: 'Come and see a morning at SRS' }, text: { type: String, default: '' } })
const { settings } = useSite()
</script>

<template>
  <section class="wrap pb-20 lg:pb-28">
    <div class="scope-light relative grid overflow-hidden rounded-5xl bg-sun-300 lg:grid-cols-[1.2fr_1fr]">
      <div class="relative p-8 sm:p-12 lg:p-16">
        <h2 class="h-section">{{ title }}</h2>
        <p class="mt-4 max-w-lg text-lg text-navy-900">{{ text || (settings.admissionsOpen ? `We are welcoming applications for ${settings.intake}. Apply online in about ten minutes, or visit first and ask us anything.` : 'Applications are closed right now. You are welcome to visit and ask about the next intake.') }}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <UiButton v-if="settings.admissionsOpen" to="/admissions/apply" size="lg" icon-end="ArrowRight">Apply Now</UiButton>
          <UiButton to="/contact" size="lg" variant="white">Book a visit</UiButton>
        </div>
      </div>
      <AppImage src="/images/backpacks" alt="Four small children with bright backpacks walking together, seen from behind" sizes="(min-width: 1024px) 40vw, 100vw" class="h-64 w-full lg:h-full lg:[clip-path:ellipse(100%_120%_at_100%_50%)]" />
    </div>
  </section>
</template>
