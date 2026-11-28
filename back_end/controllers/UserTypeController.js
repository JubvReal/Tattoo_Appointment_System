import mongoose from "mongoose";
import UserTypes from "../models/UserTypeModel.js";

function buildFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam) && String(new mongoose.Types.ObjectId(idParam)) === idParam) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { user_type_id: Number(idParam) };
  }
  return null;
}

export const createUserType = async (req, res) => {
  try {
    const saved = await new UserTypes(req.body).save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "User type already exists" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getUserTypes = async (req, res) => {
  try {
    const items = await UserTypes.find().sort({ user_type_id: 1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserTypeById = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const item = await UserTypes.findOne(filter);
    if (!item) return res.status(404).json({ error: "User type not found" });
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateUserType = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const updated = await UserTypes.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "User type not found" });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate user_type_id or name" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const deleteUserType = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const deleted = await UserTypes.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: "User type not found" });
    res.status(200).json({ message: "User type deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};