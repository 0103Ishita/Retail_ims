# Retail IMS – Retail Inventory Management System

MERN starter upgraded to cover the eight requested deliverables: product catalog, location-aware inventory, orders, suppliers/purchase orders, barcode/RFID-ready workflows, analytics, role-based user APIs, and integration/import-export APIs.

## Tech stack
- React + Vite + Axios + Lucide
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcryptjs (authentication APIs)

## Setup
Prerequisites: Node.js 18+ and MongoDB Community Server running locally (or a MongoDB Atlas URI).

1. Extract the project ZIP.
2. Backend: open a terminal in `backend`.
3. Copy `.env.example` to `.env` and set:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/retail_ims
   PORT=5000
   JWT_SECRET=replace-this-with-a-long-random-secret
   ```
4. Backend terminal:
   ```
   npm install
   npm run seed
   npm run dev
   ```
5. Frontend terminal (a separate terminal):
   ```
   cd frontend
   npm install
   npm run dev
   ```
6. Open the Vite URL shown, normally http://localhost:5173.

## Modules
- Dashboard and KPIs
- Product catalog (create/update/delete/search; SKU, barcode, RFID tag field, image URL, category, prices, stock and variants)
- Inventory by location, stock adjustment and stock history
- Locations (stores and warehouses)
- Stock transfers
- Customer orders and order status lifecycle
- Suppliers and supplier fields/performance endpoint
- Purchase orders and receiving endpoint
- Barcode lookup/scan API and RFID tag lookup API (RFID reader hardware is not connected)
- Reports and CSV inventory export
- User roles/authentication API (Admin, Manager, Inventory Staff, Sales Staff)
- Integration API/status and CSV export

## API notes
Backend routes are under `/api`. `/api/health` can be used to test server connectivity. Auth routes include `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`. User management routes are Admin-protected and require a Bearer JWT. Other demo data routes currently remain open for easy classroom/demo setup; this is not production-ready security.

## Important demo limitations
- Multi-location data is stored in an Inventory collection; legacy product-level quantity is retained for compatibility. Some workflows update both representations; audit and reconcile before production use.
- The project does not connect to physical RFID hardware. RFID tag lookup is a software demonstration API.
- Barcode input supports keyboard-wedge scanners and lookup APIs; camera scanning is not implemented.
- Integration hub demonstrates CSV export and synchronization endpoints; real ERP/accounting connectors need provider-specific credentials, field mappings and APIs.
- User/role backend is implemented, but frontend login/token-based navigation and role-aware UI are not yet wired in.
- Order lifecycle and receiving are demo workflows. Use a transactional, tested inventory service before production deployment; database transactions require a replica set.
- This ZIP has not been verified with a full dependency installation/build in this environment because npm installation timed out. Run `npm install` and `npm run build` locally and report any build errors for correction.
