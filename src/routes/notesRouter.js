import express from "express";
import {protect} from "../middleware/authMiddleware.js";
import { createNote, getNotes,updateNote,deleteNote } from "../controllers/notecontroller.js";
import { noteValidationRules } from "../middleware/noteValidationMiddleware.js";


const router = express.Router();
router.post("/", protect, noteValidationRules, createNote);
router.get("/", protect, getNotes);
router.put("/:id", protect, noteValidationRules, updateNote);
router.delete("/:id", protect, noteValidationRules, deleteNote);
export default router;