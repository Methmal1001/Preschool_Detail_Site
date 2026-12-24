<script setup>
import { NuxtLink } from '#components'
/** `locked` turns the link into a button, so the page can invite visitors to join. */
const props = defineProps({ item: { type: Object, required: true }, locked: Boolean })
const picture = computed(() => ({ Tracing: props.item.items?.[0], Counting: props.item.items?.slice(0, 3).join(''), Story: toWords(props.item.items)[0]?.picture })[props.item.type])
const photo = computed(() => ['Colouring', 'Video'].includes(props.item.type) && props.item.image)
</script>

<template>
  <component :is="locked ? 'button' : NuxtLink" v-bind="locked ? { type: 'button' } : { to: `/workbench/play/${item.id}` }" class="tile group flex h-full w-full flex-col bg-white text-left shadow-soft">
    <span class="grid h-32 w-full place-items-center overflow-hidden text-navy-900 sm:h-40" :class="themeOf(item.color).strong">
      <img v-if="photo && item.type === 'Colouring'" :src="photo" alt="" class="wiggle h-[85%] rounded-2xl bg-white object-contain p-1.5">
      <AppImage v-else-if="photo" :src="photo" alt="" class="h-full w-full transition duration-500 group-hover:scale-110" />
      <span v-else-if="picture" class="wiggle font-display font-extrabold leading-none" :class="item.type === 'Counting' ? 'text-4xl sm:text-5xl' : 'text-7xl sm:text-8xl'">{{ picture }}</span>
      <UiIcon v-else :name="PLAY_ICONS[item.type]" :size="68" class="wiggle" />
    </span>
    <span class="block p-4 sm:p-5"><span class="flex items-center gap-1.5 text-sm font-semibold" :class="themeOf(item.color).text"><UiIcon :name="PLAY_ICONS[item.type]" :size="16" />{{ item.type }}</span><span class="mt-1 block font-display text-xl font-bold leading-tight text-navy-900">{{ item.title }}</span><span lang="si" class="mt-1 block">{{ item.titleSi }}</span></span>
  </component>
</template>
