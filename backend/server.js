import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Product from "./models/Product.js";
import Supplier from "./models/Supplier.js";
import Order from "./models/Order.js";
import StockHistory from "./models/StockHistory.js";
import Location from "./models/Location.js";
import Inventory from "./models/Inventory.js";
import StockTransfer from "./models/StockTransfer.js";
import PurchaseOrder from "./models/PurchaseOrder.js";
import User from "./models/User.js";
import { auth, authorize } from "./middleware/auth.js";
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));
const port = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((e) => console.error("Mongo error", e));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
// Auth / roles
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ error: "name, email and password required" });
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ error: "Email already registered" });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: role || "Inventory Staff",
    });
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "dev-secret-change-me",
      { expiresIn: "12h" },
    );
    res
      .status(201)
      .json({ token, user: { id: user._id, name, email, role: user.role } });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user || !(await bcrypt.compare(req.body.password, user.password)))
      return res.status(401).json({ error: "Invalid email or password" });
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "dev-secret-change-me",
      { expiresIn: "12h" },
    );
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        locationId: user.locationId,
      },
    });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/auth/me", auth, (req, res) => res.json(req.user));
app.get("/api/users", auth, authorize("Admin"), async (req, res) =>
  res.json(await User.find().select("-password").populate("locationId")),
);
app.post("/api/users", auth, authorize("Admin"), async (req, res) => {
  try {
    res
      .status(201)
      .json(
        await User.create({
          ...req.body,
          password: await bcrypt.hash(req.body.password, 10),
        }),
      );
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.patch("/api/users/:id", auth, authorize("Admin"), async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.password) data.password = await bcrypt.hash(data.password, 10);
    res.json(
      await User.findByIdAndUpdate(req.params.id, data, { new: true }).select(
        "-password",
      ),
    );
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
// Products and inventory
app.get("/api/products", async (req, res) =>
  res.json(await Product.find().sort({ createdAt: -1 })),
);
app.post("/api/products", async (req, res) => {
  try {
    const p = await Product.create(req.body);
    if (p.quantity) {
      const loc = await Location.findOne();
      if (loc)
        await Inventory.create({
          productId: p._id,
          locationId: loc._id,
          quantity: p.quantity,
          minStockLevel: p.minStock,
        });
    }
    res.status(201).json(p);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.put("/api/products/:id", async (req, res) => {
  try {
    res.json(
      await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      }),
    );
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    await Inventory.deleteMany({ productId: req.params.id });
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/barcodes/:barcode", async (req, res) => {
  const p = await Product.findOne({ barcode: req.params.barcode });
  p ? res.json(p) : res.status(404).json({ error: "Product not found" });
});
app.post("/api/barcode/scan", async (req, res) => {
  const p = await Product.findOne({ barcode: req.body.barcode });
  p ? res.json(p) : res.status(404).json({ error: "Barcode not found" });
});
app.post("/api/rfid/scan", async (req, res) => {
  const p = await Product.findOne({ rfidTagId: req.body.tagId });
  p ? res.json(p) : res.status(404).json({ error: "RFID tag not mapped" });
});
app.get("/api/inventory", async (req, res) =>
  res.json(await Inventory.find().populate("productId locationId")),
);
app.get("/api/inventory/:locationId", async (req, res) =>
  res.json(
    await Inventory.find({ locationId: req.params.locationId }).populate(
      "productId locationId",
    ),
  ),
);
app.post("/api/stock-adjustments", async (req, res) => {
  try {
    const { productId, change, reason, locationId } = req.body;
    const p = await Product.findById(productId);
    if (!p) return res.status(404).json({ error: "Product not found" });
    const n = Number(change);
    if (!locationId) {
      const next = p.quantity + n;
      if (next < 0)
        return res.status(400).json({ error: "Stock cannot be negative" });
      p.quantity = next;
      await p.save();
      await StockHistory.create({
        productId,
        productName: p.name,
        change: n,
        quantityAfter: next,
        reason: reason || "Adjustment",
      });
      return res.json(p);
    }
    let inv = await Inventory.findOne({ productId, locationId });
    if (!inv)
      inv = await Inventory.create({
        productId,
        locationId,
        quantity: 0,
        minStockLevel: p.minStock,
      });
    if (inv.quantity + n < 0)
      return res.status(400).json({ error: "Stock cannot be negative" });
    inv.quantity += n;
    await inv.save();
    await StockHistory.create({
      productId,
      productName: p.name,
      locationId,
      change: n,
      quantityAfter: inv.quantity,
      reason: reason || "Adjustment",
    });
    const all = await Inventory.find({ productId });
    p.quantity = all.reduce((a, x) => a + x.quantity, 0);
    await p.save();
    res.json(inv);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/stock-history", async (req, res) =>
  res.json(await StockHistory.find().sort({ createdAt: -1 }).limit(500)),
);
// Locations / transfer
app.get("/api/locations", async (req, res) => res.json(await Location.find()));
app.post("/api/locations", async (req, res) => {
  try {
    res.status(201).json(await Location.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.put("/api/locations/:id", async (req, res) =>
  res.json(
    await Location.findByIdAndUpdate(req.params.id, req.body, { new: true }),
  ),
);
app.post("/api/transfers", async (req, res) => {
  try {
    const { productId, fromLocation, toLocation, quantity, notes } = req.body;
    if (fromLocation === toLocation)
      return res.status(400).json({ error: "Choose different locations" });
    let src = await Inventory.findOne({ productId, locationId: fromLocation }),
      dest = await Inventory.findOne({ productId, locationId: toLocation });
    if (!src || src.quantity < Number(quantity))
      return res.status(400).json({ error: "Insufficient source stock" });
    src.quantity -= Number(quantity);
    await src.save();
    if (!dest)
      dest = await Inventory.create({
        productId,
        locationId: toLocation,
        quantity: 0,
      });
    dest.quantity += Number(quantity);
    await dest.save();
    const p = await Product.findById(productId);
    await StockHistory.create({
      productId,
      productName: p.name,
      locationId: fromLocation,
      change: -Number(quantity),
      quantityAfter: src.quantity,
      reason: "Transfer out",
    });
    await StockHistory.create({
      productId,
      productName: p.name,
      locationId: toLocation,
      change: Number(quantity),
      quantityAfter: dest.quantity,
      reason: "Transfer in",
    });
    const transfer = await StockTransfer.create({
      productId,
      fromLocation,
      toLocation,
      quantity,
      notes,
    });
    const total = (await Inventory.find({ productId })).reduce(
      (a, x) => a + x.quantity,
      0,
    );
    p.quantity = total;
    await p.save();
    res.status(201).json(transfer);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/transfers", async (req, res) =>
  res.json(
    await StockTransfer.find()
      .populate("productId fromLocation toLocation")
      .sort({ createdAt: -1 }),
  ),
);
// Orders: basic stock reservation/deduction demo workflow
app.get("/api/orders", async (req, res) =>
  res.json(
    await Order.find()
      .populate("items.product")
      .populate("locationId")
      .sort({ createdAt: -1 }),
  ),
);
app.post("/api/orders", async (req, res) => {
  try {
    const items = req.body.items || [];
    for (const it of items) {
      const p = await Product.findById(it.product || it.productId);
      if (!p || p.quantity < Number(it.quantity))
        return res
          .status(400)
          .json({ error: "Insufficient stock for " + (it.name || "product") });
    }
    const order = await Order.create({
      ...req.body,
      orderNumber: "ORD-" + Date.now(),
      status: "Pending",
    });
    res.status(201).json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    const next = req.body.status;
    if (
      next === "Cancelled" &&
      ["Processing", "Packed", "Shipped", "Delivered", "Completed"].includes(
        order.status,
      )
    ) {
      for (const it of order.items) {
        const p = await Product.findById(it.product);
        if (p) {
          p.quantity += Number(it.quantity);
          await p.save();
          await StockHistory.create({
            productId: p._id,
            productName: p.name,
            change: Number(it.quantity),
            quantityAfter: p.quantity,
            reason: "Order cancellation/restock",
          });
        }
      }
    }
    if (
      ["Processing", "Packed", "Shipped", "Delivered", "Completed"].includes(
        next,
      ) &&
      !["Processing", "Packed", "Shipped", "Delivered", "Completed"].includes(
        order.status,
      )
    ) {
      for (const it of order.items) {
        const p = await Product.findById(it.product);
        if (p) {
          if (p.quantity < it.quantity)
            return res.status(400).json({ error: "Insufficient stock" });
          p.quantity -= Number(it.quantity);
          await p.save();
          await StockHistory.create({
            productId: p._id,
            productName: p.name,
            change: -Number(it.quantity),
            quantityAfter: p.quantity,
            reason: "Order fulfilment",
          });
        }
      }
    }
    order.status = next;
    await order.save();
    res.json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
// suppliers & purchase orders
app.get("/api/suppliers", async (req, res) =>
  res.json(await Supplier.find().sort({ name: 1 })),
);
app.post("/api/suppliers", async (req, res) => {
  try {
    res.status(201).json(await Supplier.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.put("/api/suppliers/:id", async (req, res) =>
  res.json(
    await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true }),
  ),
);
app.get("/api/purchase-orders", async (req, res) =>
  res.json(
    await PurchaseOrder.find()
      .populate("supplier location")
      .populate("items.product")
      .sort({ createdAt: -1 }),
  ),
);
app.post("/api/purchase-orders", async (req, res) => {
  try {
    res
      .status(201)
      .json(
        await PurchaseOrder.create({
          ...req.body,
          poNumber: "PO-" + Date.now(),
        }),
      );
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.patch("/api/purchase-orders/:id", async (req, res) => {
  try {
    res.json(
      await PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      }),
    );
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.post("/api/purchase-orders/:id/receive", async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) return res.status(404).json({ error: "PO not found" });
    for (const r of req.body.items || []) {
      const item = po.items.find(
        (x) => String(x.product) === String(r.product),
      );
      if (!item)
        return res.status(400).json({ error: "Item not on purchase order" });
      const qty = Number(r.quantity);
      item.received += qty;
      let inv = await Inventory.findOne({
        productId: item.product,
        locationId: po.location,
      });
      if (!inv)
        inv = await Inventory.create({
          productId: item.product,
          locationId: po.location,
          quantity: 0,
        });
      inv.quantity += qty;
      await inv.save();
      const p = await Product.findById(item.product);
      p.quantity = (await Inventory.find({ productId: p._id })).reduce(
        (a, x) => a + x.quantity,
        0,
      );
      await p.save();
      await StockHistory.create({
        productId: p._id,
        productName: p.name,
        locationId: po.location,
        change: qty,
        quantityAfter: inv.quantity,
        reason: "Purchase receipt",
        reference: po.poNumber,
      });
    }
    po.status = po.items.every((x) => x.received >= x.ordered)
      ? "Received"
      : "Partially Received";
    await po.save();
    res.json(po);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/suppliers/:id/performance", async (req, res) => {
  const pos = await PurchaseOrder.find({ supplier: req.params.id });
  res.json({
    orders: pos.length,
    received: pos.filter((x) => x.status === "Received").length,
    totalSpend: pos.reduce((a, x) => a + x.total, 0),
  });
});
// reports + integrations
app.get("/api/reports/summary", async (req, res) => {
  const ps = await Product.find(),
    os = await Order.find(),
    pos = await PurchaseOrder.find();
  const low = ps.filter((p) => p.quantity <= p.minStock && p.quantity > 0),
    out = ps.filter((p) => p.quantity === 0);
  res.json({
    products: ps.length,
    units: ps.reduce((a, p) => a + p.quantity, 0),
    inventoryValue: ps.reduce((a, p) => a + p.quantity * p.cost, 0),
    lowStock: low.length,
    outOfStock: out.length,
    orders: os.length,
    revenue: os
      .filter((o) => ["Completed", "Delivered"].includes(o.status))
      .reduce((a, o) => a + o.total, 0),
    pendingOrders: os.filter(
      (o) => !["Completed", "Delivered", "Cancelled"].includes(o.status),
    ).length,
    purchaseOrders: pos.length,
    categories: Object.fromEntries(
      ps.reduce(
        (m, p) => m.set(p.category, (m.get(p.category) || 0) + p.quantity),
        new Map(),
      ),
    ),
  });
});
app.get("/api/reports/inventory", async (req, res) =>
  res.json(await Product.find()),
);
app.get("/api/reports/sales", async (req, res) =>
  res.json(await Order.find({ status: { $in: ["Delivered", "Completed"] } })),
);
app.get("/api/reports/low-stock", async (req, res) =>
  res.json(await Product.find({ $expr: { $lte: ["$quantity", "$minStock"] } })),
);
app.get("/api/reports/turnover", async (req, res) =>
  res.json({
    message:
      "Turnover is calculated when historical sales and cost-of-goods data are available.",
    products: await Product.find(),
  }),
);
app.get("/api/integrations/status", (req, res) =>
  res.json([
    { name: "CSV import/export", status: "Available" },
    { name: "ERP connector", status: "Configurable demo" },
    { name: "Accounting connector", status: "Configurable demo" },
    { name: "RFID reader", status: "Simulation/API-ready" },
  ]),
);
app.post("/api/integrations/import", async (req, res) => {
  try {
    const rows = req.body.rows || [];
    const results = [];
    for (const r of rows) {
      try {
        results.push(await Product.create(r));
      } catch (e) {
        results.push({ error: e.message, row: r });
      }
    }
    res.json({ imported: results.filter((x) => !x.error).length, results });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/integrations/export", async (req, res) => {
  const rows = await Product.find().lean();
  const keys = [
    "name",
    "sku",
    "barcode",
    "category",
    "price",
    "cost",
    "quantity",
    "minStock",
    "supplier",
  ];
  const csv = [
    keys.join(","),
    ...rows.map((r) =>
      keys
        .map((k) => '"' + String(r[k] ?? "").replaceAll('"', '""') + '"')
        .join(","),
    ),
  ].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=inventory.csv");
  res.send(csv);
});
app.post("/api/integrations/sync", (req, res) =>
  res.json({
    success: true,
    message: "Demo synchronization completed",
    timestamp: new Date(),
  }),
);
app.listen(port, () => console.log("API running on " + port));
