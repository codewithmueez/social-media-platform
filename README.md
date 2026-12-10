# CampusBuzz - Connect. Share. Discover campus life

A full stack social media web app where users can register, log in, publish articles with images, like and comment on posts, follow other users, and view profile pages. Posts appear as cards on a responsive feed, and the app includes a dark mode toggle.

Built as a MERN stack course project with a daily GitHub push.

## Tech Stack

- **Frontend:** HTML5, CSS3, Bootstrap 5, JavaScript (ES6), jQuery, React.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Tools:** Git, GitHub, Postman

## Project Structure

- `/client` - React frontend
- `/server` - Express and MongoDB backend

## API Endpoints

### Auth

| Method | Route              | Description                        | Protected |
| ------ | ------------------ | ---------------------------------- | --------- |
| POST   | /api/auth/register | Create a new user, returns a token | No        |
| POST   | /api/auth/login    | Log in, returns a token            | No        |

### Users

| Method | Route                    | Description               | Protected |
| ------ | ------------------------ | ------------------------- | --------- |
| GET    | /api/users/:id           | Profile details and stats | Yes       |
| PUT    | /api/users/:id           | Update own name and bio   | Yes       |
| GET    | /api/users/:id/posts     | A user's posts            | Yes       |
| POST   | /api/users/:id/follow    | Follow or unfollow a user | Yes       |
| GET    | /api/users/:id/followers | List a user's followers   | Yes       |
| GET    | /api/users/:id/following | List who a user follows   | Yes       |

### Posts

| Method | Route                   | Description                     | Protected |
| ------ | ----------------------- | ------------------------------- | --------- |
| GET    | /api/posts              | All posts (optional `?search=`) | Yes       |
| GET    | /api/posts/:id          | One post                        | Yes       |
| POST   | /api/posts              | Create a post with an image     | Yes       |
| PUT    | /api/posts/:id          | Edit own post                   | Yes       |
| DELETE | /api/posts/:id          | Delete own post                 | Yes       |
| POST   | /api/posts/:id/like     | Like or unlike a post           | Yes       |
| GET    | /api/posts/:id/comments | Comments on a post              | Yes       |
| POST   | /api/posts/:id/comments | Add a comment                   | Yes       |

### Comments

| Method | Route             | Description        | Protected |
| ------ | ----------------- | ------------------ | --------- |
| DELETE | /api/comments/:id | Delete own comment | Yes       |

## Running the server

1. `cd server` and `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npm run dev`

## Status

Routing and protected routes complete.
