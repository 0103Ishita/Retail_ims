import mongoose from "mongoose";
export default mongoose.model(
  "User",
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      email: { type: String, unique: true, required: true },
      password: { type: String, required: true },
      role: {
        type: String,
        enum: ["Admin", "Manager", "Inventory Staff", "Sales Staff"],
        default: "Inventory Staff",
      },
      locationId: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
  ),
);
