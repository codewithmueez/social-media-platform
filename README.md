# CampusBuzz

**Connect. Share. Discover campus life.**

CampusBuzz is a full stack social publishing platform for students. Users register, publish articles with cover images, like and comment on posts, follow other students and browse profiles, in a clean responsive interface with a dark mode.

Built as a MERN stack (MongoDB, Express, React, Node) course project, with a daily GitHub push over 25 days.

## Screenshots

| Feed (light)                                           | Feed (dark)                                          |
| ------------------------------------------------------ | ---------------------------------------------------- |
| ![Feed in light mode](docs/screenshots/feed-light.png) | ![Feed in dark mode](docs/screenshots/feed-dark.png) |

| Post page                                             | Profile                                                  |
| ----------------------------------------------------- | -------------------------------------------------------- |
| ![Post page with comments](docs/screenshots/post.png) | ![Profile with statistics](docs/screenshots/profile.png) |

| Create post                                                         | Mobile                                      |
| ------------------------------------------------------------------- | ------------------------------------------- |
| ![Create post with image preview](docs/screenshots/create-post.png) | ![Mobile view](docs/screenshots/mobile.png) |

## Features

- **Authentication:** register and login with validation, bcrypt password hashing, JWT sessions, protected routes
- **Posts:** create posts with a title, article text and image upload (with preview); edit and delete your own posts; feed of post cards; single post page
- **Search:** filter the feed by title or author
- **Likes:** like and unlike, one like per user, instant update with rollback if the request fails
- **Comments:** add comments, delete your own
- **Profiles:** details, statistics table, editable name and bio, the user's posts
- **Follow system:** follow and unfollow with live counts, clickable followers and following lists with search
- **Dark mode:** toggle on every page, remembered between visits, follows the system setting on first visit
- **Responsive and accessible:** mobile menu, skip link, labelled forms, visible focus, reduced-motion support

## Tech stack

| Layer             | Technology                                                                          |
| ----------------- | ----------------------------------------------------------------------------------- |
| Frontend          | React (Vite), React Router, Context API, Bootstrap 5, custom CSS with CSS variables |
| Backend           | Node.js, Express.js                                                                 |
| Database          | MongoDB, Mongoose                                                                   |
| Auth and security | bcryptjs, JSON Web Tokens, server-side validation, CORS                             |
| File upload       | multer                                                                              |
| Tools             | Git, GitHub, Postman, ESLint                                                        |

An early HTML, CSS, Bootstrap, JavaScript and jQuery prototype (Days 2 to 9) is kept in `client-prototype/`.

## Project structure

```
social-media-platform/
├── client/               React frontend
│   └── src/              components, context, hooks, pages, utils
├── client-prototype/     early HTML / CSS / jQuery version
├── server/
│   ├── config/           database connection
│   ├── middleware/       auth, upload, logger, error handler
│   ├── models/           User, Post, Comment
│   ├── routes/           auth, users, posts, comments
│   ├── seed.js           demo data for local development
│   └── server.js
└── docs/screenshots/
```

## Getting started

**Requirements:** Node.js 20 or newer, and a MongoDB database (a free MongoDB Atlas cluster or a local install).

```bash
git clone https://github.com/codewithmueez/social-media-platform.git
cd social-media-platform
```

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and fill in your values (see the table below). Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then start the API:

```bash
npm run dev
```

It runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The API address defaults to `http://localhost:5000`. To change it, copy `client/.env.example` to `client/.env`.

### 3. Demo data (optional)

```bash
cd server
node seed.js
```

This creates three demo users, six posts, likes and comments. Log in with `alikhan@demo.campusbuzz.test` and password `Demo12345`. These accounts are for local development only.

## Environment variables

**server/.env**

| Variable         | Description                                            |
| ---------------- | ------------------------------------------------------ |
| `PORT`           | Port for the API (default 5000)                        |
| `MONGO_URI`      | MongoDB connection string                              |
| `JWT_SECRET`     | Long random secret used to sign tokens                 |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d`                       |
| `CLIENT_URL`     | Allowed frontend address(es) for CORS, comma separated |

**client/.env**

| Variable       | Description                                          |
| -------------- | ---------------------------------------------------- |
| `VITE_API_URL` | Address of the API (default `http://localhost:5000`) |

Never commit a real `.env` file. Vite variables are public, so they must never hold secrets.

## API endpoints

All routes except register and login need the header `Authorization: Bearer <token>`.

### Auth

| Method | Route              | Description                    | Protected |
| ------ | ------------------ | ------------------------------ | --------- |
| POST   | /api/auth/register | Create a user, returns a token | No        |
| POST   | /api/auth/login    | Log in, returns a token        | No        |

### Users

| Method | Route                    | Description                    | Protected |
| ------ | ------------------------ | ------------------------------ | --------- |
| GET    | /api/users/:id           | Profile details and statistics | Yes       |
| PUT    | /api/users/:id           | Update own name and bio        | Yes       |
| GET    | /api/users/:id/posts     | A user's posts                 | Yes       |
| POST   | /api/users/:id/follow    | Follow or unfollow             | Yes       |
| GET    | /api/users/:id/followers | List followers                 | Yes       |
| GET    | /api/users/:id/following | List who a user follows        | Yes       |

### Posts

| Method | Route                   | Description                               | Protected |
| ------ | ----------------------- | ----------------------------------------- | --------- |
| GET    | /api/posts              | All posts (optional `?search=`)           | Yes       |
| GET    | /api/posts/:id          | One post                                  | Yes       |
| POST   | /api/posts              | Create a post (multipart, optional image) | Yes       |
| PUT    | /api/posts/:id          | Edit own post                             | Yes       |
| DELETE | /api/posts/:id          | Delete own post                           | Yes       |
| POST   | /api/posts/:id/like     | Like or unlike                            | Yes       |
| GET    | /api/posts/:id/comments | Comments on a post                        | Yes       |
| POST   | /api/posts/:id/comments | Add a comment                             | Yes       |

### Comments

| Method | Route             | Description        | Protected |
| ------ | ----------------- | ------------------ | --------- |
| DELETE | /api/comments/:id | Delete own comment | Yes       |

A Postman collection is included in `server/` (if present).

## Security notes

- Passwords are hashed with bcrypt and never returned by the API
- Login errors are identical for a wrong email and a wrong password
- Every protected route checks the JWT, and owners are verified on the server (`403` otherwise)
- Input is validated again on the server, even though the forms validate too
- Uploads are limited to 2 MB and four image types, saved under random filenames
- React escapes user text, so posts and comments cannot inject HTML
- CORS only allows the configured frontend address

## Known limitations

- Uploaded images are saved on the server's local disk (`server/uploads/`), which suits local use. A hosted version would need cloud storage.
- No email verification or password reset
- The feed has no pagination yet
- The token is stored in `localStorage`
- No automated tests, only manual and Postman testing

## Possible next steps

Following-only feed, notifications for likes, comments and follows, pagination or infinite scroll, cloud image storage, deployment, automated tests.

## Course topics covered

| Topic                                 | Where                                          |
| ------------------------------------- | ---------------------------------------------- |
| HTML, forms, tables                   | `client-prototype/`                            |
| CSS, CSS variables, Bootstrap         | `client-prototype/`, `client/src/index.css`    |
| JavaScript, DOM, events, jQuery, APIs | `client-prototype/`                            |
| Node.js, Express, middleware          | `server/`                                      |
| MongoDB and Mongoose                  | `server/models/`                               |
| React, hooks, router, context         | `client/src/`                                  |
| Authentication                        | `server/routes/auth.js`, `client/src/context/` |
| Git and GitHub                        | daily commits                                  |

## Author

Muhmmad Mueez Sami & Raheel Arshad| Full Stack | 3rd Semester
