<script setup>
const { session } = useAuth()
useSeo({ title: 'Contact us', description: 'Address, phone, opening hours, map and contact form for SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="Say hello" text="Call, email or visit us in the morning." image="/images/love-to-learn" alt="A sign shaped like a pencil that reads Love to learn" tone="sky" />
    <section class="section !pt-10"><div class="wrap grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <div><h2 class="mb-7 text-3xl">Send a message</h2><ContactForm v-if="session" /><SignInCard v-else title="Sign in to write to us" /></div>
      <div><h2 class="mb-7 text-3xl">Contact details</h2><ContactDetails class="sm:!grid-cols-1" /><h3 class="mb-3 mt-8 text-lg">Follow us</h3><SocialLinks /><SampleTag class="mt-6" /></div>
    </div><div class="wrap mt-16"><MapEmbed class="h-[28rem]" /></div></section>
  </div>
</template>
