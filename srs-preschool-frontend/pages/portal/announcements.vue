<script setup>
import { publicApi } from '~/services/public.js'
definePageMeta({ layout: 'portal' })
const { data } = await useAsyncData('portal-announcements', () => publicApi.announcements(50))
</script>

<template><div><DashTitle title="Announcements" text="Notices and holidays from the school office." /><div class="panel p-6 sm:p-8"><AnnouncementList v-if="data.length" :items="data" /><p v-else>No announcements right now.</p></div></div></template>
