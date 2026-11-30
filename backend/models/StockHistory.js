import mongoose from "mongoose";
export default mongoose.model(
  "StockHistory",
  new mongoose.Schema(
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      productName: String,
      locationId: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
      change: Number,
      quantityAfter: Number,
      reason: String,
      reference: String,
    },
    { timestamps: true },
  ),
);
