import express from "express";
import {
  createPaymentType,
  getPaymentTypes,
  getPaymentTypeById,
  updatePaymentType,
  deletePaymentType,
} from "../controllers/PaymentTypeController.js";

const router = express.Router();
router.post("/", createPaymentType);
router.get("/", getPaymentTypes);
router.get("/:id", getPaymentTypeById);
router.put("/:id", updatePaymentType);
router.delete("/:id", deletePaymentType);
export default router;