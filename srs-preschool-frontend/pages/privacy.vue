<script setup>
useSeo({ title: 'Privacy', description: 'How SRS Preschool collects, protects and deletes information about children and families.' })
const sections = [
  ['What we collect', 'Details you give us in the admission, contact and review forms: your child’s name and date of birth, your contact details, an emergency contact, and any medical or allergy information needed to keep your child safe.'],
  ['Who can see it', 'Only staff who need it for their work. Medical and emergency details are never shown on the public website or in the application tracker.'],
  ['Photos and videos', 'We publish images of a child only when a parent has given consent. You can change your choice at any time in the parent portal, and we will remove existing images on request.'],
  ['How long we keep it', 'This draft policy proposes keeping unsuccessful applications for 12 months and pupil records for the period required by law. The school must confirm these periods before launch.'],
  ['Your rights', 'You can ask to see, correct or delete the information we hold about your family by contacting the school office.']
]
</script>

<template><LegalPage title="Your family’s privacy" intro="Draft wording for the school to review with a legal adviser before launch." :sections="sections" /></template>
