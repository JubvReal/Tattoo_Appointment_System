import mongoose from "mongoose";
import PaymentTypes from "../models/PaymentTypeModel.js";

function buildFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam) && String(new mongoose.Types.ObjectId(idParam)) === idParam) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { payment_type_id: Number(idParam) };
  }
  return null;
}

export const createPaymentType = async (req, res) => {
  try {
    const saved = await new PaymentTypes(req.body).save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate payment_type_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getPaymentTypes = async (req, res) => {
  try {
    const items = await PaymentTypes.find().sort({ payment_type_id: 1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPaymentTypeById = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const item = await PaymentTypes.findOne(filter);
    if (!item) return res.status(404).json({ error: "Payment type not found" });
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updatePaymentType = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const updated = await PaymentTypes.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Payment type not found" });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate payment_type_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const deletePaymentType = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const deleted = await PaymentTypes.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: "Payment type not found" });
    res.status(200).json({ message: "Payment type deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};