<script setup>
const props = defineProps({ items: { type: Array, required: true } })
const index = ref(0)
const current = computed(() => props.items[index.value % props.items.length])
const move = (step) => { index.value = (index.value + step + props.items.length) % props.items.length }
</script>

<template>
  <section v-if="items.length" class="section bg-lav-100" aria-labelledby="stories">
    <div class="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
      <div v-reveal>
        <h2 id="stories" class="h-section">What families tell us</h2>
        <p class="lead mt-4">Every review is checked with the family before we publish it.</p>
        <SampleTag class="mt-4" />
        <div class="mt-7"><UiButton to="/testimonials" variant="white" icon-end="ArrowRight">Read all reviews</UiButton></div>
      </div>
      <div v-reveal="120" class="rounded-5xl bg-white p-7 shadow-soft sm:p-12">
        <div class="grid min-h-60 content-center" aria-live="polite">
          <StarRating :value="current.rating" />
          <blockquote class="mt-5 font-display text-2xl font-semibold leading-snug text-navy-900 sm:text-3xl">“{{ current.review }}”</blockquote>
        </div>
        <div class="mt-6 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <UiAvatar :name="current.parentName" :photo="current.photo" class="h-14 w-14 rounded-full" />
            <p><span class="block font-display text-lg font-bold text-navy-900">{{ current.parentName }}</span><span class="text-navy-500">{{ current.childClass ? `Parent, ${current.childClass}` : 'Parent' }}</span></p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="icon-btn bg-lav-100 hover:bg-lav-200" aria-label="Previous review" @click="move(-1)"><UiIcon name="ArrowLeft" /></button>
            <button type="button" class="icon-btn bg-lav-100 hover:bg-lav-200" aria-label="Next review" @click="move(1)"><UiIcon name="ArrowRight" /></button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
