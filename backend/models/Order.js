import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    orderNumber: String,
    customer: { type: String, default: "Walk-in" },
    customerEmail: String,
    phone: String,
    shippingAddress: String,
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: "Location" },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        quantity: Number,
        price: Number,
      },
    ],
    total: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid", "Refunded"],
      default: "Unpaid",
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Processing",
        "Packed",
        "Shipped",
        "Delivered",
        "Completed",
        "Cancelled",
        "Returned",
      ],
      default: "Pending",
    },
    trackingNumber: String,
  },
  { timestamps: true },
);
export default mongoose.model("Order", schema);
