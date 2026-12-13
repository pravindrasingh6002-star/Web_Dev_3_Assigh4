const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { authenticate } = require("../middleware/auth");
const { events } = require("../events");

const router = express.Router();
router.use(authenticate);

function validId(id) {
  return ObjectId.isValid(id);
}

// GET /api/notes - list only the signed-in user's notes
router.get("/", async (req, res, next) => {
  try {
    const notes = await getDB().collection("notes")
      .find({ ownerId: req.user.id })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(notes);
  } catch (error) { next(error); }
});

// POST /api/notes - create a note
router.post("/", async (req, res, next) => {
  try {
    const { title, content } = req.body || {};
    if (!title || !content) return res.status(400).json({ message: "title and content are required" });

    const note = {
      title: String(title).trim(),
      content: String(content).trim(),
      ownerId: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    if (!note.title || !note.content) return res.status(400).json({ message: "title and content cannot be empty" });

    const result = await getDB().collection("notes").insertOne(note);
    events.emit("noteCreated", { username: req.user.username, title: note.title });
    res.status(201).json({ _id: result.insertedId, ...note });
  } catch (error) { next(error); }
});

// PUT /api/notes/:id - update an owned note
router.put("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
    const { title, content } = req.body || {};
    const updates = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (content !== undefined) updates.content = String(content).trim();
    if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide title or content to update" });
    updates.updatedAt = new Date();

    const result = await getDB().collection("notes").findOneAndUpdate(
      { _id: new ObjectId(req.params.id), ownerId: req.user.id },
      { $set: updates },
      { returnDocument: "after" }
    );
    if (!result) return res.status(404).json({ message: "Note not found" });
    res.json(result);
  } catch (error) { next(error); }
});

// DELETE /api/notes/:id - delete an owned note
router.delete("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid note id" });
    const result = await getDB().collection("notes").deleteOne({
      _id: new ObjectId(req.params.id),
      ownerId: req.user.id
    });
    if (!result.deletedCount) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted successfully" });
  } catch (error) { next(error); }
});

module.exports = router;
