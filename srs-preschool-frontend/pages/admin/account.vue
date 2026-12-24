<script setup>
definePageMeta({ layout: 'admin' })
const { session } = useAuth()
</script>

<template><div class="max-w-xl"><DashTitle title="My account" :text="[session?.name, session?.role].filter(Boolean).join(', ')" /><PasswordForm /></div></template>
