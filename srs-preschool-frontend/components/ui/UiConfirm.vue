<script setup>
const { dialog, answer } = useConfirm()
const shown = ref({})
watch(dialog, (value) => { if (value) shown.value = value })
</script>

<template>
  <UiModal :open="!!dialog" :title="shown.title || 'Please confirm'" role="alertdialog" @close="answer(false)">
    <p class="text-lg">{{ shown.message }}</p>
    <template #footer>
      <UiButton variant="ghost" @click="answer(false)">Cancel</UiButton>
      <UiButton :variant="shown.danger ? 'danger' : 'primary'" data-test="confirm" @click="answer(true)">{{ shown.action || 'Continue' }}</UiButton>
    </template>
  </UiModal>
</template>
