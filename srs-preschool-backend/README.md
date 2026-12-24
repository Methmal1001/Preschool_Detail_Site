# SRS Preschool – backend

ASP.NET Core 8 Web API, EF Core, JWT and SQL Server.

## First start

Needs the .NET 8 SDK or newer, and SQL Server with Windows sign-in.

```bash
cd srs-preschool-backend/Scripts
powershell -ExecutionPolicy Bypass -File setup.ps1     # makes srs_DB with sample data
cd ../..
npm run dev                                            # starts the API and the website
```

Only the API: `dotnet run --project srs-preschool-backend/Srs.Preschool.Api`, then open http://localhost:5080/swagger.
Start it only once. When it already runs (for example through `npm run dev`), a second start fails with “file is locked by Srs.Preschool.Api” or “address already in use”: stop the first one, or just use it.
The demo logins are listed in `Scripts/03_seed_sample_data.sql`. Change them before real families use the website.

## Database scripts (`Scripts/`)

| File | Purpose |
|---|---|
| `01_create_database.sql` | The database `srs_DB` |
| `02_create_tables.sql` | The first 28 tables with relations and indexes |
| `03_seed_sample_data.sql` | Sample content, families and logins. Dates follow the day it runs |
| `04_class_teachers.sql` | Several teachers per class |
| `05_who_changed_it.sql` | The name of the person who made each change, on every table |
| `06_top_bar.sql` | Settings for the bar at the top of the website |
| `setup.ps1` | Runs the scripts in order. `-Update` runs only 04 and later on an existing database and keeps its data. `-Server` and `-Database` choose another place |

You can also run the SQL files in SQL Server Management Studio, in order. They stop when the tables or data already exist.
The scripts are the source of the database; there are no EF migrations. When a model changes, add a numbered script (`07_…`) that is safe to run twice, then run `setup.ps1 -Update`.

## Nothing is deleted

- The API has no DELETE requests. `POST /api/{table}/{id}/delete` sets `isActiveStatus` to 0 and keeps the row.
- Every table has the column `isActiveStatus`. Rows with 0 are left out of every list and page (`Data/AppDbContext.cs`).
- Rows that belong to a deleted record, such as the attendance of a child, are switched off with it. A record that others still use cannot be deleted.
- To bring a record back, set `isActiveStatus` to 1 in the database, also for the rows that belong to it.
- **Privacy**: details of a deleted child, parent or application, and the files of an application, stay stored until someone removes them by hand.

## Who made each change

Every table has `CreatedBy`, `UpdatedBy` and `DeletedBy` with the name of the signed-in person, next to `CreatedAt`, `UpdatedAt` and `DeletedAt`.
`AppDbContext` fills them in, so no controller can forget it. An application sent without a login is saved as “Website visitor”.
Only the last change is kept, not the whole history. Staff see the names when they open a record; they are never sent to visitors or parents.
A new table needs these columns too.

## Addresses

| Address | Who | Purpose |
|---|---|---|
| `/api/auth` | everyone | Sign in, sign out, change password |
| `/api/public` | everyone | Published website content |
| `/api/admissions/apply`, `/track` | everyone | Application form and its status |
| `/api/workbench` | every login | Words, play activities, tasks, calendar |
| `/api/portal` | parents | Their own children, updates, messages |
| `/api/submissions` | every login | Contact form and testimonials |
| `/api/classroom` | Teacher, Super Admin | Attendance and weekly investment |
| `/api/{table}` | staff, by role | List, open, add (POST), change (PUT), switch off (POST …/delete) |
| `/api/accounts`, `/api/settings` | Super Admin | Staff logins and school settings |

Lists accept `page`, `pageSize`, `search`, `sort` (`-date` for newest first) and any field as a filter.
Problems are always `{ "message": "…", "fields": { "email": "…" } }`.

## Settings

In `appsettings.json`, or as environment variables with `__` between the parts:

| Setting | Meaning |
|---|---|
| `ConnectionStrings__Default` | The database |
| `Urls` | Address of the API |
| `Jwt__Key` | Key that signs logins, 32 characters or more. Without it, a key is made on the first start and kept in `App_Data/jwt.key` |
| `Storage__Root` | Folder for uploads. `uploads` is public (photos); `documents` is private (applications) |

`App_Data` is not in the repository. Include it in your backups together with the database.

## Security

- Passwords are stored as salted hashes (PBKDF2). The login token is in a cookie that scripts cannot read, and lasts eight hours.
- A new password, another role or switching a login off ends its sessions at once.
- Eight wrong passwords pause a login for five minutes. Sign-in, applications and tracking are limited per visitor.
- The type of an uploaded file is read from its content, not its name.

## Tests

`tests/api.mjs` checks rules, roles and privacy. Run it with `node tests/e2e.mjs api` in the frontend folder; it uses a temporary database.
