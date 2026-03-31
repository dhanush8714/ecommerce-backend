const express = require("express");
const router = express.Router();

const { getAllCategories } = require("../controllers/categoryController");

/* Category Routes */
router.get("/categories", getAllCategories);

module.exports = router;