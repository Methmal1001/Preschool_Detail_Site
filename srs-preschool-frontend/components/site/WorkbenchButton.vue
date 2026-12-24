<script setup>
/** Opens the workbench for signed-in people. Visitors get a friendly invitation to join instead. */
defineProps({ label: { type: String, default: 'Workbench' }, variant: { type: String, default: 'white' } })
const { session } = useAuth()
const open = ref(false)
</script>

<template>
  <UiButton v-if="session" to="/workbench" size="lg" :variant="variant" icon="Puzzle" data-test="workbench-button">{{ label }}</UiButton>
  <template v-else>
    <UiButton size="lg" :variant="variant" icon="Puzzle" aria-haspopup="dialog" data-test="workbench-button" @click="open = true">{{ label }}</UiButton>
    <MembersOnly :open="open" @close="open = false" />
  </template>
</template>
