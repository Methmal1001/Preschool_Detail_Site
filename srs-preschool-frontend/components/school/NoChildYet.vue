<script setup>
/** Shown to a parent until the teacher or office adds their child. */
const { settings } = useSite()
</script>

<template>
  <UiEmpty icon="Baby" title="Your child is not added yet" text="The teacher adds your child’s details. They will appear here as soon as that is done." data-test="no-child">
    <div class="flex flex-wrap justify-center gap-3"><UiButton to="/portal/messages" variant="sun" icon="MessageCircle">Write to the teacher</UiButton><UiButton :href="`tel:${settings.phone.replace(/[^\d+]/g, '')}`" variant="outline" icon="Phone">Call us</UiButton></div>
  </UiEmpty>
</template>
