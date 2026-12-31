# Student Admin Dashboard

A small dashboard where an admin can log in and manage students.
Built as my internship trial project.

## Live demo
- App: [Vercel](https://student-admin-zeta.vercel.app/)
- Backend check: [Render](https://student-admin-7jve.onrender.com/api/health)

Note: the backend is on a free plan, so the first request can take a minute.

## What it does
- Sign up and log in
- Add, edit and delete students
- Search by name
- 8 students per page, with arrows and page jump
- Shows each student's initials in a circle

## Built with
React (Vite), Node, Express, MySQL

## Run it on your computer
You need Node (20.19 or newer) and MySQL.

1. Run `server/schema.sql` in MySQL.
2. Create `server/.env`:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_admin
DB_SSL=false
CLIENT_URL=http://localhost:5173
JWT_SECRET=any_long_random_text
```

3. Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

4. Start the backend:

```
cd server
npm install
npm run dev
```

5. In a second terminal, start the frontend:

```
cd client
npm install
npm run dev
```

Then open http://localhost:5173
