<script setup>
definePageMeta({ layout: 'bench' })
import { WordCards, WordQuiz, WordMatch, WordSpell } from '#components'
import { workbenchApi } from '~/services/workbench.js'
const route = useRoute()
const { addStars, start } = useWorkbench()
const { data: set } = await useAsyncData(`words-${route.params.id}`, () => workbenchApi.wordSet(route.params.id))
onMounted(() => onNuxtReady(start))
const words = computed(() => toWords(set.value?.words))
const modes = [['cards', 'Cards', 'LayoutGrid'], ['listen', 'Find it', 'Volume2'], ['match', 'Match', 'Puzzle'], ['spell', 'Spell', 'SpellCheck']]
const games = { cards: WordCards, listen: WordQuiz, match: WordMatch, spell: WordSpell }
const mode = ref('cards')
const round = ref(0)
const result = ref(0)
const choose = (next) => { mode.value = next; result.value = 0; round.value++ }
const finish = (count) => { result.value = count; addStars(count) }
useSeo({ title: () => `${set.value?.title || 'Words'}: English practice`, description: 'Learn English words with cards and games.' })
</script>

<template>
  <div class="min-h-[80vh] bg-sky-100 pb-20 pt-8 sm:pt-12">
    <div v-if="set" class="wrap max-w-5xl">
      <BenchHeader :title="set.title" :si="set.titleSi" />
      <div class="mb-9 grid grid-cols-4 gap-2 rounded-4xl bg-white p-2 shadow-soft" role="group" aria-label="Choose a game"><button v-for="[key, label, icon] in modes" :key="key" type="button" :aria-pressed="mode === key" :data-mode="key" class="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-3xl font-display font-bold text-navy-900 transition sm:flex-row sm:gap-2 sm:text-lg" :class="mode === key ? 'bg-sun-200' : 'hover:bg-sky-50'" @click="choose(key)"><UiIcon :name="icon" />{{ label }}</button></div>
      <FinishCard v-if="result" :stars="result" :text="`You earned ${result} ${result === 1 ? 'star' : 'stars'}.`" @again="choose(mode)" />
      <ClientOnly v-else><component :is="games[mode]" :key="round" :words="words" @finish="finish" /></ClientOnly>
    </div>
    <div v-else class="wrap"><UiEmpty icon="Languages" title="These words are not available"><UiButton to="/workbench">Back to the workbench</UiButton></UiEmpty></div>
  </div>
</template>
