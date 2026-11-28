import express from "express";
import {
  createUserType,
  getUserTypes,
  getUserTypeById,
  updateUserType,
  deleteUserType,
} from "../controllers/UserTypeController.js";

const router = express.Router();
router.post("/", createUserType);
router.get("/", getUserTypes);
router.get("/:id", getUserTypeById);
router.put("/:id", updateUserType);
router.delete("/:id", deleteUserType);
export default router;