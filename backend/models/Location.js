import mongoose from "mongoose";
export default mongoose.model(
  "Location",
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      code: { type: String, unique: true },
      type: { type: String, enum: ["Store", "Warehouse"], default: "Store" },
      address: String,
      manager: String,
      phone: String,
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
  ),
);
