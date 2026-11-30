import mongoose from "mongoose";
export default mongoose.model(
  "StockTransfer",
  new mongoose.Schema(
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      fromLocation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location",
        required: true,
      },
      toLocation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location",
        required: true,
      },
      quantity: { type: Number, min: 1, required: true },
      status: {
        type: String,
        enum: ["Completed", "Pending", "Cancelled"],
        default: "Completed",
      },
      notes: String,
    },
    { timestamps: true },
  ),
);
