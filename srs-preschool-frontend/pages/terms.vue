<script setup>
useSeo({ title: 'Terms', description: 'Terms for using the SRS Preschool website and online admission form.' })
const sections = [
  ['Using this website', 'The information here is for families who are interested in the school. We try to keep it accurate, and dates or programs may change.'],
  ['Online applications', 'Sending an application does not guarantee a place. We may ask for original documents before confirming admission.'],
  ['Accurate information', 'Please give complete and correct details, especially about health, allergies and emergency contacts.'],
  ['Parent portal', 'Keep your password private and tell the office if you think someone else has used your account.']
]
</script>

<template><LegalPage title="Terms of use" intro="Draft wording for the school to review with a legal adviser before launch." :sections="sections" /></template>
