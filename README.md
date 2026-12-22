# Order & Inventory Manager

A web-based inventory and order management application built with **Node.js**, **Express.js**, and a responsive browser dashboard. It manages a 1,000-SKU product catalog with full CRUD operations, live search and stock filtering, automated order stock deduction, and file-based JSON persistence.

## Features

- **Product Inventory CRUD:** Add new products (with duplicate SKU checks and input validation), update stock levels in real time, and delete items.
- **Automated Order Processing:** Validates available stock before confirming an order, blocks insufficient-stock orders with HTTP `400`, and automatically deducts purchased quantities from inventory.
- **Search, Filtering & Pagination:** Search products by name or SKU, filter by **All**, **Low Stock (< 5)**, or **Out of Stock**, and browse paginated results (20 items per page).
- **Live Summary Metrics:** Real-time dashboard cards displaying Total SKUs, Low Stock items, Out of Stock count, and Total Orders.
- **Persistent Storage:** Reads and writes directly to local JSON files (`products.json` and `orders.json`) using Node's built-in `fs` module.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Data Storage:** JSON File Persistence (`fs` & `path` modules)

## Project Structure

```text
inventory-api/
├── index.html      # Responsive dashboard UI
├── server.js       # Express server & REST API routes
├── products.json   # 1,000-item product dataset
├── orders.json     # Auto-generated order records
└── package.json    # Dependencies and start script
```
## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Serves the interactive web dashboard |
| `GET` | `/api/status` | Returns API health, total products, and total orders |
| `GET` | `/products` | Fetches all products (supports `?search=` query) |
| `GET` | `/products/low-stock` | Lists products with stock below 5 |
| `POST` | `/products` | Adds a new product (validates fields and unique SKU) |
| `PATCH` | `/products/:id/stock` | Updates stock count for a specific product |
| `DELETE` | `/products/:id` | Removes a product by ID |
| `GET` | `/orders` | Fetches all placed orders |
| `POST` | `/orders` | Places an order and automatically deducts product stock |

## Run Locally

1. Clone the repository:

    git clone https://github.com/harshvirpariya6103/inventory-api.git
    cd inventory-api

2. Install dependencies:

    npm install

3. Start the server:

    npm start

4. Open `http://localhost:3000` in your browser.

## Planned Upgrades

- Migrate JSON file storage to **MongoDB** with Mongoose schemas
- Refactor the dashboard into a modular **React** frontend
- Add order status transitions (`Shipped`, `Delivered`, `Returned`) with automatic restocking

## Author

**Harsh Virpariya**
