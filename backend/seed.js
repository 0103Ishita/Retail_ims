import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/Product.js";
import Supplier from "./models/Supplier.js";
import Location from "./models/Location.js";
import Inventory from "./models/Inventory.js";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Product.deleteMany({});
await Supplier.deleteMany({});
await Location.deleteMany({});
await Inventory.deleteMany({});
const suppliers = await Supplier.insertMany([
  {
    name: "Urban Apparel Supply",
    email: "supply@example.com",
    phone: "9876543210",
    leadTime: 7,
    rating: 4,
  },
  {
    name: "Fashion Wholesale Co.",
    email: "wholesale@example.com",
    phone: "9876501234",
    leadTime: 5,
    rating: 5,
  },
]);
const locations = await Location.insertMany([
  {
    name: "Main Warehouse",
    code: "WH-01",
    type: "Warehouse",
    address: "Central warehouse",
  },
  {
    name: "Ghaziabad Store",
    code: "ST-01",
    type: "Store",
    address: "Ghaziabad",
  },
  { name: "Delhi Store", code: "ST-02", type: "Store", address: "Delhi" },
]);
const ps = await Product.insertMany([
  {
    name: "Classic T-Shirt",
    sku: "TS-001",
    barcode: "890100000001",
    category: "T-Shirts",
    price: 599,
    cost: 250,
    quantity: 135,
    minStock: 15,
    size: "M",
    color: "White",
    supplier: suppliers[0].name,
  },
  {
    name: "Denim Jeans",
    sku: "JN-001",
    barcode: "890100000002",
    category: "Jeans",
    price: 1499,
    cost: 700,
    quantity: 68,
    minStock: 10,
    size: "32",
    color: "Blue",
    supplier: suppliers[1].name,
  },
  {
    name: "Hoodie",
    sku: "HD-001",
    barcode: "890100000003",
    category: "Winterwear",
    price: 1299,
    cost: 650,
    quantity: 37,
    minStock: 8,
    size: "L",
    color: "Black",
    supplier: suppliers[0].name,
  },
  {
    name: "Cotton Shirt",
    sku: "SH-001",
    barcode: "890100000004",
    category: "Shirts",
    price: 999,
    cost: 450,
    quantity: 25,
    minStock: 8,
    size: "M",
    color: "Sky Blue",
    supplier: suppliers[1].name,
  },
  {
    name: "Sneakers",
    sku: "SN-001",
    barcode: "890100000005",
    category: "Footwear",
    price: 1999,
    cost: 1100,
    quantity: 0,
    minStock: 5,
    size: "8",
    color: "White",
    supplier: suppliers[0].name,
  },
]);
for (const p of ps) {
  const split = Math.floor(p.quantity / 3);
  await Inventory.insertMany([
    {
      productId: p._id,
      locationId: locations[0]._id,
      quantity: split,
      minStockLevel: p.minStock,
    },
    {
      productId: p._id,
      locationId: locations[1]._id,
      quantity: split,
      minStockLevel: p.minStock,
    },
    {
      productId: p._id,
      locationId: locations[2]._id,
      quantity: p.quantity - 2 * split,
      minStockLevel: p.minStock,
    },
  ]);
}
console.log("Seeded products, suppliers, locations and inventory");
await mongoose.disconnect();
