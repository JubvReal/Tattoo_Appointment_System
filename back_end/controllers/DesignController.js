import mongoose from "mongoose";
import Designs from "../models/DesignModel.js";

function buildFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam) && String(new mongoose.Types.ObjectId(idParam)) === idParam) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { design_id: Number(idParam) };
  }
  return null;
}

export const createDesign = async (req, res) => {
  try {
    const saved = await new Designs(req.body).save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate design_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getDesigns = async (req, res) => {
  try {
    const items = await Designs.find().sort({ design_id: 1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDesignById = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const item = await Designs.findOne(filter);
    if (!item) return res.status(404).json({ error: "Design not found" });
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDesign = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const updated = await Designs.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Design not found" });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate design_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const deleteDesign = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const deleted = await Designs.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: "Design not found" });
    res.status(200).json({ message: "Design deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};