<script setup>
const stages = [
  { title: 'Feel at home', text: 'A familiar teacher, a gentle settling-in plan and a calm routine come first.', height: 64, tone: 'sky' },
  { title: 'Get curious', text: 'Children choose, touch, ask and test. We follow the question.', height: 112, tone: 'blush' },
  { title: 'Practise together', text: 'Small groups build language, number sense and friendship through play.', height: 160, tone: 'lav' },
  { title: 'Shine on their own', text: 'Children share their work, help others and walk into school with confidence.', height: 212, tone: 'sun' }
]
const petals = { sky: '#5BB4E8', blush: '#F5839F', lav: '#9A85E1', sun: '#FBC93D' }
</script>

<template>
  <section class="section bg-mint-50">
    <div class="wrap">
      <SectionHeading title="How children grow here" text="Our learning approach follows the child, one stage at a time." to="/about#approach" link-label="Our philosophy" />
      <ol class="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0">
        <li v-for="(stage, index) in stages" :key="stage.title" v-reveal="index * 130" class="flex flex-col">
          <div class="flex items-end sm:h-56 justify-center border-b-[10px] border-mint-400 lg:h-64" aria-hidden="true">
            <svg :width="130" :height="stage.height + 40" :viewBox="`0 0 130 ${stage.height + 40}`" class="overflow-visible">
              <path :d="`M65 ${stage.height + 40}V${index ? 46 : 60}`" stroke="#1C7550" stroke-width="7" stroke-linecap="round" />
              <g v-for="leaf in index + 1" :key="leaf" :transform="`translate(65 ${stage.height + 40 - leaf * 38}) scale(${leaf % 2 ? 1 : -1} 1)`"><path d="M0 14C2-8 22-16 42-12 40 8 22 18 0 14z" fill="#50BD8A" /></g>
              <template v-if="index > 1">
                <ellipse v-for="n in 8" :key="n" cx="65" cy="18" :rx="index === 3 ? 11 : 8" :ry="index === 3 ? 21 : 13" :transform="`rotate(${n * 45} 65 40)`" :fill="petals[stage.tone]" />
                <circle cx="65" cy="40" :r="index === 3 ? 14 : 9" fill="#fff" />
              </template>
              <path v-else-if="index === 1" d="M65 22c14 10 14 26 0 34-14-8-14-24 0-34z" :fill="petals[stage.tone]" />
              <circle v-else cx="65" cy="56" r="11" :fill="petals[stage.tone]" />
            </svg>
          </div>
          <h3 class="mt-6 text-2xl">{{ index + 1 }}. {{ stage.title }}</h3>
          <p class="mt-2">{{ stage.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
