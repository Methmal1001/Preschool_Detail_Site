<script setup>
/** Drawing surface for free drawing, colouring a picture, or tracing a letter. */
const props = defineProps({ picture: { type: String, default: '' }, guide: { type: String, default: '' }, name: { type: String, default: 'my-drawing' } })
const WIDTH = 800
const HEIGHT = 600
const colours = [['#16213F', 'black'], ['#E5484D', 'red'], ['#F5833B', 'orange'], ['#FBC93D', 'yellow'], ['#3FA96B', 'green'], ['#2F97D6', 'blue'], ['#8A6FD1', 'purple'], ['#F5839F', 'pink'], ['#8B5A3C', 'brown'], ['#FFFFFF', 'white']]
const canvas = ref(null)
const colour = ref(props.guide ? '#2F97D6' : '#E5484D')
const size = ref(props.guide ? 26 : 18)
const history = shallowRef([])
let context
let last = null
onMounted(() => { context = canvas.value.getContext('2d', { willReadFrequently: true }); context.lineCap = context.lineJoin = 'round' })
const point = (event) => { const box = canvas.value.getBoundingClientRect(); return { x: (event.clientX - box.left) / box.width * WIDTH, y: (event.clientY - box.top) / box.height * HEIGHT } }
function line(from, to) { context.strokeStyle = colour.value; context.lineWidth = size.value; context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(to.x + 0.01, to.y); context.stroke() }
function down(event) {
  if (event.button) return
  canvas.value.setPointerCapture(event.pointerId)
  history.value = [...history.value.slice(-11), context.getImageData(0, 0, WIDTH, HEIGHT)]
  last = point(event)
  line(last, last)
}
function move(event) { if (!last) return; const next = point(event); line(last, next); last = next }
const up = () => { last = null }
function undo() { const previous = history.value.at(-1); if (!previous) return; context.putImageData(previous, 0, 0); history.value = history.value.slice(0, -1) }
function clear() { history.value = [...history.value.slice(-11), context.getImageData(0, 0, WIDTH, HEIGHT)]; context.clearRect(0, 0, WIDTH, HEIGHT) }
watch(() => [props.guide, props.picture], () => { context?.clearRect(0, 0, WIDTH, HEIGHT); history.value = [] })
async function save() {
  const out = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT })
  const paper = out.getContext('2d')
  paper.fillStyle = '#fff'
  paper.fillRect(0, 0, WIDTH, HEIGHT)
  paper.drawImage(canvas.value, 0, 0)
  if (props.picture) {
    const image = new Image()
    image.src = props.picture
    await image.decode()
    const scale = Math.min(WIDTH / image.width, HEIGHT / image.height)
    paper.globalCompositeOperation = 'multiply'
    paper.drawImage(image, (WIDTH - image.width * scale) / 2, (HEIGHT - image.height * scale) / 2, image.width * scale, image.height * scale)
  }
  Object.assign(document.createElement('a'), { href: out.toDataURL('image/png'), download: `${slugify(props.name) || 'my-drawing'}.png` }).click()
}
</script>

<template>
  <div class="scope-light mx-auto max-w-4xl">
    <div class="relative aspect-[4/3] w-full overflow-hidden rounded-4xl border-[10px] border-sun-300 bg-white shadow-lift">
      <span v-if="guide" class="absolute inset-0 grid select-none place-items-center font-display font-extrabold leading-none text-navy-900/15" :style="{ fontSize: guide.length > 2 ? 'min(22vw, 11rem)' : 'min(52vw, 26rem)' }" aria-hidden="true">{{ guide }}</span>
      <canvas ref="canvas" :width="WIDTH" :height="HEIGHT" class="absolute inset-0 h-full w-full cursor-crosshair touch-none" role="img" aria-label="Drawing area. Use a finger or the mouse." data-test="canvas" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" />
      <img v-if="picture" :src="picture" alt="" class="pointer-events-none absolute inset-0 h-full w-full object-contain mix-blend-multiply">
    </div>
    <div class="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-4xl bg-white p-3 shadow-soft">
      <button v-for="[hex, label] in colours" :key="hex" type="button" :aria-label="label === 'white' ? 'white, works as an eraser' : label" :aria-pressed="colour === hex" class="h-11 w-11 rounded-full border-2 border-navy-900/15 transition hover:scale-110" :class="{ 'scale-110 ring-4 ring-navy-900 ring-offset-2': colour === hex }" :style="{ backgroundColor: hex }" @click="colour = hex" />
      <span class="mx-1 hidden h-9 w-px bg-navy-900/15 sm:block" />
      <button v-for="[value, label] in [[8, 'Thin'], [18, 'Medium'], [38, 'Thick']]" :key="value" type="button" :aria-label="`${label} brush`" :aria-pressed="size === value" class="grid h-11 w-11 place-items-center rounded-full hover:bg-sky-100" :class="{ 'bg-sky-200': size === value }" @click="size = value"><span class="rounded-full bg-navy-900" :style="{ width: `${value / 1.7}px`, height: `${value / 1.7}px` }" /></button>
      <span class="mx-1 hidden h-9 w-px bg-navy-900/15 sm:block" />
      <button type="button" class="icon-btn disabled:opacity-30" aria-label="Undo" :disabled="!history.length" @click="undo"><UiIcon name="Undo2" /></button>
      <button type="button" class="icon-btn" aria-label="Start again" @click="clear"><UiIcon name="Eraser" /></button>
      <button type="button" class="icon-btn" aria-label="Save my picture" @click="save"><UiIcon name="Download" /></button>
    </div>
  </div>
</template>
