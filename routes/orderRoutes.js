const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  createOrder,
  getUserOrders,
} = require("../controllers/orderController");

/* Order Routes */
router.post("/orders", auth, createOrder);
router.get("/orders", auth, getUserOrders);

module.exports = router;