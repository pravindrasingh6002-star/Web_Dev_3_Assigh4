const jwt = require("jsonwebtoken");

function authenticateSocket(socket, next) {
  const token = socket.handshake.auth && socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication required: provide a JWT token"));

  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (_error) {
    next(new Error("Invalid or expired JWT token"));
  }
}

module.exports = { authenticateSocket };
