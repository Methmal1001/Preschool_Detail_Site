<script setup>
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { data } = await useAsyncData('portal-gallery', () => publicApi.gallery())
</script>

<template><div><DashTitle title="Gallery" text="Published photos and videos, shared with parental consent." /><GalleryBrowser v-bind="data" /></div></template>
