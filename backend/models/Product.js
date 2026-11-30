import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    barcode: { type: String, default: "" },
    rfidTagId: { type: String, default: "" },
    category: { type: String, default: "General" },
    description: String,
    size: String,
    color: String,
    price: { type: Number, required: true, min: 0 },
    cost: { type: Number, default: 0, min: 0 },
    quantity: { type: Number, default: 0, min: 0 },
    minStock: { type: Number, default: 5, min: 0 },
    supplier: { type: String, default: "" },
    imageUrl: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("Product", schema);
