import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Truck,
  History,
  ChartNoAxesColumn,
  MapPin,
  ArrowLeftRight,
  Barcode,
  Users,
  Plug,
  FileText,
  Plus,
  Search,
  RefreshCw,
  Download,
} from "lucide-react";
const API = "http://localhost:5000/api",
  money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const modules = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["products", "Products", Package],
  ["inventory", "Inventory by Location", Boxes],
  ["transfers", "Stock Transfers", ArrowLeftRight],
  ["orders", "Orders", ShoppingCart],
  ["purchase", "Purchase Orders", FileText],
  ["suppliers", "Suppliers", Truck],
  ["history", "Stock History", History],
  ["reports", "Reports & Analytics", ChartNoAxesColumn],
  ["locations", "Locations", MapPin],
  ["scanner", "Barcode / RFID", Barcode],
  ["users", "Users & Roles", Users],
  ["integrations", "Integrations", Plug],
];
function App() {
  const [page, setPage] = useState("dashboard"),
    [data, setData] = useState({
      products: [],
      orders: [],
      suppliers: [],
      history: [],
      locations: [],
      inventory: [],
      transfers: [],
      purchase: [],
      users: [],
    }),
    [summary, setSummary] = useState({}),
    [error, setError] = useState("");
  const load = async () => {
    try {
      const paths = [
        "products",
        "orders",
        "suppliers",
        "stock-history",
        "locations",
        "inventory",
        "transfers",
        "purchase-orders",
        "users",
      ];
      const res = await Promise.all(
        paths.map((x) => axios.get(API + "/" + x).catch(() => ({ data: [] }))),
      );
      const keys = [
        "products",
        "orders",
        "suppliers",
        "history",
        "locations",
        "inventory",
        "transfers",
        "purchase",
        "users",
      ];
      let next = {};
      keys.forEach(
        (k, i) => (next[k] = Array.isArray(res[i].data) ? res[i].data : []),
      );
      setData(next);
      setSummary((await axios.get(API + "/reports/summary")).data);
      setError("");
    } catch (e) {
      setError(
        "Cannot reach API. Start the backend and confirm MongoDB is connected.",
      );
    }
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <div className="logo">▦</div>
          <div>
            <b>Retail IMS</b>
            <small>Retail Management Suite</small>
          </div>
        </div>
        <nav>
          {modules.map(([k, l, I]) => (
            <button
              key={k}
              className={page === k ? "active" : ""}
              onClick={() => setPage(k)}
            >
              <I size={17} />
              {l}
            </button>
          ))}
        </nav>
        <div className="asidebottom">
          <span className="status">
            <i /> API-connected workspace
          </span>
          <button className="refresh" onClick={load}>
            <RefreshCw size={15} /> Refresh data
          </button>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <small>RETAIL OPERATIONS</small>
            <h1>{modules.find((x) => x[0] === page)?.[1]}</h1>
          </div>
          <button className="primary" onClick={() => setPage("products")}>
            <Plus size={16} /> Add Product
          </button>
        </header>
        {error && <div className="notice">{error}</div>}
        {page === "dashboard" ? (
          <Dashboard data={data} summary={summary} setPage={setPage} />
        ) : page === "products" ? (
          <Products products={data.products} load={load} />
        ) : page === "inventory" ? (
          <InventoryPage data={data} />
        ) : page === "transfers" ? (
          <Transfers data={data} load={load} />
        ) : page === "orders" ? (
          <Orders data={data} load={load} />
        ) : page === "purchase" ? (
          <Purchase data={data} load={load} />
        ) : page === "suppliers" ? (
          <Suppliers data={data} load={load} />
        ) : page === "history" ? (
          <HistoryPage history={data.history} />
        ) : page === "reports" ? (
          <Reports data={data} summary={summary} />
        ) : page === "locations" ? (
          <Locations data={data} load={load} />
        ) : page === "scanner" ? (
          <Scanner data={data} load={load} />
        ) : page === "users" ? (
          <UsersPage data={data} load={load} />
        ) : (
          <Integrations />
        )}
      </main>
    </div>
  );
}
function Stat({ label, value, note }) {
  return (
    <div className="stat">
      <small>{label}</small>
      <strong>{value}</strong>
      {note && <span>{note}</span>}
    </div>
  );
}
function Dashboard({ data, summary, setPage }) {
  return (
    <>
      <div className="stats">
        <Stat
          label="Catalog products"
          value={summary.products ?? data.products.length}
        />
        <Stat label="Stock units" value={summary.units ?? 0} />
        <Stat label="Inventory value" value={money(summary.inventoryValue)} />
        <Stat
          label="Low / out of stock"
          value={`${summary.lowStock || 0} / ${summary.outOfStock || 0}`}
        />
        <Stat label="Orders" value={summary.orders || 0} />
        <Stat label="Sales revenue" value={money(summary.revenue)} />
        <Stat label="Pending orders" value={summary.pendingOrders || 0} />
        <Stat label="Purchase orders" value={summary.purchaseOrders || 0} />
      </div>
      <div className="grid2">
        <section className="panel">
          <h2>Inventory alerts</h2>
          {data.products
            .filter((p) => p.quantity <= p.minStock)
            .slice(0, 10)
            .map((p) => (
              <div className="row" key={p._id}>
                <b>{p.name}</b>
                <span
                  className={p.quantity === 0 ? "pill danger" : "pill warning"}
                >
                  {p.quantity === 0
                    ? "Out of stock"
                    : p.quantity + " remaining"}
                </span>
              </div>
            ))}
          {!data.products.some((p) => p.quantity <= p.minStock) && (
            <p className="muted">No current alerts.</p>
          )}
        </section>
        <section className="panel">
          <h2>Quick actions</h2>
          <div className="quick">
            {[
              ["products", "Manage products"],
              ["orders", "Create order"],
              ["purchase", "Create purchase order"],
              ["transfers", "Transfer stock"],
              ["scanner", "Barcode scan"],
              ["reports", "View reports"],
            ].map(([p, l]) => (
              <button key={p} onClick={() => setPage(p)}>
                {l} →
              </button>
            ))}
          </div>
        </section>
      </div>
      <section className="panel">
        <h2>Recent orders</h2>
        <Table
          rows={data.orders.slice(0, 8)}
          cols={["orderNumber", "customer", "status", "total"]}
        />
      </section>
    </>
  );
}
function Products({ products, load }) {
  const [search, setSearch] = useState(""),
    [form, setForm] = useState(null);
  const filtered = products.filter((p) =>
    (p.name + " " + p.sku + " " + p.barcode + " " + p.category)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const save = async (e) => {
    e.preventDefault();
    try {
      form._id
        ? await axios.put(API + "/products/" + form._id, form)
        : await axios.post(API + "/products", form);
      setForm(null);
      load();
    } catch (x) {
      alert(x.response?.data?.error || x.message);
    }
  };
  const del = async (p) => {
    if (confirm("Delete product " + p.name + "?")) {
      await axios.delete(API + "/products/" + p._id);
      load();
    }
  };
  const adj = async (p) => {
    let change = prompt("Stock change (+/- units):");
    if (change === null) return;
    let reason = prompt("Reason:", "Stock count adjustment");
    if (reason === null) return;
    try {
      await axios.post(API + "/stock-adjustments", {
        productId: p._id,
        change: Number(change),
        reason,
      });
      load();
    } catch (e) {
      alert(e.response?.data?.error || e.message);
    }
  };
  return (
    <>
      <div className="toolbar">
        <input
          placeholder="Search products, SKU, barcode"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="primary"
          onClick={() =>
            setForm({
              name: "",
              sku: "",
              barcode: "",
              rfidTagId: "",
              category: "General",
              description: "",
              price: 0,
              cost: 0,
              quantity: 0,
              minStock: 5,
              size: "",
              color: "",
              supplier: "",
              imageUrl: "",
            })
          }
        >
          + Add product
        </button>
      </div>
      <section className="panel">
        <Table
          rows={filtered}
          cols={[
            "name",
            "sku",
            "barcode",
            "category",
            "price",
            "quantity",
            "minStock",
          ]}
          actions={(p) => (
            <>
              <button onClick={() => adj(p)}>Adjust</button>
              <button onClick={() => setForm({ ...p })}>Edit</button>
              <button onClick={() => del(p)}>Delete</button>
            </>
          )}
        />
      </section>
      {form && (
        <Modal
          title={form._id ? "Edit product" : "Add product"}
          close={() => setForm(null)}
        >
          <form onSubmit={save} className="formgrid">
            {[
              "name",
              "sku",
              "barcode",
              "rfidTagId",
              "category",
              "description",
              "price",
              "cost",
              "quantity",
              "minStock",
              "size",
              "color",
              "supplier",
              "imageUrl",
            ].map((k) => (
              <label key={k}>
                {k}
                <input
                  required={["name", "sku", "price"].includes(k)}
                  type={
                    ["price", "cost", "quantity", "minStock"].includes(k)
                      ? "number"
                      : "text"
                  }
                  value={form[k] ?? ""}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
            <button className="primary">Save</button>
          </form>
        </Modal>
      )}
    </>
  );
}
function InventoryPage({ data }) {
  const [loc, setLoc] = useState("all");
  let rows = data.inventory.filter(
    (x) => loc === "all" || x.locationId?._id === loc,
  );
  return (
    <section className="panel">
      <div className="toolbar">
        <select value={loc} onChange={(e) => setLoc(e.target.value)}>
          <option value="all">All locations</option>
          {data.locations.map((l) => (
            <option key={l._id} value={l._id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>
      <Table
        rows={rows.map((x) => ({
          ...x,
          productName: x.productId?.name,
          locationName: x.locationId?.name,
          available: x.quantity - x.reservedQuantity,
        }))}
        cols={[
          "productName",
          "locationName",
          "quantity",
          "reservedQuantity",
          "available",
          "minStockLevel",
        ]}
      />
      <p className="muted">
        Location-wise quantity, reserved units and availability. Legacy products
        are also shown in the catalog.
      </p>
    </section>
  );
}
function Transfers({ data, load }) {
  const [form, setForm] = useState({
    productId: "",
    fromLocation: "",
    toLocation: "",
    quantity: 1,
    notes: "",
  });
  const save = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API + "/transfers", form);
      load();
      alert("Transfer recorded");
    } catch (x) {
      alert(x.response?.data?.error || x.message);
    }
  };
  return (
    <>
      <section className="panel">
        <h2>Transfer inventory between locations</h2>
        <form className="formgrid" onSubmit={save}>
          <label>
            Product
            <select
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select</option>
              {data.products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            From
            <select
              required
              value={form.fromLocation}
              onChange={(e) =>
                setForm({ ...form, fromLocation: e.target.value })
              }
            >
              <option value="">Select</option>
              {data.locations.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            To
            <select
              required
              value={form.toLocation}
              onChange={(e) => setForm({ ...form, toLocation: e.target.value })}
            >
              <option value="">Select</option>
              {data.locations.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </label>
          <label>
            Notes
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <button className="primary">Transfer stock</button>
        </form>
      </section>
      <section className="panel">
        <h2>Transfer history</h2>
        <Table
          rows={data.transfers}
          cols={[
            "productId",
            "fromLocation",
            "toLocation",
            "quantity",
            "status",
            "createdAt",
          ]}
        />
      </section>
    </>
  );
}
function Orders({ data, load }) {
  const [form, setForm] = useState({
    customer: "Walk-in",
    customerEmail: "",
    phone: "",
    items: [],
    productId: "",
    quantity: 1,
  });
  const add = () => {
    const p = data.products.find((x) => x._id === form.productId);
    if (!p) return;
    setForm({
      ...form,
      items: [
        ...form.items,
        {
          product: p._id,
          name: p.name,
          quantity: Number(form.quantity),
          price: p.price,
        },
      ],
      productId: "",
      quantity: 1,
    });
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      const total = form.items.reduce((a, x) => a + x.quantity * x.price, 0);
      await axios.post(API + "/orders", {
        customer: form.customer,
        customerEmail: form.customerEmail,
        phone: form.phone,
        items: form.items,
        total,
      });
      setForm({
        customer: "Walk-in",
        customerEmail: "",
        phone: "",
        items: [],
        productId: "",
        quantity: 1,
      });
      load();
    } catch (x) {
      alert(x.response?.data?.error || x.message);
    }
  };
  const status = async (id, s) => {
    await axios.patch(API + "/orders/" + id + "/status", { status: s });
    load();
  };
  return (
    <>
      <section className="panel">
        <h2>Create order</h2>
        <form onSubmit={save} className="formgrid">
          <label>
            Customer
            <input
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              value={form.customerEmail}
              onChange={(e) =>
                setForm({ ...form, customerEmail: e.target.value })
              }
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label>
            Product
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select</option>
              {data.products
                .filter((p) => p.quantity > 0)
                .map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.quantity})
                  </option>
                ))}
            </select>
          </label>
          <label>
            Qty
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </label>
          <button type="button" onClick={add}>
            Add item
          </button>
        </form>
        {form.items.length > 0 && (
          <>
            <p>
              {form.items
                .map(
                  (i) =>
                    `${i.name} × ${i.quantity} — ${money(i.price * i.quantity)}`,
                )
                .join(" | ")}
            </p>
            <h3>
              Total:{" "}
              {money(form.items.reduce((a, x) => a + x.quantity * x.price, 0))}
            </h3>
            <button className="primary" onClick={save}>
              Create order
            </button>
          </>
        )}
      </section>
      <section className="panel">
        <h2>Orders & fulfilment</h2>
        {data.orders.map((o) => (
          <div className="row" key={o._id}>
            <div>
              <b>
                {o.orderNumber || o._id.slice(-6)} · {o.customer}
              </b>
              <small>
                {money(o.total)} · {o.status}
              </small>
            </div>
            <select
              value={o.status}
              onChange={(e) => status(o._id, e.target.value)}
            >
              {[
                "Pending",
                "Confirmed",
                "Processing",
                "Packed",
                "Shipped",
                "Delivered",
                "Completed",
                "Cancelled",
                "Returned",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </section>
    </>
  );
}
function Purchase({ data, load }) {
  const [form, setForm] = useState({
    supplier: "",
    location: "",
    items: [],
    product: "",
    ordered: 1,
    cost: 0,
    expectedDelivery: "",
    notes: "",
  });
  const add = () => {
    const p = data.products.find((x) => x._id === form.product);
    if (!p) return;
    setForm({
      ...form,
      items: [
        ...form.items,
        {
          product: p._id,
          name: p.name,
          ordered: Number(form.ordered),
          received: 0,
          cost: Number(form.cost || p.cost),
        },
      ],
      product: "",
      ordered: 1,
      cost: 0,
    });
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API + "/purchase-orders", {
        supplier: form.supplier,
        location: form.location,
        items: form.items,
        total: form.items.reduce((a, x) => a + x.x || x.ordered * x.cost, 0),
        expectedDelivery: form.expectedDelivery,
        notes: form.notes,
        status: "Sent",
      });
      load();
      setForm({ ...form, items: [] });
    } catch (x) {
      alert(x.response?.data?.error || x.message);
    }
  };
  return (
    <>
      <section className="panel">
        <h2>Create purchase order</h2>
        <form className="formgrid" onSubmit={save}>
          <label>
            Supplier
            <select
              required
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
            >
              <option value="">Select</option>
              {data.suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Receiving location
            <select
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            >
              <option value="">Select</option>
              {data.locations.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Product
            <select
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
            >
              <option value="">Select</option>
              {data.products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              value={form.ordered}
              onChange={(e) => setForm({ ...form, ordered: e.target.value })}
            />
          </label>
          <label>
            Unit cost
            <input
              type="number"
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
            />
          </label>
          <label>
            Expected delivery
            <input
              type="date"
              value={form.expectedDelivery}
              onChange={(e) =>
                setForm({ ...form, expectedDelivery: e.target.value })
              }
            />
          </label>
          <button type="button" onClick={add}>
            Add line item
          </button>
          <button
            className="primary"
            type="submit"
            disabled={!form.items.length}
          >
            Create PO
          </button>
        </form>
        <p>
          {form.items
            .map((x) => `${x.name}: ${x.ordered} @ ${money(x.cost)}`)
            .join(" · ")}
        </p>
      </section>
      <section className="panel">
        <h2>Purchase order list</h2>
        <Table
          rows={data.purchase}
          cols={[
            "poNumber",
            "supplier",
            "location",
            "total",
            "status",
            "expectedDelivery",
          ]}
        />
        {data.purchase.map((po) => (
          <button
            key={po._id}
            onClick={async () => {
              let items = po.items
                .filter((i) => i.received < i.ordered)
                .map((i) => ({
                  product: i.product,
                  quantity: i.ordered - i.received,
                }));
              if (items.length) {
                await axios.post(
                  API + "/purchase-orders/" + po._id + "/receive",
                  { items },
                );
                load();
              }
            }}
          >
            Receive remaining: {po.poNumber}
          </button>
        ))}
      </section>
    </>
  );
}
function Suppliers({ data, load }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    company: "",
    leadTime: 7,
    notes: "",
  });
  const save = async (e) => {
    e.preventDefault();
    await axios.post(API + "/suppliers", form);
    setForm({ ...form, name: "" });
    load();
  };
  return (
    <>
      <section className="panel">
        <h2>Add supplier</h2>
        <form className="formgrid" onSubmit={save}>
          {[
            "name",
            "email",
            "phone",
            "address",
            "company",
            "leadTime",
            "notes",
          ].map((k) => (
            <label key={k}>
              {k}
              <input
                value={form[k] ?? ""}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </label>
          ))}
          <button className="primary">Save supplier</button>
        </form>
      </section>
      <section className="panel">
        <h2>Supplier directory</h2>
        <Table
          rows={data.suppliers}
          cols={[
            "name",
            "company",
            "email",
            "phone",
            "leadTime",
            "rating",
            "address",
          ]}
        />
      </section>
    </>
  );
}
function HistoryPage({ history }) {
  return (
    <section className="panel">
      <h2>Stock movement audit trail</h2>
      <Table
        rows={history}
        cols={[
          "createdAt",
          "productName",
          "change",
          "quantityAfter",
          "reason",
          "reference",
        ]}
      />
    </section>
  );
}
function Reports({ data, summary }) {
  const cats = Object.entries(summary.categories || {});
  return (
    <>
      <div className="stats">
        <Stat label="Inventory value" value={money(summary.inventoryValue)} />
        <Stat label="Stock units" value={summary.units} />
        <Stat label="Low stock" value={summary.lowStock} />
        <Stat label="Revenue" value={money(summary.revenue)} />
      </div>
      <section className="panel">
        <h2>Category stock distribution</h2>
        {cats.map(([c, n]) => (
          <div className="barrow" key={c}>
            <span>{c}</span>
            <div className="bar">
              <i
                style={{
                  width: `${Math.max(2, (n / Math.max(1, ...cats.map((x) => x[1]))) * 100)}%`,
                }}
              />
            </div>
            <b>{n}</b>
          </div>
        ))}
        <button
          onClick={() => window.open(API + "/integrations/export", "_blank")}
        >
          <Download size={15} /> Export inventory CSV
        </button>
        <h2>Sales and purchase summary</h2>
        <Table
          rows={data.orders}
          cols={["orderNumber", "customer", "status", "total", "createdAt"]}
        />
      </section>
    </>
  );
}
function Locations({ data, load }) {
  const [form, setForm] = useState({
    name: "",
    code: "",
    type: "Store",
    address: "",
    manager: "",
    phone: "",
  });
  const save = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API + "/locations", form);
      load();
      setForm({
        name: "",
        code: "",
        type: "Store",
        address: "",
        manager: "",
        phone: "",
      });
    } catch (x) {
      alert(x.response?.data?.error || x.message);
    }
  };
  return (
    <>
      <section className="panel">
        <h2>Create location</h2>
        <form className="formgrid" onSubmit={save}>
          {["name", "code", "address", "manager", "phone"].map((k) => (
            <label key={k}>
              {k}
              <input
                required={["name", "code"].includes(k)}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </label>
          ))}
          <label>
            Type
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option>Store</option>
              <option>Warehouse</option>
            </select>
          </label>
          <button className="primary">Add location</button>
        </form>
      </section>
      <section className="panel">
        <h2>Locations</h2>
        <Table
          rows={data.locations}
          cols={["name", "code", "type", "address", "manager", "phone"]}
        />
      </section>
    </>
  );
}
function Scanner({ data, load }) {
  const [barcode, setBarcode] = useState(""),
    [product, setProduct] = useState(null),
    [change, setChange] = useState(1);
  const scan = async () => {
    try {
      const p = (await axios.post(API + "/barcode/scan", { barcode })).data;
      setProduct(p);
    } catch (e) {
      try {
        setProduct((await axios.get(API + "/barcodes/" + barcode)).data);
      } catch (x) {
        alert("Barcode not found");
      }
    }
  };
  const adjust = async () => {
    if (!product) return;
    await axios.post(API + "/stock-adjustments", {
      productId: product._id,
      change: Number(change),
      reason: "Barcode scan workflow",
    });
    load();
    alert("Stock adjusted");
  };
  return (
    <section className="panel">
      <h2>Barcode / RFID scanning</h2>
      <p>
        USB keyboard-style scanners work in this input; camera scanner and
        physical RFID readers require compatible hardware/API integration.
      </p>
      <label>
        Barcode
        <input
          autoFocus
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && scan()}
        />
      </label>
      <button className="primary" onClick={scan}>
        Find product
      </button>
      <hr />
      <label>
        RFID tag ID
        <input value={barcode} onChange={(e) => setBarcode(e.target.value)} />
      </label>
      <button
        onClick={async () => {
          try {
            setProduct(
              (await axios.post(API + "/rfid/scan", { tagId: barcode })).data,
            );
          } catch (e) {
            alert(e.response?.data?.error || "RFID tag not mapped");
          }
        }}
      >
        Lookup RFID tag
      </button>
      {product && (
        <div className="scanresult">
          <h3>{product.name}</h3>
          <p>
            SKU: {product.sku} · Stock: {product.quantity}
          </p>
          <label>
            Stock change
            <input
              type="number"
              value={change}
              onChange={(e) => setChange(e.target.value)}
            />
          </label>
          <button className="primary" onClick={adjust}>
            Apply stock movement
          </button>
        </div>
      )}
    </section>
  );
}
function UsersPage({ data, load }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Inventory Staff",
  });
  const save = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API + "/users", form);
      load();
      setForm({ ...form, name: "", email: "", password: "" });
    } catch (x) {
      alert(
        "Admin authorization required for user management. Configure an admin account first. " +
          (x.response?.data?.error || ""),
      );
    }
  };
  return (
    <>
      <section className="panel">
        <h2>User and role administration (API protected)</h2>
        <p className="muted">
          Roles: Admin, Manager, Inventory Staff and Sales Staff. This interface
          is a demo; user creation requires a valid Admin JWT.
        </p>
        <form className="formgrid" onSubmit={save}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {["Admin", "Manager", "Inventory Staff", "Sales Staff"].map(
                (r) => (
                  <option>{r}</option>
                ),
              )}
            </select>
          </label>
          <button className="primary">Create user</button>
        </form>
      </section>
      <section className="panel">
        <h2>Users</h2>
        <Table rows={data.users} cols={["name", "email", "role", "isActive"]} />
      </section>
    </>
  );
}
function Integrations() {
  const [status, setStatus] = useState([]);
  useEffect(() => {
    axios
      .get(API + "/integrations/status")
      .then((r) => setStatus(r.data))
      .catch(() => {});
  }, []);
  return (
    <section className="panel">
      <h2>Integration hub</h2>
      <p>
        CSV product/inventory export is functional; CSV import, sync API and
        demo connectors are available server-side. External ERP/accounting
        connectors require endpoint credentials and mapping.
      </p>
      <div className="quick">
        {status.map((x) => (
          <div className="row" key={x.name}>
            <b>{x.name}</b>
            <span className="pill neutral">{x.status}</span>
          </div>
        ))}
      </div>
      <button
        onClick={() => window.open(API + "/integrations/export", "_blank")}
      >
        <Download size={16} /> Export CSV catalog
      </button>
      <button
        onClick={async () => {
          const r = await axios.post(API + "/integrations/sync");
          alert(r.data.message);
        }}
      >
        Run demo sync
      </button>
    </section>
  );
}
function Table({ rows = [], cols = [], actions }) {
  const val = (r, k) => {
    let x = r[k];
    if (k === "createdAt" || k === "expectedDelivery")
      return x ? new Date(x).toLocaleDateString() : "";
    if (x && typeof x === "object") return x.name || x._id || "";
    if (k === "price" || k === "cost" || k === "total") return money(x);
    return x === undefined || x === null ? "—" : String(x);
  };
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
            {actions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r._id || i}>
              {cols.map((c) => (
                <td key={c}>{val(r, c)}</td>
              ))}
              {actions && <td>{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">No records available.</p>}
    </div>
  );
}
function Modal({ title, close, children }) {
  return (
    <div className="overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="panelhead">
          <h2>{title}</h2>
          <button onClick={close}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
export default App;
