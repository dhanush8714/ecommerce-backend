const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");

// Routes
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();

/* Middleware */
app.use(cors()); // allow all for now (we restrict later)
app.use(express.json());

/* Test route */
app.get("/", (req, res) => {
  res.send("eCommerce API is running...");
});

/* API routes */
app.use("/api", productRoutes);
app.use("/api", authRoutes);
app.use("/api", orderRoutes);
app.use("/api", categoryRoutes);
app.use("/api", reviewRoutes);

/* DB test */
pool.query("SELECT NOW()")
  .then((res) => console.log("DB Connected:", res.rows[0].now))
  .catch((err) => console.error("DB Error:", err.message));

/* Start server */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});