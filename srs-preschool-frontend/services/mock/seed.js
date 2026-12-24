/**
 * SAMPLE DATA for Phase 1.
 * Every name, number, address and quote here is invented for demonstration and is editable
 * from the admin dashboard. Phase 4 replaces this file with the ASP.NET Core API.
 */
const DAY = 86400000
const iso = ms => new Date(ms).toISOString().slice(0, 10)

export function buildSeed(now = Date.now()) {
  const day = offset => iso(now + offset * DAY)
  const stamp = (offset, hour = 9) => `${day(offset)}T${String(hour).padStart(2, '0')}:15:00.000Z`
  const year = new Date(now).getUTCFullYear()
  const intake = `January ${year + 1}`

  const settings = {
    schoolName: 'SRS Preschool',
    tagline: 'Where little dreams grow into big futures',
    phone: '+94 11 000 0000',
    phoneAlt: '+94 77 000 0000',
    email: 'hello@srspreschool.example',
    address: '123 Sample Road, Colombo, Sri Lanka',
    mapQuery: 'Viharamahadevi Park, Colombo',
    hoursWeekday: 'Monday to Friday, 7.30 am – 4.00 pm',
    hoursWeekend: 'Saturday visits by appointment. Closed on Sunday.',
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    youtube: 'https://www.youtube.com/',
    admissionsOpen: true,
    intake,
    showSampleLabels: true,
    retentionMonths: 12
  }

  const content = {
    heroTitle: 'Where Little Dreams Grow Into Big Futures!',
    heroText: 'Discover a joyful learning environment where every child is encouraged to explore, create, learn, and grow.',
    introTitle: 'A second home for your child’s first big adventures',
    introText: 'SRS Preschool is a warm, well-organised place for children aged two to six. Small groups, familiar teachers and plenty of time outdoors help each child settle in, make friends and get curious about the world.',
    story: 'SRS Preschool began with a simple idea: young children learn best when they feel at home. What started as a single bright room with a sandpit has become a preschool with purpose-built classrooms, a kitchen garden and a team of early-years teachers who know every child by name.',
    vision: 'A community where every child starts school confident, kind and in love with learning.',
    mission: 'To give each child a safe, joyful and stretching early education, in close partnership with their family.',
    philosophy: 'Play is how young children think. We plan each week around children’s questions, then add the language, number and motor skills they are ready for. Teachers observe first, then teach.',
    environment: 'Our rooms are calm, light and arranged at child height, so children can choose, use and tidy away materials by themselves. Every room opens onto shaded outdoor space.',
    development: 'We follow five areas of growth: language, thinking, movement, creativity, and social and emotional skills. Parents receive a short written picture of progress each term.',
    principalName: 'Mrs. Anjali Perera',
    principalMessage: 'Choosing a preschool is an act of trust. When you visit, look at the children: are they busy, are they listened to, are they happy to be here? That is the standard we hold ourselves to every day. My door is open each morning, and I would love to meet your family.'
  }

  const facilities = ['Shaded playground', 'Reading corner', 'Art studio', 'Kitchen garden', 'Rest area', 'Child-height washrooms']
  const programs = [
    ['nursery', 'Nursery', '2 – 3 years', 'blush', 'toddler-toys', 'A gentle first step away from home, built on routine, cuddles and sensory play.', ['Settle happily into a group', 'Use words and gestures to share needs', 'Build hand strength and balance'], ['Water and sand play', 'Songs and finger rhymes', 'Texture trays'], 'Mornings, 8.00 – 11.30 am. Up to 12 children with 3 adults.', 'Open'],
    ['pre-kindergarten', 'Pre-Kindergarten', '3 – 4 years', 'sun', 'wood-blocks', 'Children start to plan their own play, take turns and tell stories about what they made.', ['Speak in full sentences', 'Count and sort everyday objects', 'Take turns and solve small conflicts'], ['Block building', 'Pretend shop and kitchen', 'Picture-book circles'], 'Mornings, 8.00 am – 12.00 pm. Up to 16 children with 2 teachers.', 'Open'],
    ['kindergarten', 'Kindergarten', '4 – 6 years', 'sky', 'drawing-class', 'The year before school: early reading, number sense and the confidence to try hard things.', ['Recognise letter sounds and write their name', 'Understand numbers to 20', 'Work on a project for several days'], ['Phonics games', 'Science table', 'Class projects and show-and-tell'], 'Full mornings, 8.00 am – 1.00 pm. Up to 18 children with 2 teachers.', 'Limited'],
    ['early-childhood-development', 'Early Childhood Development', '2 – 5 years', 'mint', 'rain-boots', 'A whole-child program with regular observation and a personal plan for each child.', ['Reach personal developmental goals', 'Grow independence in self-care', 'Build secure friendships'], ['Small-group play', 'Self-care routines', 'Parent and child workshops'], 'Weekday mornings. Groups of 10, planned around each child.', 'Open'],
    ['creative-learning', 'Creative Learning', '3 – 6 years', 'lav', 'finger-paint', 'Paint, clay, music and movement for children who think with their hands.', ['Explore a range of materials', 'Express ideas through art and music', 'Talk about their own work'], ['Painting and printmaking', 'Clay and collage', 'Rhythm and movement'], 'Tuesday and Thursday, 1.30 – 3.30 pm. Up to 14 children.', 'Open'],
    ['language-development', 'Language Development', '3 – 6 years', 'sky', 'reading-girl', 'Stories, songs and conversation that build confident speakers in more than one language.', ['Widen vocabulary', 'Listen and respond in a group', 'Enjoy books in two languages'], ['Storytelling circle', 'Puppet theatre', 'Letter and sound games'], 'Monday and Wednesday, 1.30 – 3.00 pm. Up to 12 children.', 'Waitlist'],
    ['physical-activities', 'Physical Activities', '2 – 6 years', 'mint', 'playground', 'Climbing, balancing, running and dancing, planned to build strength and courage.', ['Improve balance and coordination', 'Join in simple team games', 'Learn healthy habits'], ['Obstacle courses', 'Ball skills', 'Yoga stories'], 'Friday, 1.30 – 3.00 pm, plus daily outdoor time.', 'Open']
  ].map((p, i) => ({
    id: i + 1, slug: p[0], title: p[1], ageGroup: p[2], color: p[3], image: `/images/${p[4]}`, description: p[5],
    objectives: p[6], activities: p[7], classInfo: p[8], admission: p[9],
    facilities: facilities.filter((_, k) => (k + i) % 3 !== 0), published: true, order: i + 1, createdAt: stamp(-200 + i)
  }))

  const classes = [
    ['Little Ducklings', 1, 1, 12, 'Room 1', '8.00 – 11.30 am'], ['Sunny Bunnies', 2, 2, 16, 'Room 2', '8.00 am – 12.00 pm'],
    ['Busy Bees', 2, 3, 16, 'Room 3', '8.00 am – 12.00 pm'], ['Rainbow Room', 3, 4, 18, 'Room 4', '8.00 am – 1.00 pm'],
    ['Bright Stars', 3, 5, 18, 'Room 5', '8.00 am – 1.00 pm'], ['Little Sprouts', 4, 6, 10, 'Garden Room', '8.00 – 11.30 am']
  ].map((c, i) => ({ id: i + 1, name: c[0], programId: c[1], teacherId: c[2], capacity: c[3], room: c[4], schedule: c[5], published: true, createdAt: stamp(-180) }))

  const activities = [
    ['Drawing and painting', 'paint-brushes', 'lav', 'Creative', 'Big paper, real brushes and permission to make a mess.', 'Children move from finger paint to brushes, rollers and printing, and choose which pieces go on the gallery wall.', '3 times a week', 'All ages'],
    ['Music and dancing', 'piano', 'blush', 'Creative', 'Songs, simple instruments and lots of room to spin.', 'We learn rhythm by clapping, shaking and stamping, and end each week with a short dance circle.', 'Twice a week', 'All ages'],
    ['Storytelling', 'reading-boy', 'sky', 'Language', 'Stories told aloud, acted out and retold by the children.', 'Picture books, puppets and the story basket help children listen, predict and invent their own endings.', 'Every day', 'All ages'],
    ['Outdoor games', 'hero-jump', 'mint', 'Physical', 'Running, jumping and chasing in the fresh air.', 'Ball games, balance trails and free play build strong bodies and even stronger friendships.', 'Every day', 'All ages'],
    ['Gardening', 'seedlings', 'mint', 'Nature', 'Plant it, water it, wait for it, eat it.', 'Each class looks after its own bed in the kitchen garden, from seed to snack plate.', 'Weekly', '3 – 6 years'],
    ['Educational games', 'letters-table', 'sun', 'Thinking', 'Puzzles, letters and numbers you can hold in your hand.', 'Hands-on games introduce sounds, shapes, counting and sorting without worksheets.', 'Every day', '3 – 6 years'],
    ['Craft activities', 'craft-table', 'sun', 'Creative', 'Snip, stick, fold and build.', 'Recycled boxes, leaves, fabric and paper become puppets, masks and whole cardboard towns.', 'Twice a week', '3 – 6 years'],
    ['Group activities', 'stacking', 'sky', 'Social', 'Small teams, shared plans, one tall tower.', 'Working together on a shared goal teaches turn-taking, patience and how to cheer for a friend.', 'Every day', '3 – 6 years'],
    ['Celebrations', 'balloons', 'blush', 'Social', 'Birthdays, festivals and the last day of term.', 'We mark festivals from many cultures with food, music and family visitors.', 'Through the year', 'All ages']
  ].map((a, i) => ({ id: i + 1, title: a[0], image: `/images/${a[1]}`, color: a[2], category: a[3], summary: a[4], description: a[5], frequency: a[6], ageGroup: a[7], published: true, createdAt: stamp(-150 + i) }))

  const events = [
    ['Open Morning for New Families', 9, '09:00', '11:30', 'Main hall and classrooms', 'apple-desk', 'School visit', 'Meet the teachers, see the classrooms and let your child play while you ask us anything.'],
    ['Little Artists Exhibition', 18, '10:00', '12:00', 'Art studio', 'watercolour', 'Exhibition', 'Paintings, prints and clay from every class. Each child will guide their family around their own work.'],
    ['Annual Sports Day', 31, '08:30', '12:30', 'School playground', 'sprinkler', 'Sports', 'Bean-bag relays, the parents’ race and a medal for every child. Hats and water bottles, please.'],
    ['Storybook Dress-Up Day', 44, '08:30', '11:30', 'All classrooms', 'dress-up', 'Special activity', 'Come as a favourite character. Homemade costumes are the best kind.'],
    ['Parent Workshop: Talking Through Tantrums', 52, '16:00', '17:15', 'Main hall', 'friends-letters', 'Workshop', 'A relaxed session on helping small children with big feelings. Childcare is available.'],
    ['Garden Harvest Picnic', -16, '09:30', '11:30', 'Kitchen garden', 'sprout-pots', 'Celebration', 'We picked, washed and shared the vegetables the children planted at the start of term.'],
    ['Autumn Nature Walk', -34, '09:00', '11:00', 'Neighbourhood park', 'leaves', 'Outing', 'Leaf collecting, bark rubbing and a very long conversation about one snail.'],
    ['Balloon Day Concert', -58, '10:00', '11:30', 'Main hall', 'balloons', 'Concert', 'Six songs, three dances and a standing ovation from the grandparents.'],
    ['First Day Welcome Party', -95, '08:30', '10:30', 'School playground', 'friends', 'Celebration', 'New and returning children met their teachers and planted a friendship tree.']
  ].map((e, i) => ({
    id: i + 1, slug: e[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title: e[0], date: day(e[1]), startTime: e[2], endTime: e[3],
    location: e[4], image: `/images/${e[5]}`, category: e[6], description: e[7], published: true, createdAt: stamp(e[1] - 40)
  }))

  const announcements = [
    [`Applications open for ${intake}`, -2, 'Important', 'Applications for the next intake are now open online. Families with a child already at SRS have priority until the end of the month.', true],
    ['Holiday notice: school closed', 4, 'Holiday', 'The preschool will be closed for the public holiday. Classes return to normal the next working day.', true],
    ['New pick-up gate', -6, 'General', 'Afternoon pick-up now uses the garden gate. Please bring your collection card.', false],
    ['Sun hats, please', -12, 'General', 'It is getting warm outside. Send a named sun hat and a water bottle every day.', false],
    ['Class photo permissions', -20, 'Important', 'Please confirm your photo consent choice in the parent portal. We only publish photos where a parent has agreed.', true]
  ].map((a, i) => ({ id: i + 1, title: a[0], date: day(a[1]), category: a[2], body: a[3], pinned: a[4], published: true, createdAt: stamp(Math.min(a[1], 0)) }))

  const staff = [
    ['Ms. Dilani Fernando', 'Nursery Lead Teacher', 'Diploma in Early Childhood Education', 9, 'Teaching', 'Calm, patient and the keeper of the best lullabies in the building.', { skin: 2, hair: 0, style: 'bun', bg: 'blush' }],
    ['Ms. Sarah Nizam', 'Pre-Kindergarten Teacher', 'BEd (Primary Education)', 6, 'Teaching', 'Turns cardboard boxes into castles before morning snack.', { skin: 1, hair: 1, style: 'scarf', bg: 'mint' }],
    ['Mr. Kavindu Silva', 'Pre-Kindergarten Teacher', 'Diploma in Child Psychology', 5, 'Teaching', 'Leads outdoor learning and knows the name of every beetle.', { skin: 2, hair: 0, style: 'short', bg: 'sky' }],
    ['Mrs. Priya Raman', 'Kindergarten Lead Teacher', 'MA in Early Years Education', 14, 'Teaching', 'Helps children go from first letters to first stories.', { skin: 3, hair: 0, style: 'long', bg: 'sun' }],
    ['Ms. Emma Joseph', 'Kindergarten Teacher', 'BSc in Child Development', 7, 'Teaching', 'Runs the science table and the weekly volcano.', { skin: 1, hair: 2, style: 'long', bg: 'lav' }],
    ['Mrs. Nadeesha Kumari', 'Child Development Specialist', 'PgDip in Special Needs Education', 11, 'Support', 'Works with families to plan the right support for each child.', { skin: 2, hair: 1, style: 'bun', bg: 'mint' }],
    ['Mr. Ruwan Jayasuriya', 'Music and Movement Teacher', 'Diploma in Music Education', 8, 'Teaching', 'Has a song for tidying up, washing hands and lost shoes.', { skin: 3, hair: 0, style: 'curly', bg: 'blush' }],
    ['Mrs. Fathima Rizwan', 'School Nurse and Care Officer', 'Registered Nurse, Paediatric First Aid', 12, 'Support', 'Looks after medicines, allergies and scraped knees.', { skin: 1, hair: 0, style: 'scarf', bg: 'sky' }],
    ['Mr. Tharindu Bandara', 'Facilities Officer', 'Certificate in Facilities Management', 4, 'Support', 'Keeps the gates, garden and playground safe.', { skin: 2, hair: 0, style: 'short', bg: 'sun' }]
  ].map((s, i) => ({ id: i + 1, name: s[0], designation: s[1], qualification: s[2], experience: s[3], department: s[4], bio: s[5], avatar: s[6], photo: '', published: i < 8, createdAt: stamp(-300 + i) }))

  const galleryCategories = ['Classroom Activities', 'Outdoor Activities', 'Sports Day', 'Concerts', 'Celebrations', 'Educational Activities', 'Art and Craft', 'Special Events']
    .map((name, i) => ({ id: i + 1, name }))
  const gallery = [
    ['Colour everywhere', 'paint-girl', 7], ['Up the big slide', 'playground', 2], ['Reading by the window', 'reading-girl', 1], ['Catch!', 'hero-jump', 3],
    ['A table full of ideas', 'craft-table', 7], ['Boots on, rain or shine', 'rain-boots', 2], ['Festival costumes', 'class-group', 4], ['Letters you can hold', 'letters-table', 6],
    ['Balloon ceiling', 'balloons', 5], ['Best friends', 'friends', 8], ['First seedlings', 'seedlings', 6], ['Sprinkler dash', 'sprinkler', 3],
    ['Everyone draws', 'drawing-class', 1], ['Bricks, bricks, bricks', 'bricks', 1], ['Off on an outing', 'backpacks', 8], ['Snap!', 'camera-play', 1],
    ['Paint day', 'finger-paint', 7], ['Hero day', 'dress-up', 5], ['Word blocks', 'wood-blocks', 6], ['Leaf collection', 'leaves', 2],
    ['Music corner', 'piano', 4], ['One more on top', 'stacking', 6], ['Hide and seek', 'hide-seek', 2], ['Super strong', 'strong-boy', 3]
  ].map((g, i) => ({ id: i + 1, title: g[0], type: 'image', image: `/images/${g[1]}`, videoUrl: '', categoryId: g[2], consentConfirmed: true, published: true, createdAt: stamp(-3 * i - 1) }))
  ;[
    ['A week in the art studio', 'finger-paint', 'art-week', 7], ['Outside all day', 'hero-jump', 'outdoor-day', 2], ['Learning through play', 'letters-table', 'learning-play', 6]
  ].forEach((v, i) => gallery.push({ id: 25 + i, title: v[0], type: 'video', image: `/images/${v[1]}`, videoUrl: `/videos/${v[2]}.mp4`, categoryId: v[3], consentConfirmed: true, published: true, createdAt: stamp(-5 - i) }))

  const testimonials = [
    ['Ishara M.', 'Sunny Bunnies', 5, 'Our son used to hold on to my leg at every drop-off. By week three he was waving me away from the gate.', 'Approved'],
    ['Rashid A.', 'Rainbow Room', 5, 'The teachers notice everything. They spotted that our daughter loves patterns and built a whole week around it.', 'Approved'],
    ['Nimali S.', 'Little Ducklings', 5, 'I get honest answers, not just nice ones. That matters when you leave a two-year-old with someone.', 'Approved'],
    ['Daniel P.', 'Bright Stars', 4, 'She started school already able to write her name, but what I value more is that she asks for help kindly.', 'Approved'],
    ['Shalini K.', 'Busy Bees', 5, 'The garden is magic. He now eats spinach, provided he grew it.', 'Approved'],
    ['Amaya R.', '', 4, 'Lovely open morning. We felt welcome from the first minute.', 'Pending'],
    ['Test entry', '', 1, 'asdf asdf', 'Rejected']
  ].map((t, i) => ({ id: i + 1, parentName: t[0], childClass: t[1], classConsent: !!t[1], rating: t[2], review: t[3], status: t[4], photo: '', createdAt: stamp(-12 * i - 3) }))

  const firstNames = ['Aarav', 'Maya', 'Senuri', 'Dinuk', 'Zara', 'Kavya', 'Yusuf', 'Amelia', 'Nethmi', 'Rayan', 'Hiruni', 'Leo', 'Ayesha', 'Sahan', 'Tara', 'Vihan', 'Ela', 'Imran', 'Sanuli', 'Noah']
  const lastNames = ['Perera', 'Fernando', 'Nizam', 'Silva', 'Raman', 'Joseph', 'Kumar', 'Hassan', 'Bandara', 'Dias', 'Cooray', 'Rizwan']
  const guardianNames = ['Ruwani', 'Suresh', 'Farah', 'Chamara', 'Meena', 'Mark', 'Lakshmi', 'Omar', 'Sanduni', 'Peter', 'Nadia', 'Amal']

  const parents = Array.from({ length: 18 }, (_, i) => {
    const last = lastNames[i % 12]
    const first = i === 0 ? 'Ruwani' : guardianNames[(i * 5) % 12]
    return {
      id: i + 1, name: `${first} ${last}`, email: i === 0 ? 'parent@srs.example' : `${first}.${last}${i}@mail.example`.toLowerCase(),
      phone: `+94 77 000 ${String(1000 + i * 37)}`, address: `${10 + i} Sample Lane, Colombo`, relationship: i % 3 === 1 ? 'Father' : 'Mother',
      photoConsent: i % 4 !== 3, status: i % 9 === 8 ? 'Inactive' : 'Active', createdAt: stamp(-8 * i - 4)
    }
  })

  const students = Array.from({ length: 24 }, (_, i) => {
    const parent = parents[i % 18]
    const cls = classes[(i * 5 + 1) % 6]
    return {
      id: i + 1, name: `${firstNames[(i * 7 + 1) % 20]} ${parent.name.split(' ')[1]}`, dateOfBirth: iso(now - (900 + (i * 97) % 1100) * DAY), gender: i % 2 ? 'Boy' : 'Girl',
      classId: cls.id, parentId: parent.id, enrolledOn: day(-300 + i * 9), medicalNotes: i % 6 === 0 ? 'Mild peanut allergy' : '', emergencyContact: `+94 77 000 ${2000 + i * 11}`,
      status: i % 11 === 10 ? 'Withdrawn' : 'Active', createdAt: stamp(-300 + i * 9)
    }
  })

  const statuses = ['Pending', 'Pending', 'Under Review', 'Approved', 'Approved', 'Waitlisted', 'Rejected']
  const admissions = Array.from({ length: 42 }, (_, i) => {
    const ago = i < 2 ? i : Math.round(i * 3.9 + (i % 4) * 2)
    const last = i === 0 ? 'Perera' : lastNames[(i * 5) % 12]
    const guardian = i === 0 ? 'Ruwani' : guardianNames[(i * 7) % 12]
    const status = i === 0 ? 'Under Review' : i === 1 ? 'Pending' : statuses[(i * 3 + 1) % 7]
    const timeline = [{ status: 'Pending', at: stamp(-ago - 1), note: 'Application received' }]
    if (status !== 'Pending') timeline.push({ status: 'Under Review', at: stamp(-ago), note: 'Documents are being checked' })
    if (!['Pending', 'Under Review'].includes(status)) timeline.push({ status, at: stamp(-Math.max(0, ago - 3)), note: 'Decision recorded' })
    return {
      id: i + 1, reference: `SRS-${year}-${(48213 + i * 7919) % 90000 + 10000}`, childName: `${firstNames[(i * 3) % 20]} ${last}`, dateOfBirth: iso(now - (850 + (i * 71) % 1200) * DAY), gender: i % 2 ? 'Boy' : 'Girl',
      programId: (i % 4) + 1, startDate: `${year + 1}-01-06`, previousSchool: i % 5 === 0 ? 'Sample Playgroup' : '',
      guardianName: `${guardian} ${last}`, relationship: i % 3 === 1 ? 'Father' : 'Mother', email: i === 0 ? 'parent@srs.example' : `${guardian}.${last}${i}@mail.example`.toLowerCase(),
      phone: `+94 77 000 ${3000 + i * 13}`, address: `${20 + i} Sample Avenue, Colombo`, emergencyName: `${guardianNames[(i + 3) % 12]} ${last}`, emergencyPhone: `+94 77 000 ${5000 + i * 17}`, emergencyRelationship: 'Aunt',
      allergies: i % 6 === 0 ? 'Peanuts' : '', medicalNotes: i % 8 === 0 ? 'Carries an inhaler' : '', documents: [{ name: 'birth-certificate.pdf', size: 214000 }, { name: 'immunisation-card.pdf', size: 180000 }],
      photoConsent: i % 3 !== 0, parentId: i === 0 ? 1 : null, status, timeline, adminNote: '', studentId: null, createdAt: stamp(-ago - 1)
    }
  })

  const messages = [
    ['Harini Cooray', 'Visiting next week', 'Could we visit on a weekday morning with our three-year-old?', 'New', 0], ['Imthiaz Hassan', 'Nut allergy', 'How do you manage snacks for children with a nut allergy?', 'New', -1],
    ['Peter Dias', 'School transport', 'Is there a van service from the northern suburbs?', 'Read', -3], ['Malini Bandara', 'Half-day places', 'Do you offer half days for kindergarten?', 'Replied', -6],
    ['Farah Nizam', 'Joining mid-term', 'We are moving in March. Can our daughter join mid-term?', 'Read', -9], ['Amal Joseph', 'Teaching role', 'Are you hiring assistant teachers this year?', 'Replied', -15]
  ].map((m, i) => ({ id: i + 1, name: m[0], email: `${m[0].replace(' ', '.').toLowerCase()}@mail.example`, phone: `+94 77 000 ${7000 + i}`, subject: m[1], message: m[2], status: m[3], reply: m[3] === 'Replied' ? 'Thank you for writing to us. We have sent the details to your email.' : '', parentId: null, createdAt: stamp(m[4], 8) }))

  const notifications = [
    ['Application under review', 'We have received your documents and will reply within five working days.', 'Admission', 1, 0], ['Sports Day is coming up', 'Please send a hat and a water bottle on the day.', 'Event', null, -1],
    ['Photo consent reminder', 'Check your photo permission in My account.', 'General', null, -4], ['New photos in the gallery', 'Paint day photos are now online.', 'Gallery', null, -7]
  ].map((n, i) => ({ id: i + 1, title: n[0], body: n[1], type: n[2], parentId: n[3], readBy: i > 2 ? [1] : [], createdAt: stamp(n[4], 7) }))

  const updates = [
    ['We planted beans today', 'The class measured the soil with their hands and named every pot.', 'sprout-pots', 0], ['Tower challenge', 'Teams of three built towers and counted the blocks together.', 'stacking', -1],
    ['Letter sounds: S, A, T', 'We found things around the room that start with each sound.', 'letters-table', -3], ['Free painting', 'Lots of purple this week. Aprons are in the wash.', 'finger-paint', -6]
  ].map((u, i) => ({ id: i + 1, title: u[0], body: u[1], image: `/images/${u[2]}`, date: day(u[3]), createdAt: stamp(u[3], 12) }))

  // Demo sign-ins only. Real accounts and hashed passwords live in the database from Phase 2.
  const accounts = [
    ['Ruwani Perera', 'parent@srs.example', 'Parent', 'Parent@123', 1], ['Anjali Perera', 'admin@srs.example', 'Super Admin', 'Admin@123', null],
    ['Office Admissions', 'admissions@srs.example', 'Admissions Officer', 'Admin@123', null], ['Website Editor', 'editor@srs.example', 'Content Editor', 'Admin@123', null]
  ].map((a, i) => ({ id: i + 1, name: a[0], email: a[1], role: a[2], password: a[3], parentId: a[4], status: 'Active', createdAt: stamp(-320 + i) }))

  return { settings, content, programs, classes, activities, events, announcements, staff, galleryCategories, gallery, testimonials, parents, students, admissions, messages, notifications, updates, accounts }
}
