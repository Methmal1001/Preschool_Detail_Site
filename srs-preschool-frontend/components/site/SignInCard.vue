<script setup>
/** Shown to visitors in place of a form that needs a login. */
defineProps({ title: { type: String, required: true }, text: { type: String, default: 'The teacher gives every parent a login. Ask at the preschool if you do not have one.' } })
const route = useRoute()
const { settings } = useSite()
</script>

<template><div class="rounded-4xl bg-sun-100 p-6 sm:p-9" data-test="sign-in-card"><h3 class="text-2xl">{{ title }}</h3><p class="mt-2 text-lg">{{ text }}</p><div class="mt-6 flex flex-wrap gap-3"><UiButton :to="{ path: '/login', query: { next: route.path } }" size="lg" variant="sun" icon="User">Sign in</UiButton><UiButton :href="`tel:${settings.phone.replace(/[^\d+]/g, '')}`" size="lg" variant="white" icon="Phone">Call us</UiButton></div></div></template>
