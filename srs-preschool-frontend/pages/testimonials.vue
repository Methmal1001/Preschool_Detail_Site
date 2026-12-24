<script setup>
import { publicApi } from '~/services/public.js'
import { siteApi } from '~/services/site.js'
const { data } = await usePublicData('testimonials', async () => {
  const [items, classes] = await Promise.all([publicApi.testimonials(), publicApi.classes()])
  return { items, classes: classes.map(c => c.name) }
})
const { session } = useAuth()
const sent = ref(false)
const { values, errors, busy, validate, reset, submit } = useForm({ parentName: '', childClass: '', classConsent: false, rating: 0, review: '', consent: false }, {
  parentName: required('Tell us how to show your name.'), rating: required('Choose a rating.'), review: [required('Write a few words.'), minLength(20)], consent: required('We need your permission to publish.')
})
const send = () => validate() && submit(async () => { await siteApi.submitTestimonial(values); sent.value = true; reset() })
useSeo({ title: 'Parent testimonials', description: 'Read what families say about SRS Preschool, or share your own experience.' })
</script>

<template>
  <div>
    <PageHero title="In parents’ words" text="Reviews from families, published with their permission." image="/images/hide-seek" alt="A child peeking out from behind pastel balloons" tone="lav" sample />
    <section class="section !pt-10"><div class="wrap">
      <ul class="gap-6 space-y-6 md:columns-2 lg:columns-3" data-test="testimonials"><li v-for="(item, i) in data.items" :key="item.id" class="break-inside-avoid rounded-4xl p-7" :class="themeAt(i).soft"><StarRating :value="item.rating" /><blockquote class="mt-4 font-display text-xl font-semibold leading-snug text-navy-900">“{{ item.review }}”</blockquote><div class="mt-6 flex items-center gap-3"><UiAvatar :name="item.parentName" :photo="item.photo" class="h-12 w-12 rounded-full" /><p><span class="block font-bold text-navy-900">{{ item.parentName }}</span>{{ item.childClass || 'Parent' }}</p></div></li></ul>
    </div></section>
    <section class="section bg-sky-50"><div class="wrap max-w-3xl">
      <h2 class="h-section">Share your experience</h2><p class="lead mb-8 mt-4">We read every review before it goes on the website.</p>
      <SignInCard v-if="!session" title="Sign in to write a review" />
      <div v-else-if="sent" role="status" class="rounded-4xl bg-mint-100 p-8"><h3 class="text-2xl">Thank you for your review</h3><p class="mt-2 text-lg">It will appear here once the office has approved it.</p></div>
      <form v-else novalidate class="grid gap-5 sm:grid-cols-2" data-test="review-form" @submit.prevent="send">
        <UiField v-model="values.parentName" label="Your name, as it should appear" name="parentName" required :error="errors.parentName" />
        <UiField v-model="values.childClass" label="Child’s class" type="select" :options="data.classes" placeholder="Prefer not to say" />
        <fieldset class="sm:col-span-2"><legend class="mb-1 font-semibold text-navy-900">Rating <span class="text-blush-600" aria-hidden="true">*</span></legend>
          <div class="flex"><label v-for="n in 5" :key="n" class="cursor-pointer rounded-full p-1.5 focus-within:ring-4 focus-within:ring-sky-300"><input v-model="values.rating" type="radio" name="rating" :value="n" class="sr-only" :aria-invalid="errors.rating ? 'true' : undefined"><span class="sr-only">{{ n }} stars</span><UiIcon name="Star" :size="32" :class="n <= values.rating ? 'fill-sun-400 text-sun-400' : 'text-navy-400'" /></label></div>
          <p v-if="errors.rating" class="mt-1 text-sm font-semibold text-blush-600">{{ errors.rating }}</p></fieldset>
        <UiField v-model="values.review" label="Your review" type="textarea" name="review" required :error="errors.review" class="sm:col-span-2" />
        <div class="space-y-2 sm:col-span-2"><UiField v-model="values.classConsent" type="checkbox" label="You may show my child’s class next to the review." /><UiField v-model="values.consent" type="checkbox" name="consent" required label="You may publish my name and review on this website." :error="errors.consent" /></div>
        <div class="sm:col-span-2"><UiButton type="submit" size="lg" :busy="busy">Send my review</UiButton></div>
      </form>
    </div></section>
  </div>
</template>
