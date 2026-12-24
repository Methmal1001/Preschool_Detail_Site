/**
 * Describes every admin module: menu entry, who may open it, table columns, filters and form fields.
 * <AdminResource> turns the CRUD entries into complete screens.
 */
import { slugify } from './format.js'
import { splitLines, toWords } from './lines.js'
import { required, email, phone, webUrl, strongPassword } from './rules.js'

const ADMISSIONS = 'Admissions Officer'
const EDITOR = 'Content Editor'
const TEACHER = 'Teacher'
export const ADMIN_ROLES = ['Super Admin', TEACHER, ADMISSIONS, EDITOR]
export const BOTH = { value: 0, label: 'Both classes' }
export const PLAY_TYPES = ['Colouring', 'Drawing', 'Tracing', 'Counting', 'Story', 'Video']
export const SECTION_KINDS = ['Cards', 'Picture and text', 'Photos', 'Video', 'Play activities', 'Notice']
export const SECTION_PLACES = ['Main home page', 'Parents’ home', 'Both']
/** Pages a section button can open. */
export const SECTION_PAGES = [['none', 'No button'], ['/workbench', 'Open the workbench'], ['/admissions/apply', 'Apply now'], ['/programs', 'See our classes'], ['/activities', 'See the activities'], ['/events', 'See the events'], ['/gallery', 'Open the gallery'], ['/contact', 'Contact us'], ['other', 'Another website']].map(([value, label]) => ({ value, label }))
export const CALENDAR_TYPES = ['Class activity', 'Holiday', 'Reminder', 'Meeting']

const publishFilter = { key: 'published', label: 'Visibility', options: [{ value: 'true', label: 'Published' }, { value: 'false', label: 'Draft' }] }
const published = { key: 'published', label: 'Published on the website', type: 'checkbox', default: true }
const COLORS = [['sky', 'Sky blue'], ['sun', 'Yellow'], ['blush', 'Pink'], ['mint', 'Mint green'], ['lav', 'Lavender']].map(([value, label]) => ({ value, label }))
const color = { key: 'color', label: 'Card colour', type: 'select', options: COLORS, default: 'sky', rules: required() }
const classFilter = { key: 'classId', label: 'Class', from: 'classes' }
const classField = { key: 'classId', label: 'Class', type: 'select', from: 'classes', first: BOTH, default: 0 }
const image = (label = 'Image') => ({ key: 'image', label, type: 'image', rules: required('Choose an image.'), wide: true })
const text = (key, label, extra = {}) => ({ key, label, type: 'text', rules: required(), ...extra })

// Ready-made sections only let you change the words, the order and whether they are shown.
const custom = values => !values.builtin
const ofKind = (...kinds) => values => custom(values) && kinds.includes(values.kind)
const withButton = values => custom(values) && values.buttonPage !== 'none'

/** Opens the child form with this parent already chosen. */
export const addChildLink = parent => ({ path: '/admin/students', query: { new: 1, parent: parent.id } })

export const ADMIN_MODULES = {
  dashboard: { label: 'Home', icon: 'House', roles: [TEACHER, ADMISSIONS, EDITOR] },
  announcements: {
    label: 'Announcements', singular: 'announcement', icon: 'Megaphone', group: 'Daily work', roles: [TEACHER, EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true }, { key: 'category', label: 'Type' }, { key: 'date', label: 'Date', type: 'date', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Type', options: ['Important', 'Holiday', 'General'] }, publishFilter],
    fields: [text('title', 'Title', { wide: true }), { key: 'category', label: 'Type', type: 'select', options: ['Important', 'Holiday', 'General'], default: 'General' }, { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'body', label: 'Message', type: 'textarea', rules: required(), wide: true }, { key: 'pinned', label: 'Keep at the top of the list', type: 'checkbox', default: false }, { ...published, label: 'Show to parents and on the website' }]
  },
  attendance: { label: 'Attendance', icon: 'ClipboardCheck', group: 'Daily work', roles: [TEACHER] },
  tasks: {
    label: 'Daily tasks', singular: 'task', icon: 'ListChecks', group: 'Daily work', roles: [TEACHER, EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Task', primary: true, sort: true }, { key: 'date', label: 'Day', type: 'date', sort: true }, { key: 'classId', label: 'Class', type: 'ref', empty: 'Both classes' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [classFilter, publishFilter],
    fields: [text('title', 'Task in English', { placeholder: 'Water a plant' }), { key: 'titleSi', label: 'Task in Sinhala', type: 'text' }, { key: 'date', label: 'Day', type: 'date', rules: required() }, classField, { key: 'link', label: 'Open this when the child taps the task', type: 'select', from: 'workbench', first: { value: 'none', label: 'Nothing, it is done away from the screen' }, default: 'none', wide: true }, { ...published, label: 'Show on the workbench' }],
    open: row => ({ ...row, link: row.link || 'none' }),
    prepare: values => ({ ...values, link: values.link === 'none' ? '' : values.link })
  },
  updates: {
    label: 'Daily updates', singular: 'update', icon: 'Newspaper', group: 'Daily work', roles: [TEACHER, EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true, thumb: true }, { key: 'classId', label: 'Class', type: 'ref', empty: 'Both classes' }, { key: 'date', label: 'Date', type: 'date', sort: true }], filters: [classFilter],
    fields: [text('title', 'Title'), { key: 'date', label: 'Date', type: 'date', rules: required() }, { ...classField, wide: true }, { key: 'body', label: 'What happened today', type: 'textarea', rules: required(), wide: true, hint: 'Seen by parents in their portal.' }, { ...image('Photo'), rules: undefined, hint: 'Optional. Only use photos of children whose parents have agreed.' }]
  },
  calendar: {
    label: 'Calendar', singular: 'calendar entry', icon: 'Calendar', group: 'Daily work', roles: [TEACHER, EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Entry', primary: true, sort: true }, { key: 'date', label: 'Date', type: 'date', sort: true }, { key: 'type', label: 'Type' }, { key: 'classId', label: 'Class', type: 'ref', empty: 'Both classes' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'type', label: 'Type', options: CALENDAR_TYPES }, classFilter],
    fields: [text('title', 'Title', { wide: true }), { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'type', label: 'Type', type: 'select', options: CALENDAR_TYPES, default: 'Class activity' }, { ...classField, wide: true }, { key: 'note', label: 'Note', type: 'textarea', wide: true }, { ...published, label: 'Show to parents' }]
  },
  events: {
    label: 'Special events', singular: 'event', icon: 'PartyPopper', group: 'Daily work', roles: [TEACHER, EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Event', primary: true, sort: true, thumb: true }, { key: 'date', label: 'Date', type: 'date', sort: true }, { key: 'location', label: 'Place' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Type', options: ['School visit', 'Exhibition', 'Sports', 'Special activity', 'Workshop', 'Celebration', 'Outing', 'Concert'] }, publishFilter],
    fields: [text('title', 'Title', { wide: true }), { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'category', label: 'Type', type: 'select', options: ['School visit', 'Exhibition', 'Sports', 'Special activity', 'Workshop', 'Celebration', 'Outing', 'Concert'], rules: required() }, { key: 'startTime', label: 'Starts', type: 'time', rules: required() }, { key: 'endTime', label: 'Ends', type: 'time', rules: (value, form) => value && value <= form.startTime ? 'The end must be after the start.' : '' }, text('location', 'Place', { wide: true }), { key: 'description', label: 'Description', type: 'textarea', rules: required(), wide: true }, image(), published],
    prepare: (values, row) => ({ ...values, slug: row?.slug || `${slugify(values.title)}-${values.date}` })
  },
  investments: { label: 'Weekly investment', icon: 'PiggyBank', group: 'Daily work', roles: [TEACHER] },
  words: {
    label: 'English words', singular: 'word set', icon: 'Languages', group: 'Workbench', roles: [TEACHER, EDITOR], resource: 'wordSets', sort: 'order',
    columns: [{ key: 'title', label: 'Word set', primary: true, sort: true }, { key: 'titleSi', label: 'Sinhala title' }, { key: 'classId', label: 'Class', type: 'ref', empty: 'Both classes' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [classFilter, publishFilter],
    fields: [text('title', 'Title in English'), { key: 'titleSi', label: 'Title in Sinhala', type: 'text' }, classField, color, { key: 'words', label: 'Words', type: 'list', wide: true, rows: 9, placeholder: 'apple | ඇපල් | 🍎', hint: 'One word per line: English | Sinhala | picture emoji. Add at least 4. The cards and all games are made from this list.', rules: value => toWords(value).filter(w => w.en && w.si && w.picture).length >= 4 && toWords(value).every(w => w.en && w.si && w.picture) ? '' : 'Add at least 4 lines, each with three parts: English | Sinhala | emoji.' }, { key: 'order', label: 'Position in the list', type: 'number', default: 10 }, { ...published, label: 'Show on the workbench' }]
  },
  play: {
    label: 'Play activities', singular: 'play activity', icon: 'Puzzle', group: 'Workbench', roles: [TEACHER, EDITOR], resource: 'playActivities', sort: 'order',
    columns: [{ key: 'title', label: 'Activity', primary: true, sort: true }, { key: 'type', label: 'Type', sort: true }, { key: 'classId', label: 'Class', type: 'ref', empty: 'Both classes' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'type', label: 'Type', options: PLAY_TYPES }, classFilter, publishFilter],
    fields: [text('title', 'Title in English'), { key: 'titleSi', label: 'Title in Sinhala', type: 'text' }, { key: 'type', label: 'Type', type: 'select', options: PLAY_TYPES, default: 'Colouring' }, classField, color, { key: 'order', label: 'Position in the list', type: 'number', default: 10 },
      { key: 'items', label: 'Content', type: 'list', wide: true, rows: 6, when: values => ['Tracing', 'Counting', 'Story'].includes(values.type), hint: 'One per line. Tracing: a letter or short word. Counting: an emoji. Story: English | Sinhala | emoji for each page.', rules: (value, form) => ['Tracing', 'Counting', 'Story'].includes(form.type) && !splitLines(value).length ? 'Add at least one line.' : '' },
      { key: 'image', label: 'Picture to colour', type: 'image', uploadOnly: true, wide: true, when: values => values.type === 'Colouring', hint: 'A black outline on a white background works best.', rules: (value, form) => form.type === 'Colouring' && !value ? 'Upload a picture to colour.' : '' },
      { key: 'videoUrl', label: 'Video link', type: 'text', wide: true, when: values => values.type === 'Video', hint: 'YouTube link or MP4 file link', rules: [(value, form) => form.type === 'Video' && !value ? 'Add the video link.' : '', webUrl()] }, { ...published, label: 'Show on the workbench' }]
  },
  admissions: { label: 'Admissions', icon: 'ClipboardList', group: 'Families', roles: [ADMISSIONS, TEACHER] },
  students: {
    label: 'Students', singular: 'student', icon: 'Baby', group: 'Families', roles: [ADMISSIONS, TEACHER],
    columns: [{ key: 'name', label: 'Name', sort: true, primary: true }, { key: 'classId', label: 'Class', type: 'ref' }, { key: 'parentId', label: 'Parent', type: 'ref' }, { key: 'enrolledOn', label: 'Enrolled', type: 'date', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'classId', label: 'Class', from: 'classes' }, { key: 'status', label: 'Status', options: ['Active', 'Withdrawn'] }],
    fields: [text('name', 'Full name'), { key: 'dateOfBirth', label: 'Date of birth', type: 'date', rules: required() }, { key: 'gender', label: 'Gender', type: 'select', options: ['Girl', 'Boy', 'Prefer not to say'], rules: required() }, { key: 'classId', label: 'Class', type: 'select', from: 'classes', rules: required() }, { key: 'parentId', label: 'Parent', type: 'select', from: 'parents', rules: required() }, { key: 'enrolledOn', label: 'Enrolled on', type: 'date', rules: required() }, { key: 'emergencyContact', label: 'Emergency phone', type: 'tel', rules: [required(), phone()] }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Withdrawn'], default: 'Active' }, { key: 'medicalNotes', label: 'Medical notes and allergies', type: 'textarea', wide: true, hint: 'Confidential. Visible only to teachers, admissions staff and the child’s parent.' }]
  },
  parents: {
    label: 'Parent logins', singular: 'parent login', icon: 'Users', group: 'Families', roles: [ADMISSIONS, TEACHER],
    actions: [{ label: 'Add a child for', icon: 'Baby', when: () => true, to: addChildLink }],
    columns: [{ key: 'name', label: 'Name', sort: true, primary: true }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }, { key: 'id', label: 'Children', type: 'ref', empty: 'Not added yet' }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Active', 'Inactive'] }, { key: 'photoConsent', label: 'Photo consent', options: [{ value: 'true', label: 'Given' }, { value: 'false', label: 'Not given' }] }],
    fields: [text('name', 'Full name'), { key: 'relationship', label: 'Relationship', type: 'select', options: ['Mother', 'Father', 'Guardian', 'Grandparent', 'Other'], default: 'Mother' }, { key: 'email', label: 'Email, used to sign in', type: 'email', rules: [required(), email()], createOnly: true }, { key: 'phone', label: 'Phone', type: 'tel', rules: [required(), phone()] }, { key: 'password', label: 'Password for the parent', type: 'text', wide: true, hint: 'At least 8 characters with a letter and a number. When editing, leave it empty to keep the current password.', rules: value => value ? strongPassword()(value) : '' }, { key: 'address', label: 'Address', type: 'text', wide: true }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active' }, { key: 'photoConsent', label: 'Has agreed to photos being published', type: 'checkbox', default: false, wide: true }]
  },
  messages: {
    label: 'Contact messages', singular: 'message', icon: 'Inbox', group: 'Families', roles: [TEACHER, ADMISSIONS], noCreate: true, editLabel: 'Reply', editIcon: 'Send',
    columns: [{ key: 'subject', label: 'Subject', primary: true, sort: true }, { key: 'name', label: 'From', sort: true }, { key: 'createdAt', label: 'Received', type: 'date', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['New', 'Read', 'Replied'] }],
    details: [['message', 'Message'], ['email', 'Email'], ['phone', 'Phone']],
    fields: [{ key: 'reply', label: 'Reply', type: 'textarea', rules: required('Write a reply.'), wide: true, hint: 'Parents with an account see this in their portal. Email delivery is added with the API.' }],
    prepare: values => ({ ...values, status: 'Replied' }),
    onView: row => row.status === 'New' ? { status: 'Read' } : null
  },
  notifications: {
    label: 'Notifications', singular: 'notification', icon: 'Bell', group: 'Families', roles: [TEACHER, ADMISSIONS],
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true }, { key: 'type', label: 'Type' }, { key: 'parentId', label: 'Sent to', type: 'ref', empty: 'All parents' }, { key: 'createdAt', label: 'Sent', type: 'date', sort: true }],
    filters: [{ key: 'type', label: 'Type', options: ['General', 'Admission', 'Event', 'Gallery'] }],
    fields: [text('title', 'Title'), { key: 'type', label: 'Type', type: 'select', options: ['General', 'Admission', 'Event', 'Gallery'], default: 'General' }, { key: 'parentId', label: 'Send to', type: 'select', from: 'parents', first: { value: 0, label: 'All parents' }, default: 0, wide: true }, { key: 'body', label: 'Message', type: 'textarea', rules: required(), wide: true }],
    open: row => ({ ...row, parentId: row.parentId ?? 0 }),
    prepare: (values, row) => ({ ...values, parentId: values.parentId || null, readBy: row?.readBy || [] })
  },
  sections: {
    label: 'Sections', singular: 'section', icon: 'LayoutGrid', group: 'Home pages', roles: [TEACHER, EDITOR], sort: 'order', pageSize: 50,
    columns: [{ key: 'title', label: 'Section', primary: true }, { key: 'kind', label: 'Type' }, { key: 'showOn', label: 'Shown on' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'showOn', label: 'Shown on', options: SECTION_PLACES }, publishFilter],
    fields: [
      { key: 'builtin', label: 'Ready-made', type: 'text', default: '', when: () => false },
      text('title', 'Heading', { wide: true }),
      { key: 'kind', label: 'What is in it', type: 'select', options: SECTION_KINDS, default: 'Cards', when: custom },
      { key: 'showOn', label: 'Where to show it', type: 'select', options: SECTION_PLACES, default: 'Main home page', when: custom },
      { ...classField, label: 'For which class', wide: true, hint: 'Only parents of this class see it on their home.', when: values => custom(values) && values.showOn === 'Parents’ home' },
      { key: 'text', label: 'Text', type: 'textarea', wide: true, rows: 3 },
      { key: 'items', label: 'Cards', type: 'list', wide: true, rows: 5, placeholder: 'Fruit first | A banana or a slice of mango | 🍌', hint: 'One card per line: heading | text | emoji', when: ofKind('Cards'), rules: value => splitLines(value).length ? '' : 'Add at least one line.' },
      { ...image('Picture'), when: ofKind('Picture and text', 'Notice'), rules: (value, form) => form.kind === 'Picture and text' && !value ? 'Choose a picture.' : '' },
      { key: 'categoryId', label: 'Photos to show', type: 'select', from: 'galleryCategories', first: { value: 0, label: 'The newest photos' }, default: 0, wide: true, when: ofKind('Photos') },
      { key: 'playType', label: 'Activities to show', type: 'select', options: ['All types', ...PLAY_TYPES], default: 'All types', wide: true, when: ofKind('Play activities'), hint: 'Add the activities themselves under Play activities.' },
      { key: 'videoUrl', label: 'Video link', type: 'text', wide: true, hint: 'YouTube link or MP4 file link', when: ofKind('Video'), rules: [required('Add the video link.'), webUrl()] },
      { ...color, label: 'Colour', when: custom },
      { key: 'buttonPage', label: 'Button opens', type: 'select', options: SECTION_PAGES, default: 'none', when: custom },
      { key: 'buttonLabel', label: 'Words on the button', type: 'text', hint: 'Leave empty for the usual words.', when: withButton },
      { key: 'buttonUrl', label: 'Website link', type: 'text', placeholder: 'https://', when: values => custom(values) && values.buttonPage === 'other', rules: [required('Add the link.'), value => /^https?:\/\/\S+$/.test(value) ? '' : 'Enter a full link that starts with https://.'] },
      { ...published, label: 'Show this section', wide: true }
    ],
    prepare: (values, row) => ({ ...values, kind: row?.builtin ? row.kind : values.kind, order: row?.order ?? Math.floor(Date.now() / 1000) }),
    canDelete: row => row.builtin ? 'This section is part of the website. Hide it instead.' : '',
    actions: [{ label: 'Move up', icon: 'ArrowUp', when: () => true, step: -1 }, { label: 'Move down', icon: 'ArrowDown', when: () => true, step: 1 }]
  },
  programs: {
    label: 'Class pages', singular: 'class page', icon: 'BookOpen', group: 'Learning', roles: [TEACHER, EDITOR], sort: 'order',
    columns: [{ key: 'title', label: 'Program', primary: true, sort: true, thumb: true }, { key: 'ageGroup', label: 'Age group' }, { key: 'admission', label: 'Admission', type: 'badge' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'admission', label: 'Admission', options: ['Open', 'Limited', 'Waitlist', 'Closed'] }, publishFilter],
    fields: [text('title', 'Title'), text('ageGroup', 'Age group', { placeholder: '3 – 4 years' }), { key: 'admission', label: 'Admission', type: 'select', options: ['Open', 'Limited', 'Waitlist', 'Closed'], default: 'Open' }, color, { key: 'order', label: 'Position in the list', type: 'number', default: 10 }, text('classInfo', 'Class information'), { key: 'description', label: 'Description', type: 'textarea', rules: required(), wide: true }, { key: 'objectives', label: 'Learning objectives', type: 'list', hint: 'One per line', rules: required() }, { key: 'activities', label: 'Activities', type: 'list', hint: 'One per line', rules: required() }, { key: 'facilities', label: 'Facilities', type: 'list', hint: 'One per line', wide: true }, image(), published],
    prepare: (values, row) => ({ ...values, slug: row?.slug || slugify(values.title) })
  },
  classes: {
    label: 'Classes', singular: 'class', icon: 'School', group: 'Learning', roles: [TEACHER, ADMISSIONS, EDITOR], sort: 'name',
    columns: [{ key: 'name', label: 'Class', primary: true, sort: true }, { key: 'programId', label: 'Program', type: 'ref' }, { key: 'teacherId', label: 'Teacher', type: 'ref' }, { key: 'capacity', label: 'Capacity', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'programId', label: 'Program', from: 'programs' }, publishFilter],
    fields: [text('name', 'Class name'), { key: 'programId', label: 'Program', type: 'select', from: 'programs', rules: required() }, { key: 'teacherId', label: 'Lead teacher', type: 'select', from: 'staff', rules: required() }, { key: 'capacity', label: 'Capacity', type: 'number', default: 15, rules: value => value > 0 ? '' : 'Enter a number above 0.' }, text('room', 'Room'), text('schedule', 'Schedule', { placeholder: '8.30 – 11.30 am' }), published]
  },
  activities: {
    label: 'Activities', singular: 'activity', icon: 'Palette', group: 'Learning', roles: [TEACHER, EDITOR], sort: 'title',
    columns: [{ key: 'title', label: 'Activity', primary: true, sort: true, thumb: true }, { key: 'category', label: 'Category', sort: true }, { key: 'frequency', label: 'How often' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Category', options: ['Creative', 'Language', 'Physical', 'Nature', 'Thinking', 'Social'] }, publishFilter],
    fields: [text('title', 'Title'), { key: 'category', label: 'Category', type: 'select', options: ['Creative', 'Language', 'Physical', 'Nature', 'Thinking', 'Social'], rules: required() }, text('ageGroup', 'Ages', { default: 'All ages' }), text('frequency', 'How often'), color, text('summary', 'Short summary', { wide: true }), { key: 'description', label: 'Full description', type: 'textarea', rules: required(), wide: true }, image(), published]
  },
  staff: {
    label: 'Teachers and staff', singular: 'staff member', icon: 'GraduationCap', group: 'Learning', roles: [TEACHER, EDITOR], sort: 'name',
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }, { key: 'designation', label: 'Role' }, { key: 'department', label: 'Team', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'department', label: 'Team', options: ['Teaching', 'Support'] }, publishFilter],
    fields: [text('name', 'Full name'), text('designation', 'Designation'), text('qualification', 'Qualification'), { key: 'experience', label: 'Years of experience', type: 'number', default: 1, rules: value => value >= 0 ? '' : 'Enter 0 or more.' }, { key: 'department', label: 'Team', type: 'select', options: ['Teaching', 'Support'], default: 'Teaching' }, { key: 'bio', label: 'Short introduction', type: 'textarea', rules: required(), wide: true }, { key: 'photo', label: 'Photograph', type: 'image', wide: true, uploadOnly: true, hint: 'Leave empty to use an illustrated portrait.' }, { key: 'published', label: 'This person has approved their profile for the public website', type: 'checkbox', default: false, wide: true }]
  },
  gallery: {
    label: 'Gallery', singular: 'gallery item', icon: 'Images', group: 'Website', roles: [TEACHER, EDITOR],
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true, thumb: true }, { key: 'type', label: 'Type', type: 'capital' }, { key: 'categoryId', label: 'Category', type: 'ref' }, { key: 'createdAt', label: 'Added', type: 'date', sort: true }, { key: 'consentConfirmed', label: 'Consent', type: 'yesno' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'categoryId', label: 'Category', from: 'galleryCategories' }, { key: 'type', label: 'Type', options: [{ value: 'image', label: 'Photo' }, { value: 'video', label: 'Video' }] }, publishFilter],
    fields: [text('title', 'Title'), { key: 'categoryId', label: 'Category', type: 'select', from: 'galleryCategories', rules: required() }, { key: 'type', label: 'Type', type: 'select', options: [{ value: 'image', label: 'Photo' }, { value: 'video', label: 'Video' }], default: 'image' }, { key: 'videoUrl', label: 'Video link', type: 'text', placeholder: 'https://www.youtube.com/watch?v=…', hint: 'YouTube link or MP4 file link', when: values => values.type === 'video', rules: [(value, form) => form.type === 'video' && !value ? 'Add the video link.' : '', webUrl()] }, image('Photo or video cover'), { key: 'consentConfirmed', label: 'Parents of every child shown have given consent', type: 'checkbox', default: false, wide: true }, { ...published, default: false, wide: true, rules: (value, form) => value && !form.consentConfirmed ? 'Confirm parental consent before publishing.' : '' }],
    canPublish: row => row.consentConfirmed ? '' : 'Confirm parental consent before publishing this item.'
  },
  'gallery-categories': {
    label: 'Gallery categories', singular: 'category', icon: 'Shapes', group: 'Website', roles: [TEACHER, EDITOR], resource: 'galleryCategories', sort: 'name',
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }], filters: [], fields: [text('name', 'Name', { wide: true })]
  },
  testimonials: {
    label: 'Testimonials', singular: 'testimonial', icon: 'Star', group: 'Website', roles: [TEACHER, EDITOR],
    columns: [{ key: 'parentName', label: 'Parent', primary: true, sort: true }, { key: 'review', label: 'Review', type: 'long' }, { key: 'rating', label: 'Rating', type: 'stars', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Pending', 'Approved', 'Rejected'] }],
    fields: [text('parentName', 'Parent name'), { key: 'childClass', label: 'Child’s class', type: 'text' }, { key: 'rating', label: 'Rating', type: 'select', options: [5, 4, 3, 2, 1], default: 5 }, { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }, { key: 'review', label: 'Review', type: 'textarea', rules: required(), wide: true }, { key: 'classConsent', label: 'Parent agreed to show the class', type: 'checkbox', default: false, wide: true }, { key: 'photo', label: 'Parent photograph', type: 'image', uploadOnly: true, wide: true, hint: 'Only add a photograph the parent has authorised.' }],
    actions: [{ label: 'Approve', icon: 'Check', when: row => row.status !== 'Approved', changes: { status: 'Approved' } }, { label: 'Reject', icon: 'X', when: row => row.status !== 'Rejected', changes: { status: 'Rejected' } }]
  },
  content: { label: 'Website content', icon: 'PenLine', group: 'Website', roles: [TEACHER, EDITOR] },
  accounts: {
    label: 'Staff logins', singular: 'staff login', icon: 'UserCog', group: 'System', roles: [], sort: 'name', baseFilters: { role: ADMIN_ROLES },
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Active', 'Inactive'] }],
    fields: [text('name', 'Full name'), { key: 'email', label: 'Email', type: 'email', rules: [required(), email()], createOnly: true }, { key: 'role', label: 'Role', type: 'select', options: ADMIN_ROLES, default: TEACHER }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active' }, { key: 'password', label: 'Password', type: 'text', wide: true, hint: 'At least 8 characters with a letter and a number. When editing, leave it empty to keep the current password.', rules: value => value ? strongPassword()(value) : '' }]
  },
  settings: { label: 'System settings', icon: 'Settings', group: 'System', roles: [] }
}

export const canOpen = (role, key) => role === 'Super Admin' || !!ADMIN_MODULES[key]?.roles.includes(role) || key === 'account'

export function adminMenu(role) {
  const groups = ['', 'Daily work', 'Families', 'Home pages', 'Workbench', 'Learning', 'Website', 'System']
  return groups.map(title => ({
    title,
    folded: ['Learning', 'Website', 'System'].includes(title),
    items: Object.entries(ADMIN_MODULES).filter(([key, m]) => (m.group || '') === title && canOpen(role, key))
      .map(([key, m]) => ({ label: m.label, icon: m.icon, to: key === 'dashboard' ? '/admin' : `/admin/${key}` }))
  })).filter(group => group.items.length)
}
