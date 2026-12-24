<script setup>
defineProps({ person: { type: Object, required: true } })
</script>

<template>
  <article class="group">
    <div class="arch overflow-hidden"><UiAvatar :name="person.name" :look="person.avatar" :photo="person.photo" class="block aspect-square w-full transition duration-500 group-hover:scale-[1.04]" /></div>
    <h3 class="mt-4 text-xl">{{ person.name }}</h3>
    <p class="font-semibold text-sky-700">{{ person.designation }}</p>
    <slot><p class="mt-1">{{ person.bio }}</p></slot>
  </article>
</template>
