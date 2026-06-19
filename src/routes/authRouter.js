import express from "express";
import {
  register,
  login,
  getMe,
  refreshAccessToken,
  logout,
  changePassword,
} from "../controllers/authcontroller.js";
import {protect} from "../middleware/authMiddleware.js";
import { body } from "express-validator";
import {registerValidationRules, loginValidationRules} from "../middleware/validationMiddleware.js";
const router = express.Router();

router.post("/register", registerValidationRules(), register);
router.post("/login", loginValidationRules(), login);
router.put("/change-password", protect, changePassword);
router.get("/getMe",protect,getMe);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", logout);

export default router;
