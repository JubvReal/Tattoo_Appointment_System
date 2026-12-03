import express from "express";
import {
  createUserType,
  getUserTypes,
  getUserTypeById,
  updateUserType,
  deleteUserType,
} from "../controllers/UserTypeController.js";
import { requireAdmin, requireAuthenticated } from "../middleware/auth.js";

const router = express.Router();
router.post("/", requireAuthenticated, requireAdmin, createUserType);
router.get("/", getUserTypes);
router.get("/:id", getUserTypeById);
router.put("/:id", requireAuthenticated, requireAdmin, updateUserType);
router.delete("/:id", requireAuthenticated, requireAdmin, deleteUserType);
export default router;