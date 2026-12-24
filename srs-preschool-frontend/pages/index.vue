<script setup>
import { publicApi } from '~/services/public.js'

const { content } = useSite()
const { data } = await usePublicData('home', async () => {
  const [programs, activities, events, announcements, gallery, staff, testimonials] = await Promise.all([
    publicApi.programs(), publicApi.activities(), publicApi.upcomingEvents(3), publicApi.announcements(3), publicApi.gallery(), publicApi.staff(), publicApi.testimonials()
  ])
  return { programs, activities: activities.slice(0, 5), events, announcements, photos: gallery.items.filter(i => i.type === 'image').slice(0, 7), staff: staff.slice(0, 4), testimonials }
})
const photo = ref(-1)
useSeo({ title: 'Joyful early learning for ages 2 to 6', description: 'SRS Preschool is a warm, safe place for children aged two to six to explore, create, learn and grow. See our programs and apply online.' })

const reasons = [
  { icon: 'ShieldCheck', title: 'Safe by design', text: 'Secure gates, named pick-up cards and first-aid trained staff in every session.', tone: 'sky' },
  { icon: 'Heart', title: 'Teachers who know your child', text: 'Small groups with the same faces each day, so nothing gets missed.', tone: 'blush' },
  { icon: 'Trees', title: 'Outdoors every day', text: 'A shaded playground and a kitchen garden that the children look after.', tone: 'mint' },
  { icon: 'MessageCircle', title: 'You stay in the picture', text: 'Class updates, notices and events in one private parent portal.', tone: 'lav' }
]
const facilities = [
  { icon: 'BookOpen', label: 'Reading corner' }, { icon: 'Palette', label: 'Art studio' }, { icon: 'Sprout', label: 'Kitchen garden' },
  { icon: 'Music', label: 'Music room' }, { icon: 'Moon', label: 'Rest area' }, { icon: 'Utensils', label: 'Healthy snacks' }
]
</script>

<template>
  <div>
    <HomeHero />

    <section class="section">
      <div class="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div v-reveal class="relative mx-auto grid w-full max-w-xl grid-cols-[1.25fr_1fr] items-end gap-4">
          <AppImage src="/images/camera-play" alt="A child playing with a toy camera in a bright classroom" class="arch aspect-[3/4] w-full" />
          <div class="grid gap-4">
            <span class="ml-auto h-20 w-20 rounded-full bg-sun-300 sm:h-28 sm:w-28" aria-hidden="true" />
            <AppImage src="/images/picture-blocks" alt="A stack of picture blocks" class="aspect-square w-full rounded-4xl" />
          </div>
        </div>
        <div v-reveal="100">
          <h2 class="h-section">{{ content.introTitle }}</h2>
          <p class="lead mt-5">{{ content.introText }}</p>
          <UiButton to="/about" class="mt-7" variant="outline" icon-end="ArrowRight">More about our school</UiButton>
        </div>
      </div>
    </section>

    <GrowthPath />

    <section class="section">
      <div class="wrap">
        <SectionHeading title="A program for every little stage" text="From first goodbyes to first words on paper." to="/programs" link-label="All programs" />
        <ul class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <li v-for="(program, i) in data.programs.slice(0, 3)" :key="program.id" v-reveal="i * 100"><ProgramCard :program="program" /></li>
        </ul>
        <ul class="mt-6 flex flex-wrap gap-3">
          <li v-for="program in data.programs.slice(3)" :key="program.id"><NuxtLink :to="`/programs/${program.slug}`" class="inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-display text-lg font-semibold text-navy-900 transition hover:-translate-y-0.5" :class="themeOf(program.color).mid">{{ program.title }}<UiIcon name="ArrowRight" :size="17" /></NuxtLink></li>
        </ul>
      </div>
    </section>

    <DayAtSchool />

    <section class="section">
      <div class="wrap grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <div v-reveal>
          <h2 class="h-section">Why choose SRS Preschool?</h2>
          <p class="lead mt-4">Because the small things are the big things when you are three.</p>
          <h3 class="mt-10 text-xl">On site for the children</h3>
          <ul class="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 xs:grid-cols-2">
            <li v-for="item in facilities" :key="item.label" class="flex items-center gap-3 font-semibold text-navy-900"><UiIcon :name="item.icon" class="text-mint-600" />{{ item.label }}</li>
          </ul>
        </div>
        <ul class="grid gap-5 sm:grid-cols-2">
          <li v-for="(reason, i) in reasons" :key="reason.title" v-reveal="i * 80" class="rounded-4xl p-7" :class="[themeOf(reason.tone).soft, i % 2 ? 'sm:translate-y-8' : '']">
            <span class="grid h-14 w-14 place-items-center rounded-full text-navy-900" :class="themeOf(reason.tone).strong"><UiIcon :name="reason.icon" :size="26" /></span>
            <h3 class="mt-5 text-2xl">{{ reason.title }}</h3>
            <p class="mt-2">{{ reason.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="section bg-sun-50">
      <div class="wrap">
        <SectionHeading title="Busy hands, happy days" text="A few of the things children ask to do again tomorrow." to="/activities" link-label="All activities" />
        <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <li v-for="(activity, i) in data.activities" :key="activity.id" v-reveal="i * 70" :class="{ 'sm:col-span-2 lg:row-span-2': i === 0 }">
            <NuxtLink :to="{ path: '/activities', query: { open: activity.id } }" class="group relative block h-full min-h-60 overflow-hidden rounded-4xl">
              <AppImage :src="activity.image" alt="" class="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
              <span class="absolute inset-x-3 bottom-3 rounded-3xl bg-white px-5 py-4"><span class="block font-display text-xl font-bold text-navy-900">{{ activity.title }}</span><span v-if="i === 0" class="mt-1 block text-navy-700">{{ activity.summary }}</span></span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <SectionHeading title="Coming up at school" to="/events" link-label="Full calendar" sample />
        <div class="grid gap-10 xl:grid-cols-[2fr_1fr]">
          <ul v-if="data.events.length" class="grid gap-6 self-start md:grid-cols-3">
            <li v-for="(event, i) in data.events" :key="event.id" v-reveal="i * 100"><EventCard :event="event" :tone="THEME_KEYS[i]" /></li>
          </ul>
          <UiEmpty v-else icon="Calendar" title="No events planned yet" text="New dates are added at the start of each term." />
          <div v-reveal="150" class="rounded-4xl bg-sky-50 p-7"><h3 class="mb-5 text-2xl">Notices</h3><AnnouncementList :items="data.announcements" /></div>
        </div>
      </div>
    </section>

    <section class="pb-16 sm:pb-20 lg:pb-28">
      <div class="wrap">
        <SectionHeading title="Little moments, big smiles" to="/gallery" link-label="Open the gallery" />
        <ul class="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] sm:gap-4 lg:auto-rows-[14rem] lg:grid-cols-4">
          <li v-for="(item, i) in data.photos" :key="item.id" v-reveal="i * 50" :class="{ 'col-span-2 row-span-2': i === 0, 'col-span-2': i === 3 || i === 6 }">
            <button type="button" class="group block h-full w-full overflow-hidden rounded-4xl" :aria-label="`Open photo: ${item.title}`" @click="photo = i"><AppImage :src="item.image" alt="" class="h-full w-full transition duration-700 group-hover:scale-105" /></button>
          </li>
        </ul>
        <GalleryLightbox v-model="photo" :items="data.photos" />
      </div>
    </section>

    <section class="section bg-sky-50">
      <div class="wrap">
        <SectionHeading title="Meet the people your child will love" text="Qualified, patient and very good at finding lost shoes." to="/staff" link-label="Meet everyone" sample />
        <ul class="grid grid-cols-1 gap-x-6 gap-y-10 xs:grid-cols-2 lg:grid-cols-4"><li v-for="(person, i) in data.staff" :key="person.id" v-reveal="i * 90"><StaffCard :person="person" /></li></ul>
      </div>
    </section>

    <TestimonialSlider :items="data.testimonials" />

    <div class="pt-16 sm:pt-20 lg:pt-28"><ApplyBanner /></div>

    <section class="pb-20 lg:pb-28">
      <div class="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="self-center">
          <h2 class="h-section">Find us</h2>
          <SampleTag class="mb-8 mt-4" />
          <ContactDetails />
          <UiButton to="/contact" class="mt-8" icon="Mail">Send us a message</UiButton>
        </div>
        <MapEmbed class="min-h-96" />
      </div>
    </section>
  </div>
</template>
