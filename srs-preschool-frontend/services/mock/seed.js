/**
 * SAMPLE DATA for Phase 1.
 * Every name, number, address and quote here is invented for demonstration and is editable
 * from the admin dashboard. Phase 4 replaces this file with the ASP.NET Core API.
 */
const DAY = 86400000
const iso = ms => new Date(ms).toISOString().slice(0, 10)

import { addDays, isWeekend, weekStart } from '../../utils/schoolTime.js'

const SRI_LANKA = 5.5 * 3600000

export function buildSeed(now = Date.now()) {
  const day = offset => iso(now + SRI_LANKA + offset * DAY)
  /** The same day, moved to Monday when it falls on a weekend. */
  const schoolDay = (offset) => { let date = day(offset); while (isWeekend(date)) date = addDays(date, 1); return date }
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
    hoursWeekday: 'Monday to Friday, 8.30 am – 11.30 am',
    schoolStart: '08:30',
    schoolEnd: '11:30',
    medium: 'Sinhala medium',
    hoursWeekend: 'Closed on Saturday and Sunday.',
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
    introText: 'SRS Preschool is a warm, well-organised place for young children, taught in the Sinhala medium. Two small groups, four familiar teachers and plenty of play help each child settle in, make friends and get curious about the world.',
    story: 'SRS Preschool began with a simple idea: young children learn best when they feel at home. What started as a single bright room with a sandpit has become a preschool with two happy classes and four teachers who know every child by name.',
    vision: 'A community where every child starts school confident, kind and in love with learning.',
    mission: 'To give each child a safe, joyful and stretching early education, in close partnership with their family.',
    philosophy: 'Play is how young children think. We plan each week around children’s questions, then add the language, number and motor skills they are ready for. Teachers observe first, then teach.',
    environment: 'Our rooms are calm, light and arranged at child height, so children can choose, use and tidy away materials by themselves. There is space to play outside every day.',
    development: 'We follow five areas of growth: language, thinking, movement, creativity, and social and emotional skills. Children learn in Sinhala and practise English every day on the workbench.',
    principalName: 'Mrs. Dilani Fernando',
    principalMessage: 'Choosing a preschool is an act of trust. When you visit, look at the children: are they busy, are they listened to, are they happy to be here? That is the standard we hold ourselves to every day. My door is open each morning, and I would love to meet your family.',
    stats: ['4 | caring teachers', '2 | groups, Baby Class and Upper Class', '3 | hours of learning every morning', '1 | workbench for every child'],
    reasons: ['Four teachers who know your child | Small groups with the same faces each day, so nothing gets missed.', 'Learning in Sinhala | Children feel at home in their own language, and practise English through play.', 'A workbench for every day | Daily tasks, words, stories and drawing, made by our own teachers.', 'You stay in the picture | See attendance, daily updates and the calendar in your parent portal.'],
    growth: ['Feel at home | A familiar teacher, a gentle settling-in plan and a calm routine come first.', 'Get curious | Children choose, touch, ask and test. We follow the question.', 'Practise together | Small groups build language, number sense and friendship through play.', 'Shine on their own | Children share their work, help others and walk into school with confidence.'],
    safety: ['Secure entry | A closed gate, a visitor log and named pick-up cards.', 'First aid | A teacher with first-aid training is present every morning.', 'Allergy plans | Each child’s plan is known by all four teachers.', 'Familiar faces | The same teachers are with your child every day.', 'Clean spaces | Toys and surfaces are cleaned daily.', 'Photo consent | We only publish photos of children when a parent has agreed.'],
    steps: ['Apply online | Fill in one form. It takes about ten minutes and needs no login.', 'Visit us | See the classrooms and meet the teacher.', 'Hear from us | We tell you our answer. You can also check it online at any time.', 'Get your login | When your child has a place, the teacher adds your child and gives you a login.'],
    requirements: ['Child is between 2 and 6 years old on the start date', 'Copy of the birth certificate', 'Immunisation record', 'Contact details for a parent or guardian', 'One emergency contact who is not a parent', 'Details of allergies or medical needs, if any'],
    faqs: ['How do I get a login? | The teacher or the school office creates it and gives it to you. When you sign in, you see your own child or children.', 'How do we pay? | All payments are made in person at the preschool. This website never asks for money or card details.', 'Which language do you teach in? | Sinhala. Children also practise English every day.', 'What are the hours? | 8.30 am to 11.30 am, Monday to Friday.', 'Can we start in the middle of a term? | Yes, if there is a place in the right class.', 'What does Waitlisted mean? | The class is full right now. We will contact you in order as soon as a place opens.', 'How do you protect our information? | Only school staff can open your application. The online tracker never shows medical or contact details.'],
    values: ['Kindness | We speak gently and help first.', 'Curiosity | Every question deserves time.', 'Courage | Trying counts more than getting it right.', 'Respect | For people, for nature and for turns.', 'Joy | If nobody has laughed yet, we are not done.'],
    day: ['8.30 | Good morning circle | Shoes off, hugs done, hello song. Children choose how they want to be greeted: a wave, a high five or a dance.', '9.00 | Choose and explore | Blocks, letters and puzzles. Teachers join in, ask questions and note what each child is working on.', '9.40 | English through play | Picture cards, songs and small games on the workbench turn new English words into old friends.', '10.10 | Snack and stories | A healthy snack, water and a story on the mat.', '10.40 | Outside to play | Running, jumping, digging and watering the plants.', '11.10 | Make something, then home | Paint, clay or paper. At 11.30 we share one good moment from the day with you at the gate.']
  }

  const facilities = ['Play area', 'Reading corner', 'Art table', 'Garden beds', 'Child-height washrooms']
  const programs = [
    ['baby-class', 'Baby Class', '3 – 4 years', 'blush', 'toddler-toys', 'A gentle first step away from home, built on routine, songs and play.', ['Settle happily into a group', 'Share needs in words, in Sinhala', 'Say first English words', 'Build hand strength and balance'], ['Water and sand play', 'Songs and rhymes', 'Colouring', 'First English words'], 'Monday to Friday, 8.30 – 11.30 am, in the Sinhala medium.', 'Open'],
    ['upper-class', 'Upper Class', '4 – 5 years', 'sky', 'drawing-class', 'The year before school: first letters, numbers and the confidence to try hard things.', ['Recognise Sinhala letters and write their name', 'Count and use numbers to 20', 'Use everyday English words', 'Work on a small project as a team'], ['Letter tracing', 'Counting games', 'English practice', 'Stories and show-and-tell'], 'Monday to Friday, 8.30 – 11.30 am, in the Sinhala medium.', 'Limited']
  ].map((p, i) => ({
    id: i + 1, slug: p[0], title: p[1], ageGroup: p[2], color: p[3], image: `/images/${p[4]}`, description: p[5],
    objectives: p[6], activities: p[7], classInfo: p[8], admission: p[9], facilities, published: true, order: i + 1, createdAt: stamp(-200 + i)
  }))

  const classes = [['Baby Class', 1, 1, 20, 'Room 1'], ['Upper Class', 2, 3, 24, 'Room 2']]
    .map((c, i) => ({ id: i + 1, name: c[0], programId: c[1], teacherId: c[2], capacity: c[3], room: c[4], schedule: '8.30 – 11.30 am', published: true, createdAt: stamp(-180) }))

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
    ['Open Morning for New Families', 9, '09:00', '11:30', 'All classrooms', 'apple-desk', 'School visit', 'Meet the teachers, see the classrooms and let your child play while you ask us anything.'],
    ['Little Artists Exhibition', 18, '10:00', '12:00', 'Art studio', 'watercolour', 'Exhibition', 'Paintings, prints and clay from every class. Each child will guide their family around their own work.'],
    ['Annual Sports Day', 31, '08:30', '12:30', 'School playground', 'sprinkler', 'Sports', 'Bean-bag relays, the parents’ race and a medal for every child. Hats and water bottles, please.'],
    ['Storybook Dress-Up Day', 44, '08:30', '11:30', 'All classrooms', 'dress-up', 'Special activity', 'Come as a favourite character. Homemade costumes are the best kind.'],
    ['Parent Workshop: Talking Through Tantrums', 52, '16:00', '17:15', 'Main hall', 'friends-letters', 'Workshop', 'A relaxed session on helping small children with big feelings. Children are welcome to play next door.'],
    ['Garden Harvest Picnic', -16, '09:30', '11:30', 'Kitchen garden', 'sprout-pots', 'Celebration', 'We picked, washed and shared the vegetables the children planted at the start of term.'],
    ['Autumn Nature Walk', -34, '09:00', '11:00', 'Neighbourhood park', 'leaves', 'Outing', 'Leaf collecting, bark rubbing and a very long conversation about one snail.'],
    ['Balloon Day Concert', -58, '10:00', '11:30', 'Main hall', 'balloons', 'Concert', 'Six songs, three dances and a standing ovation from the grandparents.'],
    ['First Day Welcome Party', -95, '08:30', '10:30', 'School playground', 'friends', 'Celebration', 'New and returning children met their teachers and planted a friendship tree.']
  ].map((e, i) => ({
    id: i + 1, slug: e[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title: e[0], date: schoolDay(e[1]), startTime: e[2], endTime: e[3],
    location: e[4], image: `/images/${e[5]}`, category: e[6], description: e[7], published: true, createdAt: stamp(e[1] - 40)
  }))

  const announcements = [
    [`Applications open for ${intake}`, -2, 'Important', 'Applications for the next intake are now open. Call or visit us to join. Families with a child already at SRS have priority until the end of the month.', true],
    ['Holiday notice: school closed', 4, 'Holiday', 'The preschool will be closed for the public holiday. Classes return to normal the next working day.', true],
    ['New pick-up gate', -6, 'General', 'Pick-up at 11.30 now uses the garden gate. Please bring your collection card.', false],
    ['Sun hats, please', -12, 'General', 'It is getting warm outside. Send a named sun hat and a water bottle every day.', false],
    ['Class photo permissions', -20, 'Important', 'Please confirm your photo consent choice in the parent portal. We only publish photos where a parent has agreed.', true]
  ].map((a, i) => ({ id: i + 1, title: a[0], date: day(a[1]), category: a[2], body: a[3], pinned: a[4], published: true, createdAt: stamp(Math.min(a[1], 0)) }))

  const staff = [
    ['Mrs. Dilani Fernando', 'Head Teacher, Baby Class', 'Diploma in Early Childhood Education', 14, 'Calm, patient and the keeper of the best lullabies in the building.', { skin: 2, hair: 0, style: 'bun', bg: 'blush' }],
    ['Ms. Nadeesha Kumari', 'Teacher, Baby Class', 'Certificate in Preschool Education', 6, 'Turns cardboard boxes into castles before snack time.', { skin: 1, hair: 1, style: 'long', bg: 'mint' }],
    ['Mrs. Priyanka Silva', 'Teacher, Upper Class', 'Diploma in Preschool Education', 9, 'Helps children go from first letters to first stories.', { skin: 3, hair: 0, style: 'long', bg: 'sun' }],
    ['Ms. Sanduni Perera', 'English and Activities Teacher', 'Diploma in English', 5, 'Has a song for tidying up, washing hands and lost shoes.', { skin: 2, hair: 0, style: 'curly', bg: 'sky' }]
  ].map((s, i) => ({ id: i + 1, name: s[0], designation: s[1], qualification: s[2], experience: s[3], department: 'Teaching', bio: s[4], avatar: s[5], photo: '', published: true, createdAt: stamp(-300 + i) }))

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
    ['Ishara M.', 'Baby Class', 5, 'Our son used to hold on to my leg at every drop-off. By week three he was waving me away from the gate.', 'Approved'],
    ['Rashid A.', 'Upper Class', 5, 'The teachers notice everything. They spotted that our daughter loves patterns and built a whole week around it.', 'Approved'],
    ['Nimali S.', 'Baby Class', 5, 'I get honest answers, not just nice ones. That matters when you leave a two-year-old with someone.', 'Approved'],
    ['Daniel P.', 'Upper Class', 4, 'She started school already able to write her name, but what I value more is that she asks for help kindly.', 'Approved'],
    ['Shalini K.', 'Baby Class', 5, 'The garden is magic. He now eats spinach, provided he grew it.', 'Approved'],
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

  // A parent who has just been given a login and whose child the teacher has not added yet.
  parents.push({ id: 19, name: 'Kasun Jayasuriya', email: 'newparent@srs.example', phone: '+94 77 000 9000', address: '', relationship: 'Father', photoConsent: false, status: 'Active', createdAt: stamp(0, 2) })

  const students = Array.from({ length: 24 }, (_, i) => {
    const parent = parents[i % 18]
    const cls = classes[(i + Math.floor(i / 18)) % 2]
    return {
      id: i + 1, name: `${firstNames[(i * 7 + 1) % 20]} ${parent.name.split(' ')[1]}`, dateOfBirth: iso(now - (1150 + (i * 97) % 650) * DAY), gender: i % 2 ? 'Boy' : 'Girl',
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
      id: i + 1, reference: `SRS-${year}-${(48213 + i * 7919) % 90000 + 10000}`, childName: `${firstNames[(i * 3) % 20]} ${last}`, dateOfBirth: iso(now - (1150 + (i * 71) % 650) * DAY), gender: i % 2 ? 'Boy' : 'Girl',
      programId: (i % 2) + 1, startDate: `${year + 1}-01-06`, previousSchool: i % 5 === 0 ? 'Sample Playgroup' : '',
      guardianName: `${guardian} ${last}`, relationship: i % 3 === 1 ? 'Father' : 'Mother', email: i === 0 ? 'parent@srs.example' : `${guardian}.${last}${i}@mail.example`.toLowerCase(),
      phone: `+94 77 000 ${3000 + i * 13}`, address: `${20 + i} Sample Avenue, Colombo`, emergencyName: `${guardianNames[(i + 3) % 12]} ${last}`, emergencyPhone: `+94 77 000 ${5000 + i * 17}`, emergencyRelationship: 'Aunt',
      allergies: i % 6 === 0 ? 'Peanuts' : '', medicalNotes: i % 8 === 0 ? 'Carries an inhaler' : '', documents: [{ name: 'birth-certificate.pdf', size: 214000 }, { name: 'immunisation-card.pdf', size: 180000 }],
      photoConsent: i % 3 !== 0, parentId: i === 0 ? 1 : null, status, timeline, adminNote: '', studentId: null, createdAt: stamp(-ago - 1)
    }
  })

  const messages = [
    ['Harini Cooray', 'Visiting next week', 'Could we visit on a weekday morning with our three-year-old?', 'New', 0], ['Imthiaz Hassan', 'Nut allergy', 'How do you manage snacks for children with a nut allergy?', 'New', -1],
    ['Peter Dias', 'School transport', 'Is there a van service from our area?', 'Read', -3], ['Malini Bandara', 'Home time', 'What time do children go home?', 'Replied', -6],
    ['Farah Nizam', 'Joining mid-term', 'We are moving in March. Can our daughter join mid-term?', 'Read', -9], ['Amal Joseph', 'Teaching role', 'Are you hiring assistant teachers this year?', 'Replied', -15]
  ].map((m, i) => ({ id: i + 1, name: m[0], email: `${m[0].replace(' ', '.').toLowerCase()}@mail.example`, phone: `+94 77 000 ${7000 + i}`, subject: m[1], message: m[2], status: m[3], reply: m[3] === 'Replied' ? 'Thank you for writing to us. We have sent the details to your email.' : '', parentId: null, createdAt: stamp(m[4], 8) }))

  const notifications = [
    ['Application under review', 'We have received your documents and will reply within five working days.', 'Admission', 1, 0], ['Sports Day is coming up', 'Please send a hat and a water bottle on the day.', 'Event', null, -1],
    ['Photo consent reminder', 'Check your photo permission in My account.', 'General', null, -4], ['New photos in the gallery', 'Paint day photos are now online.', 'Gallery', null, -7]
  ].map((n, i) => ({ id: i + 1, title: n[0], body: n[1], type: n[2], parentId: n[3], readBy: i > 2 ? [1] : [], createdAt: stamp(n[4], 7) }))

  const updates = [
    ['We planted beans today', 'The class measured the soil with their hands and named every pot.', 'sprout-pots', 0], ['Tower challenge', 'Teams of three built towers and counted the blocks together.', 'stacking', -1],
    ['Letter sounds: S, A, T', 'We found things around the room that start with each sound.', 'letters-table', -3], ['Free painting', 'Lots of purple this week. Aprons are in the wash.', 'finger-paint', -6]
  ].map((u, i) => ({ id: i + 1, title: u[0], body: u[1], image: `/images/${u[2]}`, classId: [0, 2, 2, 1][i], date: day(u[3]), createdAt: stamp(u[3], 12) }))

  // ---- Workbench: what children do. classId 0 means both classes.
  const wordSets = [
    ['Animals', 'සතුන්', 'mint', 0, ['cat | පූසා | 🐱', 'dog | බල්ලා | 🐶', 'elephant | අලියා | 🐘', 'fish | මාළුවා | 🐟', 'bird | කුරුල්ලා | 🐦', 'rabbit | හාවා | 🐰', 'cow | එළදෙන | 🐮', 'butterfly | සමනලයා | 🦋']],
    ['Fruit', 'පලතුරු', 'sun', 0, ['apple | ඇපල් | 🍎', 'banana | කෙසෙල් | 🍌', 'mango | අඹ | 🥭', 'orange | දොඩම් | 🍊', 'grapes | මිදි | 🍇', 'pineapple | අන්නාසි | 🍍']],
    ['Colours', 'පාට', 'blush', 0, ['red | රතු | 🔴', 'blue | නිල් | 🔵', 'yellow | කහ | 🟡', 'green | කොළ | 🟢', 'black | කළු | ⚫', 'white | සුදු | ⚪']],
    ['My family', 'මගේ පවුල', 'lav', 0, ['mother | අම්මා | 👩', 'father | තාත්තා | 👨', 'baby | බබා | 👶', 'grandmother | ආච්චි | 👵', 'grandfather | සීයා | 👴']],
    ['At preschool', 'පෙර පාසලේදී', 'sky', 2, ['book | පොත | 📘', 'pencil | පැන්සල | ✏️', 'bag | බෑගය | 🎒', 'chair | පුටුව | 🪑', 'ball | බෝලය | ⚽', 'clock | ඔරලෝසුව | ⏰']],
    ['Numbers', 'ඉලක්කම්', 'mint', 2, ['one | එක | 1️⃣', 'two | දෙක | 2️⃣', 'three | තුන | 3️⃣', 'four | හතර | 4️⃣', 'five | පහ | 5️⃣', 'six | හය | 6️⃣']]
  ].map((w, i) => ({ id: i + 1, title: w[0], titleSi: w[1], color: w[2], classId: w[3], words: w[4], published: true, order: i + 1, createdAt: stamp(-30 + i) }))

  const playActivities = [
    ['Colour the butterfly', 'සමනලයා පාට කරමු', 'Colouring', 'lav', 0, [], '/colouring/butterfly.svg', ''],
    ['Colour the fish', 'මාළුවා පාට කරමු', 'Colouring', 'sky', 0, [], '/colouring/fish.svg', ''],
    ['Free drawing', 'කැමති දෙයක් අඳිමු', 'Drawing', 'blush', 0, [], '', ''],
    ['Trace Sinhala letters', 'අකුරු ලියමු', 'Tracing', 'mint', 2, ['අ', 'ආ', 'ඉ', 'උ', 'ක', 'ග', 'ට', 'ප'], '', ''],
    ['Trace ABC', 'ඉංග්‍රීසි අකුරු ලියමු', 'Tracing', 'sun', 0, ['A', 'B', 'C', 'D', 'E', 'F'], '', ''],
    ['Count with me', 'ගණන් කරමු', 'Counting', 'sun', 0, ['🍎', '🐟', '⭐', '🌸', '🚗'], '', ''],
    ['The little seed', 'පුංචි බීජය', 'Story', 'mint', 0, ['A little seed slept in the soil. | පුංචි බීජයක් පස යට නිදාගෙන හිටියා. | 🌰', 'The rain said, wake up! | වැස්ස කිව්වා, නැගිටින්න! | 🌧️', 'The sun gave a warm hug. | හිරු උණුසුම දුන්නා. | ☀️', 'A small green leaf looked out. | පුංචි කොළ පාට කොළයක් මතු වුණා. | 🌱', 'Now it is a happy flower. | දැන් ඒක සතුටු මලක්. | 🌻'], '', ''],
    ['A day outside', 'එළිමහනේ දවසක්', 'Video', 'sky', 0, [], '/images/hero-jump', '/videos/outdoor-day.mp4']
  ].map((p, i) => ({ id: i + 1, title: p[0], titleSi: p[1], type: p[2], color: p[3], classId: p[4], items: p[5], image: p[6], videoUrl: p[7], published: true, order: i + 1, createdAt: stamp(-30 + i) }))

  const tasks = [
    [0, 0, 'Learn 3 animal words', 'සතුන්ගේ නම් 3ක් ඉගෙන ගමු', 'word-1'], [0, 0, 'Colour the butterfly', 'සමනලයා පාට කරමු', 'play-1'], [0, 1, 'Say good morning to a friend', 'යාළුවෙකුට සුබ උදෑසනක් කියමු', ''],
    [0, 2, 'Trace four Sinhala letters', 'අකුරු හතරක් ලියමු', 'play-4'], [0, 0, 'Water a plant', 'පැළයකට වතුර දමමු', ''],
    [1, 0, 'Count to five', 'පහට ගණන් කරමු', 'play-6'], [1, 0, 'Read The little seed', 'පුංචි බීජය කියවමු', 'play-7'], [-1, 0, 'Learn the fruit names', 'පලතුරු නම් ඉගෙන ගමු', 'word-2'], [-1, 0, 'Draw your family', 'පවුලේ අය අඳිමු', 'play-3']
  ].map((k, i) => ({ id: i + 1, date: day(k[0]), classId: k[1], title: k[2], titleSi: k[3], link: k[4], published: true, createdAt: stamp(k[0] - 1) }))

  const calendar = [
    [4, 'Public holiday, no school', 'Holiday', 0], [2, 'Bring one fallen leaf', 'Reminder', 1], [7, 'English song practice', 'Class activity', 0], [12, 'Parent meeting, 11.30 am', 'Meeting', 2], [-3, 'Clay day', 'Class activity', 1], [16, 'Drawing day', 'Class activity', 2]
  ].map((c, i) => ({ id: i + 1, date: schoolDay(c[0]), title: c[1], type: c[2], classId: c[3], note: '', published: true, createdAt: stamp(-10) }))

  // ---- Records teachers enter for each child
  const active = students.filter(s => s.status === 'Active')
  const attendance = []
  for (let offset = -28; offset < 0; offset++) {
    if (isWeekend(day(offset))) continue
    active.forEach((s) => { const n = Math.floor(Math.abs(Math.sin(s.id * 12.9 + offset * 78.2)) * 23); attendance.push({ id: attendance.length + 1, date: day(offset), classId: s.classId, studentId: s.id, status: n === 3 || n === 11 ? 'Absent' : n === 7 ? 'Late' : 'Present', note: '' }) })
  }
  const investments = []
  for (let week = 6; week > 0; week--) {
    active.forEach((s) => { const n = (s.id + week * 3) % 7; if (n) investments.push({ id: investments.length + 1, studentId: s.id, classId: s.classId, week: addDays(weekStart(day(0)), -7 * week), amount: 50 + n * 25, note: '' }) })
  }
  const taskProgress = active.slice(1, 9).map((s, i) => ({ id: i + 1, taskId: i % 2 ? 1 : 5, studentId: s.id, createdAt: stamp(0, 3) }))

  // ---- Home page sections. The ready-made ones (builtin) can be renamed, moved and hidden, but not deleted.
  const ready = [
    ['classes', 'Two happy classes', '8.30 to 11.30 every weekday morning, in Sinhala, with English practice every day.'], ['calendar', 'School calendar', 'Holidays, special events and news from the teachers.'],
    ['workbench', 'A workbench for little hands', 'Our teachers put new things on the bench every day. Children learn, practise English and play, at preschool or at home.'], ['day', 'A day at SRS', 'Pick a time to see what your child might be doing.'],
    ['gallery', 'Little moments, big smiles', ''], ['teachers', 'Meet the people your child will love', 'Qualified, patient and very good at finding lost shoes.'], ['apply', 'Come and see a morning at SRS', ''], ['find', 'Find us', '']
  ].map(([builtin, title, text]) => ({ builtin, title, text, kind: 'Ready-made', showOn: 'Main home page' }))
  const blankSection = { builtin: '', classId: 0, items: [], image: '', categoryId: 0, playType: 'All types', videoUrl: '', color: 'sky', buttonPage: 'none', buttonLabel: '', buttonUrl: '', published: true }
  const sections = [
    ...ready,
    { title: 'Try this at home', text: 'Three small ideas for this week.', kind: 'Cards', showOn: 'Parents’ home', color: 'mint', items: ['Count the spoons | Set the table together and count aloud | 🥄', 'Name five colours | Look out of the window and say them in English | 🌈', 'Read one story | Let your child turn the pages | 📖'] },
    { title: 'Our little garden', text: 'The children planted beans and water them every morning. Come and see how tall they are.', kind: 'Picture and text', showOn: 'Both', color: 'sun', image: '/images/sprout-pots', published: false }
  ].map((s, i) => ({ ...blankSection, ...s, id: i + 1, order: i + 1, createdAt: stamp(-20 + i) }))

  // Demo sign-ins only. Real accounts and hashed passwords live in the database from Phase 2.
  const accounts = [
    ['Ruwani Perera', 'parent@srs.example', 'Parent', 'Parent@123', 1], ['Kasun Jayasuriya', 'newparent@srs.example', 'Parent', 'Parent@123', 19], ['School Admin', 'admin@srs.example', 'Super Admin', 'Admin@123', null],
    ['Dilani Fernando', 'teacher@srs.example', 'Teacher', 'Teacher@123', null], ['Office Admissions', 'admissions@srs.example', 'Admissions Officer', 'Admin@123', null], ['Website Editor', 'editor@srs.example', 'Content Editor', 'Admin@123', null]
  ].map((a, i) => ({ id: i + 1, name: a[0], email: a[1], role: a[2], password: a[3], parentId: a[4], status: 'Active', createdAt: stamp(-320 + i) }))

  return { settings, content, programs, classes, activities, events, announcements, staff, galleryCategories, gallery, testimonials, parents, students, admissions, messages, notifications, updates, sections, accounts, wordSets, playActivities, tasks, calendar, attendance, investments, taskProgress }
}
