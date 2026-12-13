require("dotenv").config();

const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const { connectDB } = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const noteRoutes = require("./src/routes/notes.routes");
const adminRoutes = require("./src/routes/admin.routes");
const { authenticateSocket } = require("./src/middleware/socketAuth");
const { events } = require("./src/events");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Secure Connect API is running",
    endpoints: ["/api/auth/signup", "/api/auth/login", "/api/notes", "/api/admin/users"]
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

io.use(authenticateSocket);

io.on("connection", (socket) => {
  const user = socket.user;
  console.log(`User connected: ${user.username} (${socket.id})`);
  socket.join("general");

  socket.on("chat:message", (payload = {}) => {
    const message = String(payload.message || "").trim();
    if (!message || message.length > 1000) {
      socket.emit("chat:error", { message: "Message must contain 1–1000 characters." });
      return;
    }

    const chatMessage = {
      username: user.username,
      message,
      sentAt: new Date().toISOString()
    };
    io.to("general").emit("chat:message", chatMessage);
    events.emit("chatMessage", chatMessage);
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${user.username}`);
  });
});

events.on("userRegistered", ({ username }) => {
  console.log(`[event] New user registered: ${username}`);
});
events.on("noteCreated", ({ username, title }) => {
  console.log(`[event] ${username} created note: ${title}`);
});
events.on("chatMessage", ({ username, message }) => {
  console.log(`[event] chat message from ${username}: ${message}`);
});

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDB();
    server.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not start server:", error.message);
    process.exit(1);
  }
}

start();
