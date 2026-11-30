import mongoose from "mongoose";
export default mongoose.model(
  "Inventory",
  new mongoose.Schema(
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      locationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Location",
        required: true,
      },
      quantity: { type: Number, default: 0, min: 0 },
      reservedQuantity: { type: Number, default: 0, min: 0 },
      minStockLevel: { type: Number, default: 5, min: 0 },
    },
    { timestamps: true },
  ),
);
