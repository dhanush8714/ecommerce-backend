const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  getReviewsByProduct,
  addReview,
} = require("../controllers/reviewController");

/* Review Routes */
router.get("/products/:id/reviews", getReviewsByProduct);
router.post("/products/:id/reviews", auth, addReview);

module.exports = router;