const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  getRelatedProducts,
} = require("../controllers/productController");

router.get("/products", getAllProducts);
router.get("/products/:id", getProductById);
router.get("/products/:id/related", getRelatedProducts);

module.exports = router;
