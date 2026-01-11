import express from "express";
import db from "../db.js";

const router = express.Router();

// GET PRODUCTS
router.get("/", (req, res) => {
  db.query("SELECT id, name, price FROM products", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// ADD PRODUCT
router.post("/add", (req, res) => {
  const { name, price } = req.body;

  db.query(
    "INSERT INTO products (name, price) VALUES (?, ?)",
    [name, price],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product added" });
    }
  );
});

// UPDATE PRODUCT
router.put("/update/:id", (req, res) => {
  const { name, price } = req.body;

  db.query(
    "UPDATE products SET name=?, price=? WHERE id=?",
    [name, price, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product updated" });
    }
  );
});

// DELETE PRODUCT
router.delete("/delete/:id", (req, res) => {
  db.query(
    "DELETE FROM products WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product deleted" });
    }
  );
});

export default router;
