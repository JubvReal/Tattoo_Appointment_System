import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    user_id: {
      type: Number,
      unique: true,
    },
    user_type_id: {
      type: Number,
      required: [true, "user_type_id is required"],
    },
    first_name: {
      type: String,
      required: [true, "first_name is required"],
      trim: true,
    },
    middle_name: {
      type: String,
      trim: true,
      default: "",
    },
    last_name: {
      type: String,
      required: [true, "last_name is required"],
      trim: true,
    },
    gender: {
      type: String,
      trim: true,
      default: "",
    },
    birth_date: {
      type: Date,
    },
    address: {
      type: String,
      maxlength: [250, "address cannot exceed 250 characters"],
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password_hash: {
      type: String,
      select: false,
    },
    phone_number: {
      type: String,
      trim: true,
      default: "",
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (document, result) => {
        delete result.password_hash;
        return result;
      },
    },
  }
);

userSchema.pre("save", async function () {
  if (this.user_id === undefined || this.user_id === null) {
    const latestUser = await mongoose
      .model("Users")
      .findOne({}, { user_id: 1 })
      .sort({ user_id: -1 })
      .lean();
    const nextId =
      latestUser && typeof latestUser.user_id === "number"
        ? latestUser.user_id + 1
        : 1;
    this.user_id = nextId;
  }
});

export default mongoose.model("Users", userSchema);