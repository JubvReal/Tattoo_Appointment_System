import express from "express";
import {
  createPaymentType,
  getPaymentTypes,
  getPaymentTypeById,
  updatePaymentType,
  deletePaymentType,
} from "../controllers/PaymentTypeController.js";
import { requireAdmin, requireAuthenticated } from "../middleware/auth.js";

const router = express.Router();
router.post("/", requireAuthenticated, requireAdmin, createPaymentType);
router.get("/", getPaymentTypes);
router.get("/:id", getPaymentTypeById);
router.put("/:id", requireAuthenticated, requireAdmin, updatePaymentType);
router.delete("/:id", requireAuthenticated, requireAdmin, deletePaymentType);
export default router;