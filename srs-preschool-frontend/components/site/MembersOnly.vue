<script setup>
/** Shown when a visitor tries to open the workbench: a locked toy box and how to become a member. */
const props = defineProps({ open: Boolean })
const emit = defineEmits(['close'])
const { settings } = useSite()
const panel = ref(null)
const id = useId()
const { onKey } = useFocusTrap(panel, () => props.open, () => emit('close'))
// Toys that jump out of the box: picture, colour, place and tilt.
const toys = [
  ['🎨', 'bg-lav-300', 'left-[7%] top-[42%]', '-12deg'], ['A', 'bg-blush-300', 'left-[22%] top-[14%]', '-7deg'], ['🦋', 'bg-sun-300', 'left-1/2 top-[5%] -ml-6 sm:-ml-8', '4deg'],
  ['B', 'bg-mint-300', 'right-[22%] top-[14%]', '8deg'], ['⭐', 'bg-sky-300', 'right-[7%] top-[42%]', '12deg']
]
</script>

<template>
  <ClientOnly><Teleport to="#teleports">
    <Transition name="fade"><div v-if="open" class="scope-light fixed inset-0 z-[80] bg-navy-900/70 backdrop-blur-sm" @click="emit('close')" /></Transition>
    <Transition name="toybox">
      <div v-if="open" class="pointer-events-none fixed inset-0 z-[81] flex items-end justify-center sm:items-center sm:p-6">
        <div ref="panel" role="dialog" aria-modal="true" :aria-labelledby="id" tabindex="-1" class="members pointer-events-auto relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain rounded-t-5xl bg-white text-center shadow-lift outline-none sm:max-w-lg sm:rounded-5xl" data-test="members-only" @keydown="onKey">
          <button type="button" class="icon-btn absolute right-3 top-3 z-20 bg-white shadow-soft" aria-label="Close" @click="emit('close')"><UiIcon name="X" /></button>
          <div class="scene relative isolate h-60 overflow-hidden sm:h-72" aria-hidden="true">
            <BenchWindow low />
            <span v-for="([picture, color, place, tilt], i) in toys" :key="picture" class="absolute" :class="place"><span class="toy-jump block" :style="{ animationDelay: `${.35 + i * .11}s` }"><span class="bob scope-light grid h-12 w-12 place-items-center rounded-2xl font-display text-2xl font-extrabold text-navy-900 shadow-soft sm:h-16 sm:w-16 sm:text-4xl" :class="color" :style="{ '--tilt': tilt, animationDelay: `${-i * 1.3}s`, animationDuration: '4s' }">{{ picture }}</span></span></span>
            <svg class="absolute bottom-3 left-1/2 w-40 -translate-x-1/2 overflow-visible sm:w-52" viewBox="0 0 200 130">
              <ellipse cx="100" cy="124" rx="94" ry="7" fill="#16213F" opacity=".18" />
              <g class="box-rattle">
                <rect x="16" y="46" width="168" height="76" rx="14" fill="#3E9BDB" /><rect x="16" y="92" width="168" height="30" rx="14" fill="#2C7FBC" />
                <path d="M8 52c0-22 16-34 36-34h112c20 0 36 12 36 34z" fill="#FBC93D" /><path d="M8 44h184v10a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#E8AE1B" />
                <circle cx="42" cy="90" r="9" fill="#FFADC2" /><circle cx="158" cy="90" r="9" fill="#8AD9B3" />
                <g class="lock-swing"><path d="M86 64v-9a14 14 0 0 1 28 0v9" fill="none" stroke="#16213F" stroke-width="7" stroke-linecap="round" /><rect x="77" y="62" width="46" height="38" rx="10" fill="#FFF" stroke="#16213F" stroke-width="5" /><circle cx="100" cy="78" r="5" fill="#16213F" /><path d="M100 79v10" stroke="#16213F" stroke-width="5" stroke-linecap="round" /></g>
              </g>
            </svg>
          </div>
          <div class="words px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:px-10 sm:pb-9">
            <h2 :id="id" class="rise text-3xl font-extrabold leading-tight tracking-tight [animation-delay:.2s] sm:text-4xl">Come and play with us!</h2>
            <p class="rise mx-auto mt-3 max-w-sm text-lg [animation-delay:.3s]">You need to be a member of our preschool to use the workbench.</p>
            <p lang="si" class="rise mx-auto mt-1 max-w-sm font-semibold text-sky-700 [animation-delay:.35s]">වර්ක්බෙන්ච් එක අපේ පෙර පාසලේ සාමාජිකයන්ට පමණයි.</p>
            <div class="rise mt-6 grid gap-3 [animation-delay:.45s] xs:grid-cols-2">
              <UiButton v-if="settings.admissionsOpen" to="/admissions/apply" size="lg" variant="sun" icon="PenLine" class="!px-4" @click="emit('close')">Apply now</UiButton>
              <UiButton v-else to="/contact" size="lg" variant="sun" icon="Phone" class="!px-4" @click="emit('close')">Contact us</UiButton>
              <UiButton :to="{ path: '/login', query: { next: '/workbench' } }" size="lg" variant="outline" icon="User" class="!px-4" @click="emit('close')">I have a login</UiButton>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport></ClientOnly>
</template>

<style scoped>
.toybox-enter-active { transition: opacity .25s ease, transform .5s cubic-bezier(.2, .9, .3, 1.25); }
.toybox-leave-active { transition: opacity .18s ease, transform .2s ease; }
.toybox-enter-from { opacity: 0; transform: translateY(70px) scale(.9); }
.toybox-leave-to { opacity: 0; transform: translateY(24px) scale(.97); }
.toy-jump { animation: toy-jump .75s cubic-bezier(.2, .8, .3, 1.2) both; }
.box-rattle { transform-origin: 100px 122px; animation: box-rattle 3.2s ease-in-out .3s infinite; }
.lock-swing { transform-origin: 100px 50px; animation: lock-swing 3.2s ease-in-out .3s infinite; }
@keyframes toy-jump { 0% { opacity: 0; transform: translateY(120px) scale(.2) rotate(-60deg); } 65% { opacity: 1; transform: translateY(-16px) scale(1.12) rotate(8deg); } 100% { opacity: 1; transform: none; } }
@keyframes box-rattle { 0%, 24%, 100% { transform: none; } 4%, 12%, 20% { transform: rotate(-2.5deg) translateY(-3px); } 8%, 16% { transform: rotate(2.5deg); } }
@keyframes lock-swing { 0%, 40%, 100% { transform: none; } 6%, 18%, 30% { transform: rotate(-11deg); } 12%, 24% { transform: rotate(11deg); } }
/* A phone held sideways: picture beside the words, so the buttons stay in view. */
@media (max-height: 560px) and (min-width: 560px) {
  .members { display: flex; max-width: 44rem; border-radius: 2rem; margin-bottom: 3dvh; }
  .scene { width: 40%; height: auto; min-height: 17rem; }
  .scene svg:last-child { width: 8rem; }
  .words { flex: 1; align-self: center; padding: 1rem; }
  .words :deep(a) { font-size: 1rem; white-space: nowrap; }
}
/* The smallest phones: a shorter picture. */
@media (max-height: 640px) and (max-width: 559px) {
  .scene { height: 10.5rem; }
  .scene svg:last-child { width: 7.5rem; }
}
</style>
