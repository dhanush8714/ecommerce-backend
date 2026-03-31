const pool = require("../config/db");

/* ===============================
   GET REVIEWS BY PRODUCT
================================ */
exports.getReviewsByProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Product ID required" });
    }

    const result = await pool.query(
      `
      SELECT 
        id,
        customer_name,
        rating,
        comment,
        created_at
      FROM reviews
      WHERE product_id = $1
      ORDER BY created_at DESC
      `,
      [id]
    );

    res.json({
      reviews: result.rows.map((r) => ({
        ...r,
        rating: Number(r.rating),
      })),
    });
  } catch (error) {
    console.error("Get Reviews Error:", error.message);
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};

/* ===============================
   ADD REVIEW
================================ */
exports.addReview = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!id) {
      return res.status(400).json({ message: "Product ID required" });
    }

    const ratingNumber = Number(rating);

    if (!ratingNumber || ratingNumber < 1 || ratingNumber > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const customerName = req.user.name || "Verified User";

    const result = await pool.query(
      `
      INSERT INTO reviews (product_id, customer_name, rating, comment)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [id, customerName, ratingNumber, comment]
    );

    res.status(201).json({
      review: {
        ...result.rows[0],
        rating: Number(result.rows[0].rating),
      },
    });
  } catch (error) {
    console.error("Add Review Error:", error.message);
    res.status(500).json({ message: "Failed to add review" });
  }
};