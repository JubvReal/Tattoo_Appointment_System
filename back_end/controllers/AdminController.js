import mongoose from "mongoose";
import Users from "../models/UserModel.js";

function buildUserFilter(idParam) {
  if (
    mongoose.Types.ObjectId.isValid(idParam) &&
    String(new mongoose.Types.ObjectId(idParam)) === idParam
  ) {
    return { _id: idParam };
  }
  if (/^\d+$/.test(idParam)) {
    return { user_id: Number(idParam) };
  }
  return null;
}

export const getAdminUsers = async (_req, res) => {
  try {
    const users = await Users.find().sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const setUserActive = async (req, res) => {
  const active = req.body?.active;
  if (typeof active !== "boolean") {
    return res.status(400).json({ error: "active must be true or false" });
  }

  const filter = buildUserFilter(req.params.id);
  if (!filter) {
    return res.status(400).json({ error: "Invalid user ID format" });
  }

  try {
    const user = await Users.findOne(filter);
    if (!user) {
      return res.status(404).json({ error: "User account not found" });
    }

    if (
      !active &&
      Number(user.user_id) === Number(req.authUser.user_id)
    ) {
      return res.status(400).json({ error: "You cannot deactivate your own account" });
    }

    if (!active && Number(user.user_type_id) === 3) {
      const activeAdmins = await Users.countDocuments({
        user_type_id: 3,
        is_active: { $ne: false },
      });
      if (activeAdmins <= 1) {
        return res.status(409).json({ error: "The last active admin cannot be deactivated" });
      }
    }

    user.is_active = active;
    await user.save();
    return res.status(200).json(user);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

