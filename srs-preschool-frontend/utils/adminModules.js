/**
 * Describes every admin module: menu entry, who may open it, table columns, filters and form fields.
 * <AdminResource> turns the CRUD entries into complete screens.
 */
import { slugify } from './format.js'
import { required, email, phone, webUrl, strongPassword } from './rules.js'

const ADMISSIONS = 'Admissions Officer'
const EDITOR = 'Content Editor'
export const ADMIN_ROLES = ['Super Admin', ADMISSIONS, EDITOR]

const publishFilter = { key: 'published', label: 'Visibility', options: [{ value: 'true', label: 'Published' }, { value: 'false', label: 'Draft' }] }
const published = { key: 'published', label: 'Published on the website', type: 'checkbox', default: true }
const COLORS = [['sky', 'Sky blue'], ['sun', 'Yellow'], ['blush', 'Pink'], ['mint', 'Mint green'], ['lav', 'Lavender']].map(([value, label]) => ({ value, label }))
const color = { key: 'color', label: 'Card colour', type: 'select', options: COLORS, default: 'sky', rules: required() }
const image = (label = 'Image') => ({ key: 'image', label, type: 'image', rules: required('Choose an image.'), wide: true })
const text = (key, label, extra = {}) => ({ key, label, type: 'text', rules: required(), ...extra })

export const ADMIN_MODULES = {
  dashboard: { label: 'Dashboard', icon: 'LayoutDashboard', roles: [ADMISSIONS, EDITOR] },
  admissions: { label: 'Admissions', icon: 'ClipboardList', group: 'Families', roles: [ADMISSIONS] },
  students: {
    label: 'Students', singular: 'student', icon: 'Baby', group: 'Families', roles: [ADMISSIONS],
    columns: [{ key: 'name', label: 'Name', sort: true, primary: true }, { key: 'classId', label: 'Class', type: 'ref' }, { key: 'parentId', label: 'Parent', type: 'ref' }, { key: 'enrolledOn', label: 'Enrolled', type: 'date', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'classId', label: 'Class', from: 'classes' }, { key: 'status', label: 'Status', options: ['Active', 'Withdrawn'] }],
    fields: [text('name', 'Full name'), { key: 'dateOfBirth', label: 'Date of birth', type: 'date', rules: required() }, { key: 'gender', label: 'Gender', type: 'select', options: ['Girl', 'Boy', 'Prefer not to say'], rules: required() }, { key: 'classId', label: 'Class', type: 'select', from: 'classes', rules: required() }, { key: 'parentId', label: 'Parent', type: 'select', from: 'parents', rules: required() }, { key: 'enrolledOn', label: 'Enrolled on', type: 'date', rules: required() }, { key: 'emergencyContact', label: 'Emergency phone', type: 'tel', rules: [required(), phone()] }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Withdrawn'], default: 'Active' }, { key: 'medicalNotes', label: 'Medical notes and allergies', type: 'textarea', wide: true, hint: 'Confidential. Visible only to admissions staff and the child’s parent.' }]
  },
  parents: {
    label: 'Parents', singular: 'parent', icon: 'Users', group: 'Families', roles: [ADMISSIONS],
    columns: [{ key: 'name', label: 'Name', sort: true, primary: true }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }, { key: 'photoConsent', label: 'Photo consent', type: 'yesno' }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Active', 'Inactive'] }, { key: 'photoConsent', label: 'Photo consent', options: [{ value: 'true', label: 'Given' }, { value: 'false', label: 'Not given' }] }],
    fields: [text('name', 'Full name'), { key: 'relationship', label: 'Relationship', type: 'select', options: ['Mother', 'Father', 'Guardian', 'Grandparent', 'Other'], rules: required() }, { key: 'email', label: 'Email', type: 'email', rules: [required(), email()] }, { key: 'phone', label: 'Phone', type: 'tel', rules: [required(), phone()] }, { key: 'address', label: 'Address', type: 'text', wide: true }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active' }, { key: 'photoConsent', label: 'Has agreed to photos being published', type: 'checkbox', default: false, wide: true }]
  },
  messages: {
    label: 'Contact messages', singular: 'message', icon: 'Inbox', group: 'Families', roles: [ADMISSIONS], noCreate: true, editLabel: 'Reply', editIcon: 'Send',
    columns: [{ key: 'subject', label: 'Subject', primary: true, sort: true }, { key: 'name', label: 'From', sort: true }, { key: 'createdAt', label: 'Received', type: 'date', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['New', 'Read', 'Replied'] }],
    details: [['message', 'Message'], ['email', 'Email'], ['phone', 'Phone']],
    fields: [{ key: 'reply', label: 'Reply', type: 'textarea', rules: required('Write a reply.'), wide: true, hint: 'Parents with an account see this in their portal. Email delivery is added with the API.' }],
    prepare: values => ({ ...values, status: 'Replied' }),
    onView: row => row.status === 'New' ? { status: 'Read' } : null
  },
  notifications: {
    label: 'Notifications', singular: 'notification', icon: 'Bell', group: 'Families', roles: [ADMISSIONS],
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true }, { key: 'type', label: 'Type' }, { key: 'parentId', label: 'Sent to', type: 'ref', empty: 'All parents' }, { key: 'createdAt', label: 'Sent', type: 'date', sort: true }],
    filters: [{ key: 'type', label: 'Type', options: ['General', 'Admission', 'Event', 'Gallery'] }],
    fields: [text('title', 'Title'), { key: 'type', label: 'Type', type: 'select', options: ['General', 'Admission', 'Event', 'Gallery'], default: 'General' }, { key: 'parentId', label: 'Send to', type: 'select', from: 'parents', first: { value: 0, label: 'All parents' }, default: 0, wide: true }, { key: 'body', label: 'Message', type: 'textarea', rules: required(), wide: true }],
    open: row => ({ ...row, parentId: row.parentId ?? 0 }),
    prepare: (values, row) => ({ ...values, parentId: values.parentId || null, readBy: row?.readBy || [] })
  },
  programs: {
    label: 'Programs', singular: 'program', icon: 'BookOpen', group: 'Learning', roles: [EDITOR], sort: 'order',
    columns: [{ key: 'title', label: 'Program', primary: true, sort: true, thumb: true }, { key: 'ageGroup', label: 'Age group' }, { key: 'admission', label: 'Admission', type: 'badge' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'admission', label: 'Admission', options: ['Open', 'Limited', 'Waitlist', 'Closed'] }, publishFilter],
    fields: [text('title', 'Title'), text('ageGroup', 'Age group', { placeholder: '3 – 4 years' }), { key: 'admission', label: 'Admission', type: 'select', options: ['Open', 'Limited', 'Waitlist', 'Closed'], default: 'Open' }, color, { key: 'order', label: 'Position in the list', type: 'number', default: 10 }, text('classInfo', 'Class information'), { key: 'description', label: 'Description', type: 'textarea', rules: required(), wide: true }, { key: 'objectives', label: 'Learning objectives', type: 'list', hint: 'One per line', rules: required() }, { key: 'activities', label: 'Activities', type: 'list', hint: 'One per line', rules: required() }, { key: 'facilities', label: 'Facilities', type: 'list', hint: 'One per line', wide: true }, image(), published],
    prepare: (values, row) => ({ ...values, slug: row?.slug || slugify(values.title) })
  },
  classes: {
    label: 'Classes', singular: 'class', icon: 'School', group: 'Learning', roles: [ADMISSIONS, EDITOR], sort: 'name',
    columns: [{ key: 'name', label: 'Class', primary: true, sort: true }, { key: 'programId', label: 'Program', type: 'ref' }, { key: 'teacherId', label: 'Teacher', type: 'ref' }, { key: 'capacity', label: 'Capacity', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'programId', label: 'Program', from: 'programs' }, publishFilter],
    fields: [text('name', 'Class name'), { key: 'programId', label: 'Program', type: 'select', from: 'programs', rules: required() }, { key: 'teacherId', label: 'Lead teacher', type: 'select', from: 'staff', rules: required() }, { key: 'capacity', label: 'Capacity', type: 'number', default: 15, rules: value => value > 0 ? '' : 'Enter a number above 0.' }, text('room', 'Room'), text('schedule', 'Schedule', { placeholder: '8.00 am – 12.00 pm' }), published]
  },
  activities: {
    label: 'Activities', singular: 'activity', icon: 'Palette', group: 'Learning', roles: [EDITOR], sort: 'title',
    columns: [{ key: 'title', label: 'Activity', primary: true, sort: true, thumb: true }, { key: 'category', label: 'Category', sort: true }, { key: 'frequency', label: 'How often' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Category', options: ['Creative', 'Language', 'Physical', 'Nature', 'Thinking', 'Social'] }, publishFilter],
    fields: [text('title', 'Title'), { key: 'category', label: 'Category', type: 'select', options: ['Creative', 'Language', 'Physical', 'Nature', 'Thinking', 'Social'], rules: required() }, text('ageGroup', 'Ages', { default: 'All ages' }), text('frequency', 'How often'), color, text('summary', 'Short summary', { wide: true }), { key: 'description', label: 'Full description', type: 'textarea', rules: required(), wide: true }, image(), published]
  },
  staff: {
    label: 'Teachers and staff', singular: 'staff member', icon: 'GraduationCap', group: 'Learning', roles: [EDITOR], sort: 'name',
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }, { key: 'designation', label: 'Role' }, { key: 'department', label: 'Team', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'department', label: 'Team', options: ['Teaching', 'Support'] }, publishFilter],
    fields: [text('name', 'Full name'), text('designation', 'Designation'), text('qualification', 'Qualification'), { key: 'experience', label: 'Years of experience', type: 'number', default: 1, rules: value => value >= 0 ? '' : 'Enter 0 or more.' }, { key: 'department', label: 'Team', type: 'select', options: ['Teaching', 'Support'], default: 'Teaching' }, { key: 'bio', label: 'Short introduction', type: 'textarea', rules: required(), wide: true }, { key: 'photo', label: 'Photograph', type: 'image', wide: true, uploadOnly: true, hint: 'Leave empty to use an illustrated portrait.' }, { key: 'published', label: 'This person has approved their profile for the public website', type: 'checkbox', default: false, wide: true }]
  },
  updates: {
    label: 'Class updates', singular: 'update', icon: 'Newspaper', group: 'Learning', roles: [EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true, thumb: true }, { key: 'date', label: 'Date', type: 'date', sort: true }], filters: [],
    fields: [text('title', 'Title'), { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'body', label: 'Message', type: 'textarea', rules: required(), wide: true }, image()]
  },
  gallery: {
    label: 'Gallery', singular: 'gallery item', icon: 'Images', group: 'Website', roles: [EDITOR],
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true, thumb: true }, { key: 'type', label: 'Type', type: 'capital' }, { key: 'categoryId', label: 'Category', type: 'ref' }, { key: 'consentConfirmed', label: 'Consent', type: 'yesno' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'categoryId', label: 'Category', from: 'galleryCategories' }, { key: 'type', label: 'Type', options: [{ value: 'image', label: 'Photo' }, { value: 'video', label: 'Video' }] }, publishFilter],
    fields: [text('title', 'Title'), { key: 'categoryId', label: 'Category', type: 'select', from: 'galleryCategories', rules: required() }, { key: 'type', label: 'Type', type: 'select', options: [{ value: 'image', label: 'Photo' }, { value: 'video', label: 'Video' }], default: 'image' }, { key: 'videoUrl', label: 'Video link', type: 'text', placeholder: 'https://www.youtube.com/watch?v=…', hint: 'YouTube link or MP4 file link', when: values => values.type === 'video', rules: [(value, form) => form.type === 'video' && !value ? 'Add the video link.' : '', webUrl()] }, image('Photo or video cover'), { key: 'consentConfirmed', label: 'Parents of every child shown have given consent', type: 'checkbox', default: false, wide: true }, { ...published, default: false, wide: true, rules: (value, form) => value && !form.consentConfirmed ? 'Confirm parental consent before publishing.' : '' }],
    canPublish: row => row.consentConfirmed ? '' : 'Confirm parental consent before publishing this item.'
  },
  'gallery-categories': {
    label: 'Gallery categories', singular: 'category', icon: 'Shapes', group: 'Website', roles: [EDITOR], resource: 'galleryCategories', sort: 'name',
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }], filters: [], fields: [text('name', 'Name', { wide: true })]
  },
  events: {
    label: 'Events', singular: 'event', icon: 'Calendar', group: 'Website', roles: [EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Event', primary: true, sort: true, thumb: true }, { key: 'date', label: 'Date', type: 'date', sort: true }, { key: 'location', label: 'Place' }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Type', options: ['School visit', 'Exhibition', 'Sports', 'Special activity', 'Workshop', 'Celebration', 'Outing', 'Concert'] }, publishFilter],
    fields: [text('title', 'Title', { wide: true }), { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'category', label: 'Type', type: 'select', options: ['School visit', 'Exhibition', 'Sports', 'Special activity', 'Workshop', 'Celebration', 'Outing', 'Concert'], rules: required() }, { key: 'startTime', label: 'Starts', type: 'time', rules: required() }, { key: 'endTime', label: 'Ends', type: 'time', rules: (value, form) => value && value <= form.startTime ? 'The end must be after the start.' : '' }, text('location', 'Place', { wide: true }), { key: 'description', label: 'Description', type: 'textarea', rules: required(), wide: true }, image(), published],
    prepare: (values, row) => ({ ...values, slug: row?.slug || `${slugify(values.title)}-${values.date}` })
  },
  announcements: {
    label: 'Announcements', singular: 'announcement', icon: 'Megaphone', group: 'Website', roles: [EDITOR], sort: '-date',
    columns: [{ key: 'title', label: 'Title', primary: true, sort: true }, { key: 'category', label: 'Type' }, { key: 'date', label: 'Date', type: 'date', sort: true }, { key: 'published', label: 'Visibility', type: 'published' }],
    filters: [{ key: 'category', label: 'Type', options: ['Important', 'Holiday', 'General'] }, publishFilter],
    fields: [text('title', 'Title', { wide: true }), { key: 'category', label: 'Type', type: 'select', options: ['Important', 'Holiday', 'General'], default: 'General' }, { key: 'date', label: 'Date', type: 'date', rules: required() }, { key: 'body', label: 'Message', type: 'textarea', rules: required(), wide: true }, { key: 'pinned', label: 'Keep at the top of the list', type: 'checkbox', default: false }, published]
  },
  testimonials: {
    label: 'Testimonials', singular: 'testimonial', icon: 'Star', group: 'Website', roles: [EDITOR],
    columns: [{ key: 'parentName', label: 'Parent', primary: true, sort: true }, { key: 'review', label: 'Review', type: 'long' }, { key: 'rating', label: 'Rating', type: 'stars', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Pending', 'Approved', 'Rejected'] }],
    fields: [text('parentName', 'Parent name'), { key: 'childClass', label: 'Child’s class', type: 'text' }, { key: 'rating', label: 'Rating', type: 'select', options: [5, 4, 3, 2, 1], default: 5 }, { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }, { key: 'review', label: 'Review', type: 'textarea', rules: required(), wide: true }, { key: 'classConsent', label: 'Parent agreed to show the class', type: 'checkbox', default: false, wide: true }, { key: 'photo', label: 'Parent photograph', type: 'image', uploadOnly: true, wide: true, hint: 'Only add a photograph the parent has authorised.' }],
    actions: [{ label: 'Approve', icon: 'Check', when: row => row.status !== 'Approved', changes: { status: 'Approved' } }, { label: 'Reject', icon: 'X', when: row => row.status !== 'Rejected', changes: { status: 'Rejected' } }]
  },
  content: { label: 'Website content', icon: 'PenLine', group: 'Website', roles: [EDITOR] },
  accounts: {
    label: 'Admin accounts', singular: 'admin account', icon: 'UserCog', group: 'System', roles: [], sort: 'name', baseFilters: { role: ADMIN_ROLES },
    columns: [{ key: 'name', label: 'Name', primary: true, sort: true }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role', sort: true }, { key: 'status', label: 'Status', type: 'badge' }],
    filters: [{ key: 'status', label: 'Status', options: ['Active', 'Inactive'] }],
    fields: [text('name', 'Full name'), { key: 'email', label: 'Email', type: 'email', rules: [required(), email()], createOnly: true }, { key: 'role', label: 'Role', type: 'select', options: ADMIN_ROLES, default: EDITOR }, { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], default: 'Active' }, { key: 'password', label: 'Temporary password', type: 'password', createOnly: true, rules: [required(), strongPassword()], hint: 'At least 8 characters with a letter and a number.', wide: true }]
  },
  settings: { label: 'System settings', icon: 'Settings', group: 'System', roles: [] }
}

export const canOpen = (role, key) => role === 'Super Admin' || !!ADMIN_MODULES[key]?.roles.includes(role) || key === 'account'

export function adminMenu(role) {
  const groups = ['', 'Families', 'Learning', 'Website', 'System']
  return groups.map(title => ({
    title,
    items: Object.entries(ADMIN_MODULES).filter(([key, m]) => (m.group || '') === title && canOpen(role, key))
      .map(([key, m]) => ({ label: m.label, icon: m.icon, to: key === 'dashboard' ? '/admin' : `/admin/${key}` }))
  })).filter(group => group.items.length)
}
