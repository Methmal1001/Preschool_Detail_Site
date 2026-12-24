<script setup>
const props = defineProps({ program: { type: Object, required: true } })
const theme = computed(() => themeOf(props.program.color))
</script>

<template>
  <article class="group relative flex h-full flex-col rounded-5xl p-3 transition duration-300 hover:-translate-y-1.5" :class="theme.soft">
    <div class="arch overflow-hidden"><AppImage :src="program.image" :alt="`Sample photo for the ${program.title} program`" class="aspect-[5/4] w-full transition duration-700 group-hover:scale-105" /></div>
    <div class="flex flex-1 flex-col px-4 pb-4 pt-5">
      <p class="font-semibold" :class="theme.text">{{ program.ageGroup }}</p>
      <h3 class="mt-1 text-2xl"><NuxtLink :to="`/programs/${program.slug}`" class="after:absolute after:inset-0 after:rounded-5xl">{{ program.title }}</NuxtLink></h3>
      <p class="mt-2 flex-1">{{ program.description }}</p>
      <div class="mt-5 flex items-center justify-between gap-3">
        <UiBadge :value="program.admission" class="!bg-white">{{ { Open: 'Places open', Limited: 'Few places left', Waitlist: 'Waitlist only', Closed: 'Closed' }[program.admission] }}</UiBadge>
        <span class="grid h-11 w-11 place-items-center rounded-full bg-white text-navy-900 transition group-hover:bg-navy-900 group-hover:text-white"><UiIcon name="ArrowRight" /></span>
      </div>
    </div>
  </article>
</template>
