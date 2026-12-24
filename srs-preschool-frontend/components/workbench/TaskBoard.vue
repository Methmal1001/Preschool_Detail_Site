<script setup>
const props = defineProps({ tasks: { type: Array, required: true } })
const { done, toggleTask } = useWorkbench()
const burst = ref(0)
const finished = computed(() => props.tasks.filter(t => done.value.includes(t.id)).length)
async function toggle(task) { if (await toggleTask(task.id)) burst.value++ }
</script>

<template>
  <section class="relative rounded-5xl bg-white p-6 shadow-soft sm:p-8" aria-labelledby="tasks" data-test="tasks">
    <ConfettiBurst v-if="burst" :key="burst" />
    <div class="flex flex-wrap items-center justify-between gap-3"><div><h2 id="tasks" class="text-3xl">Today’s tasks</h2><p lang="si" class="text-lg">අද වැඩ</p></div><p v-if="tasks.length" class="font-display text-2xl font-extrabold text-navy-900" data-test="task-count">{{ finished }}/{{ tasks.length }}</p></div>
    <div v-if="tasks.length" class="mt-4 h-4 overflow-hidden rounded-full bg-sky-100"><div class="h-full rounded-full bg-mint-400 transition-all duration-700" :style="{ width: `${finished / tasks.length * 100}%` }" /></div>
    <ul v-if="tasks.length" class="mt-6 grid gap-3 md:grid-cols-2">
      <li v-for="(task, i) in tasks" :key="task.id" class="flex items-center gap-2 rounded-3xl p-2 pr-3 transition" :class="[themeAt(i).soft, { 'opacity-75': done.includes(task.id) }]">
        <button type="button" role="checkbox" :aria-checked="done.includes(task.id)" :aria-label="task.title" class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl transition hover:scale-105 active:scale-95" :class="done.includes(task.id) ? 'scope-light bg-sun-300' : 'bg-white'" @click="toggle(task)"><UiIcon v-if="done.includes(task.id)" name="Star" :size="36" class="pop-in fill-sun-400 text-sun-600" /><span v-else class="h-8 w-8 rounded-full border-4 border-dashed border-navy-400" /></button>
        <div class="min-w-0 flex-1"><p class="font-display text-xl font-bold leading-tight text-navy-900" :class="{ 'line-through decoration-2': done.includes(task.id) }">{{ task.title }}</p><p v-if="task.titleSi" lang="si">{{ task.titleSi }}</p></div>
        <NuxtLink v-if="task.link" :to="linkTo(task.link)" class="icon-btn bg-white" :aria-label="`Open: ${task.title}`"><UiIcon name="Play" /></NuxtLink>
      </li>
    </ul>
    <p v-else class="mt-5 rounded-3xl bg-sky-50 p-6 text-lg">There are no tasks for today. Pick anything you like below!</p>
    <p v-if="tasks.length && finished === tasks.length" class="pop-in mt-5 text-center font-display text-2xl font-bold text-navy-900" role="status">All done today! You are a star.</p>
  </section>
</template>
