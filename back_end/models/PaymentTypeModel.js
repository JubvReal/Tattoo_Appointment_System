import mongoose from "mongoose";

const paymentTypeSchema = new mongoose.Schema(
  {
    payment_type_id: {
      type: Number,
      unique: true,
      index: true,
    },
    payment_method: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

paymentTypeSchema.pre("save", async function () {
  if (this.isNew && this.payment_type_id == null) {
    const lastDoc = await mongoose
      .model("PaymentTypes")
      .findOne({}, { payment_type_id: 1 })
      .sort({ payment_type_id: -1 })
      .lean();
    this.payment_type_id = lastDoc?.payment_type_id ? lastDoc.payment_type_id + 1 : 1;
  }
});

const PaymentTypes = mongoose.model("PaymentTypes", paymentTypeSchema);
export default PaymentTypes;