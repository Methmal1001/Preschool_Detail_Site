<script setup>
definePageMeta({ layout: 'bench' })
import { workbenchApi } from '~/services/workbench.js'
const route = useRoute()
const { addStars, start } = useWorkbench()
const { data: activity } = await useAsyncData(`play-${route.params.id}`, () => workbenchApi.playActivity(route.params.id))
onMounted(() => onNuxtReady(start))
const round = ref(0)
const result = ref(0)
const finish = (count) => { result.value = count; addStars(count) }
const again = () => { result.value = 0; round.value++ }
const items = computed(() => (activity.value?.items || []).filter(Boolean))
const youtube = computed(() => activity.value?.videoUrl?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1])
useSeo({ title: () => activity.value?.title || 'Play', description: 'Play and create on the SRS Preschool workbench.' })
</script>

<template>
  <div class="min-h-[80vh] pb-20 pt-8 sm:pt-12" :class="themeOf(activity?.color).soft">
    <div v-if="activity" class="wrap max-w-5xl">
      <BenchHeader :title="activity.title" :si="activity.titleSi" />
      <FinishCard v-if="result" :stars="result" :text="`You earned ${result} stars.`" @again="again" />
      <ClientOnly v-else>
        <template v-if="['Colouring', 'Drawing'].includes(activity.type)"><DrawPad :key="round" :picture="activity.type === 'Colouring' ? activity.image : ''" :name="activity.title" /><div class="mt-6 text-center"><UiButton size="lg" variant="sun" icon="Check" data-test="finish-drawing" @click="finish(3)">I am finished</UiButton></div></template>
        <TracePad v-else-if="activity.type === 'Tracing'" :key="`trace-${round}`" :items="items" :name="activity.title" @finish="finish" />
        <CountGame v-else-if="activity.type === 'Counting'" :key="`count-${round}`" :items="items" @finish="finish" />
        <StoryReader v-else-if="activity.type === 'Story'" :key="`story-${round}`" :items="items" @finish="finish" />
        <iframe v-else-if="youtube" :src="`https://www.youtube-nocookie.com/embed/${youtube}`" :title="activity.title" allowfullscreen class="aspect-video w-full rounded-4xl" />
        <video v-else :src="activity.videoUrl" controls playsinline class="aspect-video w-full rounded-4xl bg-[#16213F]" @ended="finish(3)" />
      </ClientOnly>
    </div>
    <div v-else class="wrap"><UiEmpty icon="Puzzle" title="This activity is not available"><UiButton to="/workbench">Back to the workbench</UiButton></UiEmpty></div>
  </div>
</template>
