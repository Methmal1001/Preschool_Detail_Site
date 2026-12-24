<template>
  <div class="overflow-x-clip">
    <a href="#main" class="sr-only z-[90] rounded-full bg-navy-900 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <SiteHeader />
    <main id="main" tabindex="-1" class="outline-none"><slot /></main>
    <SiteFooter />
  </div>
</template>
