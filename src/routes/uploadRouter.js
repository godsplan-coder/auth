import express from 'express';
import upload from '../middleware/uploadfilesMiddleware.js';
import {protect} from "../middleware/authMiddleware.js";
import {uploadProfileImage} from "../controllers/uploadcontroller.js";



const router = express.Router();
router.post("/profile-image", protect, upload.single("image"), uploadProfileImage);
export default router;