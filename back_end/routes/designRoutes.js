import express from "express";
import {
  createDesign,
  getDesigns,
  getDesignById,
  updateDesign,
  deleteDesign,
} from "../controllers/DesignController.js";
import { requireAdmin, requireAuthenticated } from "../middleware/auth.js";

const router = express.Router();
router.post("/", requireAuthenticated, requireAdmin, createDesign);
router.get("/", getDesigns);
router.get("/:id", getDesignById);
router.put("/:id", requireAuthenticated, requireAdmin, updateDesign);
router.delete("/:id", requireAuthenticated, requireAdmin, deleteDesign);
export default router;