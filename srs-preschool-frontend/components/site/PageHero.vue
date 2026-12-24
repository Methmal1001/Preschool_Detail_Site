<script setup>
defineProps({
  title: { type: String, required: true }, text: { type: String, default: '' }, image: { type: String, default: '' }, alt: { type: String, default: '' },
  tone: { type: String, default: 'sky' }, crumbs: { type: Array, default: () => [] }, sample: Boolean
})
</script>

<template>
  <section class="relative overflow-hidden" :class="themeOf(tone).soft">
    <div class="wrap grid items-center gap-10 pb-28 pt-10 sm:pb-36 lg:grid-cols-[1.25fr_1fr] lg:pb-40 lg:pt-16">
      <div class="rise">
        <nav aria-label="Breadcrumb" class="mb-5 text-sm">
          <ol class="flex flex-wrap items-center gap-1.5">
            <li><NuxtLink to="/" class="inline-block py-1 font-semibold hover:underline">Home</NuxtLink></li>
            <li v-for="crumb in crumbs" :key="crumb.to" class="flex items-center gap-1.5"><UiIcon name="ChevronRight" :size="14" /><NuxtLink :to="crumb.to" class="py-1 font-semibold hover:underline">{{ crumb.label }}</NuxtLink></li>
          </ol>
        </nav>
        <h1 class="text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{{ title }}</h1>
        <p v-if="text" class="lead mt-5 max-w-xl">{{ text }}</p>
        <div v-if="$slots.default" class="mt-7 flex flex-wrap items-center gap-3"><slot /></div>
        <SampleTag v-if="sample" class="mt-6" />
      </div>
      <div v-if="image" class="relative mx-auto w-full max-w-md lg:mr-0">
        <span class="absolute -right-3 -top-4 h-24 w-24 rounded-full sm:h-32 sm:w-32" :class="themeOf(tone === 'sun' ? 'blush' : 'sun').strong" />
        <AppImage :src="image" :alt="alt" eager sizes="(min-width: 1024px) 28rem, 90vw" class="arch relative aspect-[5/4] w-full shadow-lift lg:aspect-square" />
      </div>
    </div>
    <PaperHills class="absolute inset-x-0 -bottom-px h-16 w-full sm:h-24" />
  </section>
</template>
