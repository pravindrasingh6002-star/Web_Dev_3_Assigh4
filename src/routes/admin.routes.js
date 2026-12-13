const express = require("express");
const { getDB } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

// RBAC example: only an admin JWT can access this endpoint.
router.get("/users", authenticate, authorize("admin"), async (_req, res, next) => {
  try {
    const users = await getDB().collection("users")
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(users);
  } catch (error) { next(error); }
});

module.exports = router;
