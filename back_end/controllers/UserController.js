import mongoose from "mongoose";
import Users from "../models/UserModel.js";

function buildUserFilter(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam) && String(new mongoose.Types.ObjectId(idParam)) === idParam) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { user_id: Number(idParam) };
  }
  return null;
}

// CREATE: Add a new user record
export const createUser = async (req, res) => {
  try {
    const newUser = new Users(req.body);
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "A user with that email or user_id already exists",
      });
    }
    res.status(400).json({ error: error.message });
  }
};

// READ: Get all user records
export const getUsers = async (req, res) => {
  try {
    const users = await Users.find().sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ: Get a single user record by MongoDB _id or numeric user_id
export const getUserById = async (req, res) => {
  try {
    const filter = buildUserFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({
        error: "Invalid ID format. Provide a valid MongoDB _id or numeric user_id.",
      });
    }

    const user = await Users.findOne(filter);
    if (!user) {
      return res.status(404).json({ error: "User record not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE: Update a user record by MongoDB _id or numeric user_id
export const updateUser = async (req, res) => {
  try {
    const filter = buildUserFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({
        error: "Invalid ID format. Provide a valid MongoDB _id or numeric user_id.",
      });
    }

    const updatedUser = await Users.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedUser) {
      return res.status(404).json({ error: "User record not found" });
    }
    res.status(200).json(updatedUser);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Email or user_id already in use",
      });
    }
    res.status(400).json({ error: error.message });
  }
};

// DELETE: Delete a user record by MongoDB _id or numeric user_id
export const deleteUser = async (req, res) => {
  try {
    const filter = buildUserFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({
        error: "Invalid ID format. Provide a valid MongoDB _id or numeric user_id.",
      });
    }

    const deletedUser = await Users.findOneAndDelete(filter);
    if (!deletedUser) {
      return res.status(404).json({ error: "User record not found" });
    }
    res.status(200).json({ message: "User record deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};