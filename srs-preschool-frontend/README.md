# SRS Preschool – frontend

Nuxt 4, Vue 3, Tailwind CSS, JavaScript. **Phase 1**: every screen works with sample data, no backend needed.

## What it does

- **Public website**: visitors can read about the preschool. Anyone can apply for a place and track the application. Everything else needs a login.
- **Children's workbench** (`/workbench`, signed-in users only): daily tasks with stars, English word cards and three word games, colouring, drawing, tracing, counting, stories and videos.
- **Teacher workbench** (`/admin`): attendance, daily tasks, daily updates, calendar, special events and weekly investment, plus everything shown on the children's workbench.
- **Parent home** (`/portal`): a calendar with the teachers' announcements, events and daily updates, plus each child's attendance, tasks and weekly investment. There is no online payment; money is handed over at the preschool.
- **Parent logins**: made by a teacher or admin (Parent logins → Add). The same staff add each child and link it to the parent. After signing in, the parent sees only their own children and cannot change those details. There is no public registration.
- **Admissions**: teachers, admissions staff and admins review each application, set the answer with a message, and tell the family by email, WhatsApp or phone (the text is prepared; automatic email comes with the API). An approved child is enrolled and the parent’s login is made from the same screen.
- **Sections** (Dashboard → Sections): admins and teachers build sections (cards, picture and text, photos, video, play activities, notice) for the main home page, the parents' home or both, and reorder, rename or hide the ready-made ones.
- **Who manages what**: the Super Admin can do everything a teacher can. Teachers manage every section, activity, page, photo and parent login. Staff logins and system settings are for the Super Admin only.
- **Photos**: any image type can be uploaded, many at once. HEIC and TIFF files are converted in the browser (`utils/images.js`, with heic-to and utif2); moving GIFs become still pictures.
- **Theme**: light from 6.30 am to 5.00 pm on the device clock, dark otherwise. The sun/moon button overrides it.
- **Splash screen**: on every full page load (`server/plugins/splash.js`, removed by `plugins/splash.client.js`).

## Run it

Needs Node.js 22.22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000, or the next free port shown in the terminal
```

Run these inside `srs-preschool-frontend`, or from the repository root, which forwards the same commands.

Production build: `npm run build`, then `npm run preview`.
Set `NUXT_PUBLIC_SITE_URL` to the real address so canonical links and the sitemap are correct.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Parent | parent@srs.example | Parent@123 |
| New parent (child not added yet) | newparent@srs.example | Parent@123 |
| Super Admin | admin@srs.example | Admin@123 |
| Teacher | teacher@srs.example | Teacher@123 |
| Admissions Officer | admissions@srs.example | Admin@123 |
| Content Editor | editor@srs.example | Admin@123 |

The sign-in page also has one-click buttons for these.

## Phase 1 limits

- Data is stored in the browser (localStorage). Other visitors do not see your changes.
- Sign-in is a demonstration and is **not secure**. Do not enter real family details or deploy this phase for real use.
- Uploaded admission documents are recorded by name and size only.
- To restore the sample data: Admin → System settings → Reset demo data.

## Folders

| Folder | Purpose |
|---|---|
| `pages/` | Routes. `portal/` is for parents, `admin/` for staff |
| `components/` | `ui/` shared kit, `site/` public website, `admin/` dashboard, `workbench/` children's games, `school/` calendar and child tabs |
| `composables/` | Shared state and helpers (forms, auth, tables, toasts) |
| `services/` | The only code that reads or writes data. `mock/` holds the sample data and is replaced by the API in Phase 4 |
| `utils/adminModules.js` | Columns, filters and form fields of every admin module |
| `middleware/` | Route protection by role |
| `server/` | `robots.txt`, `sitemap.xml` and the splash screen |
| `assets/css/tokens.css` | Day and night colours |
| `tailwind.config.js` | Fonts, sizes and other design tokens |

## Images

Run `npm run images -- <folder>` to turn original photos into the WebP sizes the site uses.
Current photos are stock samples; see `public/images/CREDITS.md`.

## Tests

Build and start the site, then in another terminal run `npm run test:e2e` (needs Google Chrome; set `CHROME_PATH` if it is not in the default folder).
Against `npm run dev`, set `JOBS=2`, because development mode is slower.
It checks every page at 320, 360, 390, 425, 768, 1024, 1280, 1440 and 1920 px, plus forms, sign-in, roles, parent logins, linking children, phone navigation, admissions, admin and teacher tasks, the workbench games, the theme and the splash screen.
Run one part with `node tests/e2e.mjs layout`, `flows`, or a flow name such as `teacher`.
