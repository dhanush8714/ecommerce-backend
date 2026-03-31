const pool = require("../config/db");

exports.getAllCategories = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, slug, image_url FROM categories ORDER BY id"
    );

    if (result.rows.length === 0) {
      return res.status(200).json({
        message: "No categories found",
        categories: [],
      });
    }

    res.json({
      categories: result.rows,
    });
  } catch (error) {
    console.error("Get Categories Error:", error.message);
    res.status(500).json({
      message: "Server error while fetching categories",
    });
  }
};