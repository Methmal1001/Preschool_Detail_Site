# SRS Preschool – frontend

Nuxt 4, Vue 3, Tailwind CSS, JavaScript. **Phase 1**: every screen works with sample data, no backend needed.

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
| Super Admin | admin@srs.example | Admin@123 |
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
| `components/` | `ui/` shared kit, `site/` public website, `admin/` dashboard |
| `composables/` | Shared state and helpers (forms, auth, tables, toasts) |
| `services/` | The only code that reads or writes data. `mock/` holds the sample data and is replaced by the API in Phase 4 |
| `utils/adminModules.js` | Columns, filters and form fields of every admin module |
| `middleware/` | Route protection by role |
| `server/routes/` | `robots.txt` and `sitemap.xml` |
| `tailwind.config.js` | Colours, fonts and other design tokens |

## Images

Run `npm run images -- <folder>` to turn original photos into the WebP sizes the site uses.
Current photos are stock samples; see `public/images/CREDITS.md`.

## Tests

Build and start the site, then in another terminal run `npm run test:e2e` (needs Google Chrome; set `CHROME_PATH` if it is not in the default folder).
It checks every page at 320, 375, 425, 768, 1024, 1440 and 1920 px, plus forms, sign-in, roles, admissions and admin tasks.
