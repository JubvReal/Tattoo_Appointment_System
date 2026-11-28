import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    appointment_id: {
      type: Number,
      unique: true,
      index: true,
    },
    client_id: {
      type: Number,
      required: true,
      index: true,
    },
    artist_id: {
      type: Number,
      required: true,
      index: true,
    },
    design_id: {
      type: Number,
      required: true,
      index: true,
    },
    payment_type_id: {
      type: Number,
      required: true,
      index: true,
    },
    start_datetime: {
      type: Date,
      required: true,
    },
    end_datetime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      trim: true,
      default: "Pending",
    },
    decline_note: {
      type: String,
      trim: true,
      default: "",
    },
    deposit_required: {
      type: Number,
      min: 0,
      default: 0,
    },
    amount_paid: {
      type: Number,
      min: 0,
      default: 0,
    },
    payment_date: {
      type: Date,
      default: null,
    },
    payment_method: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

appointmentSchema.pre("save", async function () {
  if (this.isNew && this.appointment_id == null) {
    const lastDoc = await mongoose
      .model("Appointments")
      .findOne({}, { appointment_id: 1 })
      .sort({ appointment_id: -1 })
      .lean();
    this.appointment_id = lastDoc?.appointment_id ? lastDoc.appointment_id + 1 : 1;
  }
});

const Appointments = mongoose.model("Appointments", appointmentSchema);
export default Appointments;