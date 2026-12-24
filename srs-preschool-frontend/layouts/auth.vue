<template>
  <main class="grid min-h-dvh lg:grid-cols-2">
    <div class="relative hidden overflow-hidden lg:block">
      <AppImage src="/images/friends" alt="Three young children laughing together on a step" sizes="50vw" eager class="absolute inset-0 h-full w-full" />
      <PaperHills class="absolute inset-x-0 bottom-0 h-40 w-full" />
    </div>
    <div class="flex flex-col px-5 py-6 sm:px-12">
      <div class="flex items-center justify-between gap-4">
        <BrandLogo />
        <div class="flex items-center gap-2"><NuxtLink to="/" class="link">Back to website</NuxtLink><ThemeSwitch /></div>
      </div>
      <div class="mx-auto my-auto w-full max-w-md py-10"><slot /></div>
    </div>
  </main>
</template>
