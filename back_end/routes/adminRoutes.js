import express from "express";
import { getAdminUsers, setUserActive } from "../controllers/AdminController.js";
import { requireAdmin, requireAuthenticated } from "../middleware/auth.js";

const router = express.Router();
router.use(requireAuthenticated, requireAdmin);
router.get("/users", getAdminUsers);
router.patch("/users/:id/active", setUserActive);

export default router;
