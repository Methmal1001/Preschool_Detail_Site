<script setup>
const { settings } = useSite()
const tel = number => `tel:${number.replace(/[^\d+]/g, '')}`
</script>

<template>
  <dl class="grid gap-6 sm:grid-cols-2">
    <div class="flex gap-4"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-200 text-navy-900"><UiIcon name="MapPin" /></span><div><dt class="font-display text-lg font-bold text-navy-900">Visit</dt><dd>{{ settings.address }}</dd></div></div>
    <div class="flex gap-4"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blush-200 text-navy-900"><UiIcon name="Phone" /></span><div><dt class="font-display text-lg font-bold text-navy-900">Call</dt><dd v-for="number in [settings.phone, settings.phoneAlt].filter(Boolean)" :key="number"><a :href="tel(number)" class="inline-block py-0.5 hover:underline">{{ number }}</a></dd></div></div>
    <div class="flex gap-4"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lav-200 text-navy-900"><UiIcon name="Mail" /></span><div class="min-w-0"><dt class="font-display text-lg font-bold text-navy-900">Email</dt><dd><a :href="`mailto:${settings.email}`" class="break-words hover:underline">{{ settings.email }}</a></dd></div></div>
    <div class="flex gap-4"><span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sun-200 text-navy-900"><UiIcon name="Clock" /></span><div><dt class="font-display text-lg font-bold text-navy-900">Opening hours</dt><dd>{{ settings.hoursWeekday }}</dd><dd>{{ settings.hoursWeekend }}</dd></div></div>
  </dl>
</template>
