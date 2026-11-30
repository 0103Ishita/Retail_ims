import mongoose from "mongoose";
export default mongoose.model(
  "PurchaseOrder",
  new mongoose.Schema(
    {
      poNumber: String,
      supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
      location: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
      items: [
        {
          product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
          name: String,
          ordered: Number,
          received: { type: Number, default: 0 },
          cost: Number,
        },
      ],
      total: { type: Number, default: 0 },
      expectedDelivery: Date,
      status: {
        type: String,
        enum: [
          "Draft",
          "Sent",
          "Confirmed",
          "Partially Received",
          "Received",
          "Cancelled",
        ],
        default: "Draft",
      },
      notes: String,
    },
    { timestamps: true },
  ),
);
