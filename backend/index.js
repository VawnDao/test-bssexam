const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const db = new Database("flashsale.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        phone TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inventory (
        product_id TEXT PRIMARY KEY,
        stock INTEGER NOT NULL
    );
`);

const seed = db.prepare(
  "INSERT OR IGNORE INTO inventory (product_id, stock) VALUES (?, ?)",
);
seed.run("iphone-15", 20);

const isFlashSaleTime = () => {
  const now = new Date();
  const hour = now.getHours();
  return hour >= 9 && hour < 11;
};

app.get("/api/product-status", (req, res) => {
  if (!isFlashSaleTime()) {
    return res.json({ status: "OFFLINE" });
  }
  const row = db
    .prepare("SELECT stock FROM inventory WHERE product_id = ?")
    .get("iphone-15");
  res.json({
    status: "ONLINE",
    name: "iPhone 15",
    price: "1000 USD",
    stock: row.stock,
  });
});

app.post("/api/order", (req, res) => {
  const { phone } = req.body;
  if (!phone || phone.length !== 20) {
    return res.status(400).json({
      error: "Số điện thoại không hợp lệ (tối đa 20 ký tự)",
    });
  }
  if (!isFlashSaleTime()) {
    return res.status(403).json({
      error: "Ngoài thời gian Flash Sale.",
    });
  }

  try {
    const processOrder = db.transaction(() => {
      const product = db
        .prepare("SELECT stock FROM inventory WHERE product_id = ?")
        .get("iphone-15");
      if (product.stock <= 0) {
        throw new Error("OUT_OF_STOCK");
      }
      db.prepare("INSERT INTO orders (phone) VALUES (?)").run(phone);
      db.prepare(
        "UPDATE inventory SET stock = stock - 1 WHERE product_id = ?",
      ).run("iphone-15");
    });
    processOrder();
    res.json({ success: true, message: "Đặt hàng thành công!" });
  } catch (error) {
    if (error.message === "OUT_OF_STOCK") {
      return res.status(400).json({ error: "Sản phẩm đã hết hàng" });
    }
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(400)
        .json({ error: "Số điện thoại này đã đặt hàng rồi" });
    }
    res.status(500).json({ error: "Lỗi hệ thống." });
  }
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
