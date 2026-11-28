import express from "express";
import {
  createDesign,
  getDesigns,
  getDesignById,
  updateDesign,
  deleteDesign,
} from "../controllers/DesignController.js";

const router = express.Router();
router.post("/", createDesign);
router.get("/", getDesigns);
router.get("/:id", getDesignById);
router.put("/:id", updateDesign);
router.delete("/:id", deleteDesign);
export default router;