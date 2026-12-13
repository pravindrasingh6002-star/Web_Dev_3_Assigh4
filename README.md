# Lab 4 — Secure Connect and Communication Platform

A Node.js + Express backend implementing signup/login, bcrypt password hashing, JWT authentication, protected Notes CRUD, role-based access control, Socket.IO chat, dotenv configuration and Node.js EventEmitter events.

## 1. Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- Postman (or Thunder Client) for API testing

## 2. Setup

Open this project folder in VS Code terminal:

```bash
npm install
```

Copy `.env.example` to `.env` and update the values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=secure_connect
JWT_SECRET=use_a_long_random_secret_here
JWT_EXPIRES_IN=1d
```

Start MongoDB, then run:

```bash
npm start
```

Expected terminal message:

```text
Connected to MongoDB database: secure_connect
Server listening at http://localhost:5000
```

## 3. API testing in Postman

Base URL: `http://localhost:5000`

### A. Signup

- Method: `POST`
- URL: `/api/auth/signup`
- Body → raw → JSON:

```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

Expected: `201 Created`, with `message: "User registered"`.

### B. Login

- Method: `POST`
- URL: `/api/auth/login`
- Body → raw → JSON:

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```

Expected: `200 OK`, `message: "Login successful"` and a JWT `token`.

Copy the token. For protected requests add this header:

```text
Authorization: Bearer PASTE_TOKEN_HERE
```

### C. Protected Notes API

**List notes**
- `GET /api/notes`
- Add the Authorization header.
- Expected: `200 OK` and an array containing only your notes.

**Create note**
- `POST /api/notes`
- Authorization header required.
- Body:

```json
{
  "title": "My First Note",
  "content": "This is my first note of web dev."
}
```

Expected: `201 Created` and the new note.

**Update note**
- `PUT /api/notes/NOTE_ID`
- Authorization header required.
- Body:

```json
{
  "title": "Updated Note",
  "content": "Updated note content"
}
```

**Delete note**
- `DELETE /api/notes/NOTE_ID`
- Authorization header required.

Try `GET /api/notes` without a token. Expected: `401 Unauthorized` with `{"message":"No token provided"}`.

### D. Role-based access control (RBAC)

`GET /api/admin/users` is restricted to users with the `admin` role. New signups are assigned the `user` role automatically.

For a local lab demonstration only, you can promote a test account directly in MongoDB Compass or mongosh:

```javascript
use secure_connect
db.users.updateOne(
  { email: "victor@example.com" },
  { $set: { role: "admin" } }
)
```

Log in again to receive a JWT containing the updated role, then call `GET /api/admin/users` with that token. A normal `user` token receives `403 Forbidden`.

Do not expose a public endpoint that lets users change their own role.

## 4. Real-time chat (Socket.IO)

The Socket.IO server uses the same JWT authentication. Connect a Socket.IO client to:

```text
http://localhost:5000
```

Provide the token in the Socket.IO handshake auth object:

```javascript
const { io } = require("socket.io-client");

const socket = io("http://localhost:5000", {
  auth: { token: "PASTE_TOKEN_HERE" }
});

socket.on("connect", () => {
  console.log("Connected:", socket.id);
  socket.emit("chat:message", { message: "Hello team!" });
});

socket.on("chat:message", (data) => console.log("New message:", data));
socket.on("chat:error", (error) => console.error(error));
```

For a separate test client, install the client package in a separate folder with `npm install socket.io-client`, or use a Socket.IO-compatible client. The server joins authenticated clients to the `general` room and broadcasts messages to that room.

## 5. EventEmitter events

The app emits and logs:
- `userRegistered` after a successful signup
- `noteCreated` after a note is created
- `chatMessage` when a chat message is broadcast

These appear in the server terminal with an `[event]` prefix.

## 6. Main project structure

```text
secure-connect-platform/
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── config/db.js
    ├── events.js
    ├── middleware/
    │   ├── auth.js
    │   └── socketAuth.js
    └── routes/
        ├── auth.routes.js
        ├── notes.routes.js
        └── admin.routes.js
```

## 7. Lab checklist

- [ ] Install Node.js and MongoDB / configure Atlas
- [ ] Copy `.env.example` to `.env` and set a strong JWT secret
- [ ] Run `npm install`
- [ ] Run `npm start`
- [ ] Test signup and login
- [ ] Test Notes API with and without JWT
- [ ] Test note create, list, update and delete
- [ ] Demonstrate normal-user denial on the admin endpoint
- [ ] Connect two authenticated Socket.IO clients and exchange messages
- [ ] Capture Postman and terminal screenshots for submission

## Notes

- Passwords are stored as bcrypt hashes, never as plain text.
- JWTs are verified on protected HTTP routes and Socket.IO connections.
- Each user can access and modify only their own notes.
- New accounts receive the `user` role; admin promotion is a controlled database operation for demonstration.
- Keep `.env` private and never submit real secrets.
