import mongoose from "mongoose";

const designSchema = new mongoose.Schema(
  {
    design_id: {
      type: Number,
      unique: true,
      index: true,
    },
    design_type: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    artist_id: {
      type: Number,
      index: true,
    },
    price: {
      type: Number,
      min: 0,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    image_url: {
      type: String,
      trim: true,
      default: "",
    },
    placement: {
      type: String,
      trim: true,
      default: "",
    },
    size: {
      type: String,
      trim: true,
      default: "",
    },
    estimated_hours: {
      type: Number,
      min: 0,
      default: 1,
    },
  },
  { timestamps: true }
);

designSchema.pre("save", async function () {
  if (this.isNew && this.design_id == null) {
    const lastDoc = await mongoose
      .model("Designs")
      .findOne({}, { design_id: 1 })
      .sort({ design_id: -1 })
      .lean();
    this.design_id = lastDoc?.design_id ? lastDoc.design_id + 1 : 1;
  }
});

const Designs = mongoose.model("Designs", designSchema);
export default Designs;