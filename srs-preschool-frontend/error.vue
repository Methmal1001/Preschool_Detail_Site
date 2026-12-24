<script setup>
const props = defineProps({ error: { type: Object, required: true } })
const missing = computed(() => props.error.statusCode === 404)
useHead({ title: () => missing.value ? 'Page not found | SRS Preschool' : 'Something went wrong | SRS Preschool' })
</script>

<template>
  <main class="grid min-h-dvh place-items-center bg-sky-100 px-6 text-center">
    <div class="max-w-lg">
      <BrandMark class="mx-auto h-24 w-24" />
      <h1 class="mt-8 text-4xl sm:text-5xl">{{ missing ? 'This page wandered off' : 'Something went wrong' }}</h1>
      <p class="lead mt-4">{{ missing ? 'The link may be old, or the page may have moved.' : 'Please try again in a moment. If it keeps happening, contact the school office.' }}</p>
      <UiButton class="mt-8" size="lg" @click="clearError({ redirect: '/' })">Back to the home page</UiButton>
    </div>
  </main>
</template>
