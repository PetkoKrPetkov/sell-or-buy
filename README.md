# Sell-or-Buy

A web app for sale listings: users register, publish an item with price, year, material and picture address, and edit or
delete their own items. It is a study project from a course at SoftUni, written in March and April 2024 with Angular,
Express and MongoDB. In December 2026 it got security fixes and tests.

It is a learning exercise, not a finished product. It runs on your own computer only: the addresses of the database, the
API and the client are fixed in the code. The code has no demo accounts and no sample items, so register your own user
after the start.

## Quick start

You need:

- Node.js 20.6 or newer
- MongoDB running on `localhost:27017`. The app creates the database `sell-or-buy` itself.

```sh
git clone https://github.com/PetkoKrPetkov/sell-or-buy.git
cd sell-or-buy
```

### 1. API (`server`, port 3030)

```sh
cd server
npm install
cp .env.example .env
```

Open `.env` and set `JWT_SECRET`, the only setting. This prints a random value:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```sh
npm start
```

The API prints `DB Ready` and `REST Service started on port 3030`. If MongoDB does not run, it prints
`Error connecting to database` after about 30 seconds and nothing works. Stop it with Ctrl+C, start
MongoDB and run `npm start` again.

### 2. Client (repository root, port 4200)

In a second terminal, from the root of the repository:

```sh
npm install
npm start
```

Open <http://localhost:4200>.

## Pages

| Address | Who | What |
|---|---|---|
| `/home-page` | everyone | the last four items |
| `/auth/login`, `/auth/register` | guests | |
| `/catalog` | logged in | all items |
| `/catalog/:id` | logged in | one item; its owner sees edit and delete |
| `/catalog/:id/edit` | logged in | edit form; the server accepts a change only from the owner |
| `/create` | logged in | new item |
| `/auth/profile` | logged in | your e-mail and your items |

A guest who opens a page for logged-in users is sent to the home page.

## Checks and errors

- Login: both fields are required, the e-mail needs a valid form, the password at least 3 characters.
- Register: all fields are required, the e-mail needs a valid form and the two passwords must be equal. There is no
  minimum length, so a shorter password can be registered but not used in the login form.
- Create and edit: all fields are required.
- The server also checks that the year is between 1950 and 2050 and the price is at least 0.01.
- An error from the server opens the page `/error` with its message. When the login is no longer valid, the login page
  opens without a message.

## Tests and build

| Where | Command | Result on 25.12.2026 |
|---|---|---|
| `server` | `npm test` | passes; needs no MongoDB |
| root | `npm test` | passes; opens Chrome and keeps running. For one run without a window: `npx ng test --watch=false --browsers=ChromeHeadless` |
| root | `npm run build` | passes, with a warning about the bundle size; the result is in `dist/sell-or-buy` |

The full app with a real MongoDB was not started for this check.

## Known gaps

- Logout only clears the browser. The client does not call `/users/logout`, so the token stays valid until it expires
  after one day. The server keeps its list of cancelled tokens in memory only.
- The API gives all items to everyone (`GET /data/catalog`), also without login.
- Delete works at once, without a question.
- Some `console.log` calls remain in the client. They write form values and items to the browser console.
- `angular.json` has the usage statistics of the Angular CLI turned on. `npx ng analytics disable` turns them off
  in that file.
- The addresses are fixed in the code: `server/index.js` (database, port 3030, allowed client address) and
  `src/app/app.interceptor.ts` (address of the API). There is no deployment set-up.
- Some files of the server are named `furniture`, after the exercise they come from. They handle the items.
- The dependencies are old (Angular 16) and `npm audit` reports known vulnerabilities, also in the server.

## Folders

| Folder | Content |
|---|---|
| `src/app` | the Angular client: `auth`, `core` (header, footer, error), `feature` (pages), `shared` |
| `server` | the API: Express, Mongoose, bcrypt, JSON Web Token |
| `server/test` | tests of the API |

The repository has no licence file.
