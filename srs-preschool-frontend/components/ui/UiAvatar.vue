<script setup>
/** Illustrated portrait, used until an approved photograph is supplied. */
const props = defineProps({ name: { type: String, required: true }, look: { type: Object, default: null }, photo: { type: String, default: '' } })
const seed = computed(() => [...props.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0))
const face = computed(() => props.look || { skin: seed.value % 4, hair: seed.value % 3, style: ['short', 'bun', 'long', 'curly'][seed.value % 4], bg: ['sky', 'sun', 'blush', 'mint', 'lav'][seed.value % 5] })
const skin = computed(() => ['#F6D3B8', '#E5B48F', '#C98F66', '#9A6543'][face.value.skin])
const hair = computed(() => ['#2A2230', '#5A3A28', '#A5673A'][face.value.hair])
const bg = computed(() => ({ sky: '#BFE3F9', sun: '#FFEAA3', blush: '#FFD0DC', mint: '#BBEAD2', lav: '#DAD1F8' })[face.value.bg])
const scarf = computed(() => ({ sky: '#644BAC', sun: '#1C7550', blush: '#33426E', mint: '#F5839F', lav: '#1D74AE' })[face.value.bg])
const top = computed(() => ({ sky: '#1D74AE', sun: '#33426E', blush: '#B93559', mint: '#1C7550', lav: '#644BAC' })[face.value.bg])
</script>

<template>
  <img v-if="photo" :src="photo" :alt="`Portrait of ${name}`" loading="lazy" class="shrink-0 object-cover">
  <svg v-else viewBox="0 0 200 200" role="img" :aria-label="`Illustrated portrait of ${name}`" preserveAspectRatio="xMidYMax slice" class="shrink-0">
    <rect width="200" height="200" :fill="bg" />
    <circle cx="160" cy="44" r="26" fill="#fff" opacity=".45" />
    <path v-if="face.style === 'long'" d="M56 96c0-34 18-54 44-54s44 20 44 54v52H56z" :fill="hair" />
    <circle v-if="face.style === 'bun'" cx="100" cy="36" r="17" :fill="hair" />
    <path v-if="face.style === 'scarf'" d="M52 100c0-38 20-60 48-60s48 22 48 60c0 24 6 40 12 54H40c6-14 12-30 12-54z" :fill="scarf" />
    <path d="M30 200c2-34 28-50 70-50s68 16 70 50z" :fill="top" />
    <path d="M86 128h28v24c0 8-6 14-14 14s-14-6-14-14z" :fill="skin" />
    <path d="M86 138c8 7 20 7 28 0v6c-8 7-20 7-28 0z" fill="#16213F" opacity=".12" />
    <path v-if="face.style === 'scarf'" d="M64 104c4 26 16 38 36 38s32-12 36-38l12 52c-26 18-70 18-96 0z" :fill="scarf" />
    <ellipse cx="100" cy="100" rx="32" ry="37" :fill="skin" />
    <template v-if="face.style !== 'scarf'">
      <circle cx="68" cy="103" r="6" :fill="skin" /><circle cx="132" cy="103" r="6" :fill="skin" />
      <g v-if="face.style === 'curly'" :fill="hair"><circle cx="74" cy="76" r="14" /><circle cx="88" cy="62" r="15" /><circle cx="108" cy="60" r="15" /><circle cx="125" cy="74" r="14" /></g>
      <path v-else-if="face.style === 'short'" d="M66 96c-2-32 14-46 36-46 24 0 34 16 32 46-4-12-8-20-14-24-14 6-34 6-44 0-6 6-8 14-10 24z" :fill="hair" />
      <path v-else d="M66 98c-2-34 14-48 34-48s36 14 34 48c-4-16-14-26-28-32-10 12-26 18-40 32z" :fill="hair" />
    </template>
    <path v-else d="M66 96c2-28 16-38 34-38s32 10 34 38c4-32-12-48-34-48S62 64 66 96z" :fill="scarf" />
    <circle cx="88" cy="101" r="3.4" fill="#16213F" /><circle cx="112" cy="101" r="3.4" fill="#16213F" />
    <path d="M89 116c6 7 16 7 22 0" fill="none" stroke="#16213F" stroke-width="3" stroke-linecap="round" />
    <circle cx="79" cy="112" r="5.5" fill="#F5839F" opacity=".4" /><circle cx="121" cy="112" r="5.5" fill="#F5839F" opacity=".4" />
  </svg>
</template>
