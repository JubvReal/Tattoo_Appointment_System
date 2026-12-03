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

export const getUsers = async (_req, res) => {
  try {
    const users = await Users.find({ is_active: { $ne: false } })
      .select("user_id user_type_id first_name last_name")
      .sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const filter = buildUserFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({
        error: "Invalid ID format. Provide a valid MongoDB _id or numeric user_id.",
      });
    }

    const user = await Users.findOne({
      ...filter,
      is_active: { $ne: false },
    }).select("user_id user_type_id first_name last_name");
    if (!user) {
      return res.status(404).json({ error: "User record not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

