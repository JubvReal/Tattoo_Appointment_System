import mongoose from "mongoose";

const userTypeSchema = new mongoose.Schema(
  {
    user_type_id: {
      type: Number,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  { timestamps: true }
);

userTypeSchema.pre("save", async function () {
  if (this.isNew && this.user_type_id == null) {
    const lastDoc = await mongoose
      .model("UserTypes")
      .findOne({}, { user_type_id: 1 })
      .sort({ user_type_id: -1 })
      .lean();
    this.user_type_id = lastDoc?.user_type_id ? lastDoc.user_type_id + 1 : 1;
  }
});

const UserTypes = mongoose.model("UserTypes", userTypeSchema);
export default UserTypes;