import express from "express";
import db from "../db.js";

const router = express.Router();

/* ------------------------
   CREATE ORDER
------------------------- */
router.post("/create", (req, res) => {
  console.log("ORDER RECEIVED:", req.body);

  const { items, total } = req.body;

  if (!items || !total) {
    return res.status(400).json({ error: "Invalid order data" });
  }

  const sql = "INSERT INTO orders (items, total) VALUES (?, ?)";
  db.query(sql, [JSON.stringify(items), total], (err, result) => {
    if (err) {
      console.error("ORDER ERROR:", err);
      return res.status(500).json(err);
    }

    res.json({
      message: "Order saved",
      orderId: result.insertId,
    });
  });
});

/* ------------------------
   ✅ GET ALL ORDERS
------------------------- */
router.get("/", (req, res) => {
  db.query(
    "SELECT * FROM orders ORDER BY created_at DESC",
    (err, result) => {
      if (err) {
        console.error("FETCH ORDERS ERROR:", err);
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
});

export default router;
