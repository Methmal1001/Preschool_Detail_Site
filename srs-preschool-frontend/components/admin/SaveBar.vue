<script setup>
/** On phones and tablets the save button follows the thumb while there is something to save. */
defineProps({ show: Boolean, busy: Boolean, label: { type: String, required: true } })
defineEmits(['save'])
</script>

<template><Transition name="pop"><div v-if="show" class="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-lg lg:hidden"><UiButton class="w-full shadow-lift" size="lg" variant="sun" icon="Check" :busy="busy" data-test="save-bar" @click="$emit('save')">{{ label }}</UiButton></div></Transition></template>
