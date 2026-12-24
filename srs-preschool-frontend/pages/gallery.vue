<script setup>
import { publicApi } from '~/services/public.js'
const { data } = await usePublicData('gallery', () => publicApi.gallery())
useSeo({ title: 'Photo and video gallery', description: 'Classroom, outdoor, sports day, concert and celebration moments from SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="Moments worth keeping" text="We only publish photos and videos when a parent has given consent." image="/images/watercolour" alt="Watercolour paints and brushes on a white table" tone="lav" sample />
    <section class="section !pt-10"><div class="wrap"><GalleryBrowser v-bind="data" /></div></section>
  </div>
</template>
