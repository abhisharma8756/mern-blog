# Inkwell — MERN Stack Blog Platform

A full-stack blog application built with MongoDB, Express, React and Node.js.

## Features

- **Auth**: register/login with JWT, profile editing, password change
- **Blogs**: create, edit, delete; save as draft or submit for admin review
- **Publish workflow**: `draft → pending → published` (or `rejected` with a reason). Admin posts publish instantly.
- **Categories**: browse blogs by category
- **Comments**: logged-in users can comment on published blogs; comment author, blog owner, or admin can delete
- **Likes** on published blogs
- **Admin panel**:
  - Dashboard with site-wide stats
  - Manage every blog regardless of author — publish, unpublish, reject (with reason), or delete
  - Manage users — promote/demote admin role, ban/unban
  - Manage categories — create, edit, delete

## Tech stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt
- **Frontend**: React (Vite), React Router, Tailwind CSS, Axios

## Project structure

```
mern-blog/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── seed.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── components/
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   ├── App.jsx
    │   └── main.jsx
    └── .env.example
```

## Setup

### Prerequisites
- Node.js 18+
- A MongoDB instance (local `mongod`, or a free MongoDB Atlas cluster)

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env: set MONGO_URI to your MongoDB connection string, and set a real JWT_SECRET
npm install
npm run dev        # starts on http://localhost:5000
```

Optional — seed a default admin account and starter categories:

```bash
node seed.js
# creates admin@example.com / Admin@123
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env    # defaults to http://localhost:5000/api, adjust if needed
npm install
npm run dev         # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

## How the publish workflow works

- A regular user writing a post can **Save as draft** (private) or **Submit for review** (status `pending`).
- An **admin** reviewing pending posts can Publish, Reject (with a reason shown to the author), or delete any post from **Admin → Manage Blogs**.
- If an author edits a previously published or rejected post, it automatically goes back to `pending` (or `draft`) so the admin can re-review it — this prevents silent edits to already-approved content.
- Posts written by an **admin** publish immediately, without needing review.
- Admin can also **unpublish** any live post at any time.

## Notes / next steps you may want to add

- Rich text editor (e.g. TipTap or React Quill) instead of the plain textarea for blog content
- Image uploads (e.g. Cloudinary/S3) instead of pasting cover image URLs
- Email verification / password reset flow
- Pagination for the admin users list, and search/filter on admin blogs by author
