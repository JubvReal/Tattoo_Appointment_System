import mongoose from "mongoose";
import Appointments from "../models/AppointmentModel.js";

function buildFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam) && String(new mongoose.Types.ObjectId(idParam)) === idParam) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { appointment_id: Number(idParam) };
  }
  return null;
}

export const createAppointment = async (req, res) => {
  try {
    const saved = await new Appointments(req.body).save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate appointment_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const getAppointments = async (req, res) => {
  try {
    const items = await Appointments.find().sort({ start_datetime: 1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const item = await Appointments.findOne(filter);
    if (!item) return res.status(404).json({ error: "Appointment not found" });
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateAppointment = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const updated = await Appointments.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Appointment not found" });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate appointment_id" });
    }
    res.status(400).json({ error: error.message });
  }
};

export const deleteAppointment = async (req, res) => {
  try {
    const filter = buildFilter(req.params.id);
    if (!filter) return res.status(400).json({ error: "Invalid ID format" });
    const deleted = await Appointments.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: "Appointment not found" });
    res.status(200).json({ message: "Appointment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};