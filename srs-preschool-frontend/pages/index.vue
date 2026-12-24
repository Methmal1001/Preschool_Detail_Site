<script setup>
import { publicApi } from '~/services/public.js'

const { data } = await usePublicData('home', async () => {
  const [sections, programs, gallery, staff, bench] = await Promise.all([publicApi.sections(), publicApi.programs(), publicApi.gallery(), publicApi.staff(), publicApi.workbench()])
  return { sections, programs, photos: gallery.items.filter(i => i.type === 'image').slice(0, 7), staff: staff.slice(0, 4), bench: { words: bench.words, play: bench.play } }
})
const photo = ref(-1)
useSeo({ title: 'Sinhala medium preschool', description: 'A Sinhala medium preschool with two classes, four teachers and a daily workbench where children learn, practise English and play.' })
</script>

<template>
  <div>
    <HomeHero />
    <template v-for="section in data.sections" :key="section.id">
      <CustomSection v-if="!section.builtin" :section="section" />

      <section v-else-if="section.builtin === 'classes'" class="section">
        <div class="wrap">
          <SectionHeading :title="section.title" :text="section.text" to="/programs" link-label="Both classes" />
          <ul class="grid gap-6 md:grid-cols-2">
            <li v-for="(program, i) in data.programs" :key="program.id" v-reveal="i * 100"><ProgramCard :program="program" /></li>
          </ul>
        </div>
      </section>

      <section v-else-if="section.builtin === 'calendar'" class="section bg-sky-50"><div class="wrap"><SectionHeading :title="section.title" :text="section.text" to="/events" link-label="All events" /><MonthCalendar :source="publicApi.siteCalendar" /></div></section>

      <WorkbenchTeaser v-else-if="section.builtin === 'workbench'" :title="section.title" :text="section.text" :words="data.bench.words" :play="data.bench.play" />

      <DayAtSchool v-else-if="section.builtin === 'day'" :title="section.title" :text="section.text" />

      <section v-else-if="section.builtin === 'gallery'" class="section">
        <div class="wrap">
          <SectionHeading :title="section.title" :text="section.text" to="/gallery" link-label="Open the gallery" />
          <ul class="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] sm:gap-4 lg:auto-rows-[14rem] lg:grid-cols-4">
            <li v-for="(item, i) in data.photos" :key="item.id" v-reveal="i * 50" :class="{ 'col-span-2 row-span-2': i === 0, 'col-span-2': i === 3 || i === 6 }">
              <button type="button" class="group block h-full w-full overflow-hidden rounded-4xl" :aria-label="`Open photo: ${item.title}`" @click="photo = i"><AppImage :src="item.image" alt="" class="h-full w-full transition duration-700 group-hover:scale-105" /></button>
            </li>
          </ul>
          <GalleryLightbox v-model="photo" :items="data.photos" />
        </div>
      </section>

      <section v-else-if="section.builtin === 'teachers'" class="section bg-sky-50">
        <div class="wrap">
          <SectionHeading :title="section.title" :text="section.text" to="/staff" link-label="Meet everyone" sample />
          <ul class="grid grid-cols-1 gap-x-6 gap-y-10 xs:grid-cols-2 lg:grid-cols-4"><li v-for="(person, i) in data.staff" :key="person.id" v-reveal="i * 90"><StaffCard :person="person" /></li></ul>
        </div>
      </section>

      <div v-else-if="section.builtin === 'apply'" class="pt-16 sm:pt-20 lg:pt-28"><ApplyBanner :title="section.title" :text="section.text" /></div>

      <section v-else-if="section.builtin === 'find'" class="pb-20 lg:pb-28">
        <div class="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div class="self-center">
            <h2 class="h-section">{{ section.title }}</h2><p v-if="section.text" class="lead mt-4">{{ section.text }}</p>
            <SampleTag class="mb-8 mt-4" />
            <ContactDetails />
            <UiButton to="/contact" class="mt-8" icon="Mail">Send us a message</UiButton>
          </div>
          <MapEmbed class="min-h-96" />
        </div>
      </section>
    </template>
  </div>
</template>
