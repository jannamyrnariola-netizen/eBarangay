# eBarangay

A Barangay Request System for a barangay in Davao Oriental. Residents request documents online (clearances and certificates) and track them from review to pickup. Barangay staff process requests from a dashboard.

**Stack:** HTML, CSS and vanilla JavaScript (ES modules, MVC) on the front end. Node.js + Express REST API. MySQL (managed in phpMyAdmin through XAMPP). Sessions with bcrypt-hashed passwords.

## What you need
- [Node.js](https://nodejs.org) 18 or newer
- [XAMPP](https://www.apachefriends.org) (for MySQL and phpMyAdmin), or any MySQL/MariaDB server

## Run it (about 5 minutes)

1. **Start MySQL.** Open the XAMPP Control Panel and click Start next to MySQL. Apache is only needed if you want phpMyAdmin.
2. **Install packages.** In this folder run:
   ```
   npm install
   ```
3. **Create the database.** Choose one:
   - **phpMyAdmin:** open http://localhost/phpmyadmin, click the *Import* tab, choose `database/ebarangay.sql`, then click *Import*.
   - **Command line:** `npm run setup`
   
   Either way creates the `ebarangay` database, its tables, and demo data. Running it again resets the demo data.
4. **Start the app.**
   ```
   npm start
   ```
   Open http://localhost:3000.

Optional: copy `.env.example` to `.env` to change the port, database password or session secret. The defaults match a fresh XAMPP install (user `root`, no password).

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Staff | staff@ebarangay.test | Staff1234 |
| Resident | juan@example.com | Resident1234 |
| Resident (senior, gets 20% off) | maria@example.com | Resident1234 |

You can also register a new resident from the Register page. Staff accounts are not created through the website; add them in phpMyAdmin (role `staff`, with a bcrypt hash in `password_hash`).

## Features
- Resident: register, log in, request a document with a live fee and release-date preview, track progress on a ticket, cancel while Pending.
- Staff: dashboard with counts per status, filter and search, move requests through the workflow, reject with a reason.
- Rules: 20% senior citizen discount (age 60+), release dates skip weekends, only valid status changes are allowed.
- Security: bcrypt password hashing, httpOnly session cookie, login rate limiting, `helmet` headers and CSP, parameterized SQL, server-side validation, role checks on every protected route, residents can only see their own requests.

## Project structure
```
ebarangay/
  public/                 Front end (served by Express)
    *.html                Pages
    css/styles.css        Blue and yellow design system
    js/utils/             Pure functions: validators, fees, formatters, status rules  (Activity 2)
    js/models/            Data access (calls the API)                                 (Activity 3, 5)
    js/views/             DOM rendering only                                          (Activity 3)
    js/controllers/       Connects events, models and views                           (Activity 3)
  server/                 Express API                                                 (Activity 5, 6)
    routes/ middleware/ config/ utils/
  database/
    ebarangay.sql         Schema + demo data (import in phpMyAdmin)
    setup.js              Runs the SQL from the command line
  docs/                   ERD, status flow, endpoint table (use these in your PDF)
  tests/                  Unit tests for the pure functions (npm test)
```
The validators, fee rules and status rules in `public/js/utils/` are shared: the browser uses them for instant feedback and the server re-runs them, because the server never trusts the client.

## API
See `docs/endpoints.md`.

## Tests
```
npm test
```

## Tagging your activities in Git
Tag each activity when you finish it, so your repo history matches the brief:
```
git init
git add . && git commit -m "Complete activity 1"
git tag activity-1
...
git push origin main --tags
```
Suggested mapping: 1 = pages and ES6+ code, 2 = `public/js/utils/` and `tests/`, 3 = models/views/controllers split, 4 = clean-up and this README, 5 = `server/` routes and `fetch` calls, 6 = MySQL, login and role checks. Because this project arrives fully built, commit in that order and write your own explanation for each activity before you submit. Your instructor may ask you to walk through the code.

## Troubleshooting
- **"Database is not ready" or `ECONNREFUSED`:** MySQL is not running. Start it in XAMPP.
- **`Access denied for user 'root'`:** set `DB_PASSWORD` in `.env`.
- **Port 3000 already in use:** set `PORT=3001` in `.env`.
- **Port 3306 busy when starting MySQL:** another MySQL service is running. Stop it or change the port in XAMPP and `.env`.
- **Fonts look different offline:** the Google Fonts link needs internet; the app falls back to system fonts.


## Architecture (MVC)

The front end follows the Model-View-Controller pattern, and each part lives in its own folder under `public/js/`.

**Model** (`models/`): The models hold the data and handle all communication with the server. For example, `requestModel.js` sends requests to the API to create, list, cancel and update eBarangay requests, and `authModel.js` handles login, registration and logout. Models never touch the page, so they know nothing about buttons or HTML.

**View** (`views/`): The views only draw things on the screen. For example, `requestView.js` builds the request ticket with its progress tracker, and `dashboardView.js` builds the staff table and status counts. Every piece of user text is escaped before it is shown, and views contain no business rules.

**Controller** (`controllers/`): The controllers connect the two. They listen for clicks and form submissions, validate the input, call the model, and then pass the result to the view. For example, `requestController.js` reads the request form, calls `requestModel.createRequest`, and shows a message when it succeeds.

**Shared rules** (`utils/`): Validation, fee computation and status rules are pure functions with no page or network code. Because of that, the browser uses them for instant feedback and the server uses the same files to check the data again, so the rules are written only once and covered by tests.

**Why this structure:** Keeping drawing, data and logic apart makes each file small and easy to test, and a change in one place (for example, the look of the ticket) does not break the others.