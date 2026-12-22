const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const PRODUCTS_FILE = path.join(__dirname, "products.json");
const ORDERS_FILE = path.join(__dirname, "orders.json");

const readData = (filePath) => {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const rawData = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(rawData);
};

const writeData = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

const getNextId = (list) => {
  if (list.length === 0) {
    return 1;
  }
  return Math.max(...list.map((item) => item.id)) + 1;
};

app.get("/", (req, res) => {
  const products = readData(PRODUCTS_FILE);
  const orders = readData(ORDERS_FILE);

  res.json({
    message: "Order & Inventory Manager API is live",
    totalProducts: products.length,
    totalOrders: orders.length,
    endpoints: [
      "GET /products",
      "GET /products/low-stock",
      "POST /products",
      "PATCH /products/:id/stock",
      "DELETE /products/:id",
      "GET /orders",
      "POST /orders"
    ]
  });
});

app.get("/products", (req, res) => {
  const products = readData(PRODUCTS_FILE);
  const search = (req.query.search || "").trim().toLowerCase();

  if (search) {
    const matched = products.filter(
      (item) =>
        item.name.toLowerCase().includes(search) ||
        item.sku.toLowerCase().includes(search)
    );
    return res.json({ total: matched.length, products: matched });
  }

  res.json({ total: products.length, products });
});

app.get("/products/low-stock", (req, res) => {
  const products = readData(PRODUCTS_FILE);
  const lowStock = products.filter((item) => item.stock < 5);

  res.json({ count: lowStock.length, products: lowStock });
});

app.post("/products", (req, res) => {
  const { sku, name, price, stock } = req.body;
  const parsedPrice = Number(price);
  const parsedStock = Number(stock);

  if (!sku || !name || Number.isNaN(parsedPrice) || parsedPrice <= 0 || stock === undefined || Number.isNaN(parsedStock) || parsedStock < 0) {
    return res.status(400).json({ error: "Valid sku, name, price (> 0), and stock (>= 0) are required" });
  }

  const products = readData(PRODUCTS_FILE);
  const cleanSku = sku.trim().toUpperCase();

  if (products.find((item) => item.sku.toUpperCase() === cleanSku)) {
    return res.status(400).json({ error: "SKU already exists" });
  }

  const newProduct = {
    id: getNextId(products),
    sku: cleanSku,
    name: name.trim(),
    price: parsedPrice,
    stock: parsedStock
  };

  products.push(newProduct);
  writeData(PRODUCTS_FILE, products);
  res.status(201).json(newProduct);
});

app.patch("/products/:id/stock", (req, res) => {
  const productId = Number(req.params.id);
  const { stock } = req.body;
  const parsedStock = Number(stock);

  if (stock === undefined || Number.isNaN(parsedStock) || parsedStock < 0) {
    return res.status(400).json({ error: "Stock must be 0 or greater" });
  }

  const products = readData(PRODUCTS_FILE);
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  product.stock = parsedStock;
  writeData(PRODUCTS_FILE, products);
  res.json(product);
});

app.delete("/products/:id", (req, res) => {
  const productId = Number(req.params.id);
  const products = readData(PRODUCTS_FILE);
  const updatedProducts = products.filter((item) => item.id !== productId);

  if (updatedProducts.length === products.length) {
    return res.status(404).json({ error: "Product not found" });
  }

  writeData(PRODUCTS_FILE, updatedProducts);
  res.json({ message: `Product ${productId} deleted` });
});

app.get("/orders", (req, res) => {
  const orders = readData(ORDERS_FILE);
  res.json({ total: orders.length, orders });
});

app.post("/orders", (req, res) => {
  const { customerName, productId, quantity } = req.body;
  const qty = Number(quantity);

  if (!customerName || !customerName.trim() || !productId || Number.isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: "Valid customerName, productId, and quantity are required" });
  }

  const products = readData(PRODUCTS_FILE);
  const product = products.find((item) => item.id === Number(productId));

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (product.stock < qty) {
    return res.status(400).json({ error: `Insufficient stock. Only ${product.stock} left` });
  }

  product.stock = product.stock - qty;
  writeData(PRODUCTS_FILE, products);

  const orders = readData(ORDERS_FILE);
  const newOrder = {
    id: getNextId(orders),
    customerName: customerName.trim(),
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    quantity: qty,
    totalAmount: product.price * qty,
    status: "Pending"
  };

  orders.push(newOrder);
  writeData(ORDERS_FILE, orders);
  res.status(201).json(newOrder);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
