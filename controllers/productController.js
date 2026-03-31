const pool = require("../config/db");

/* =====================================
   GET ALL PRODUCTS
===================================== */
exports.getAllProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice } = req.query;

    let query = `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.price::numeric AS price,
        p.image_url,
        c.name AS category_name,
        c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;

    const values = [];

    if (category) {
      values.push(category);
      query += ` AND c.slug = $${values.length}`;
    }

    if (search) {
      values.push(`%${search}%`);
      query += ` AND LOWER(p.name) LIKE LOWER($${values.length})`;
    }

    if (minPrice) {
      values.push(Number(minPrice));
      query += ` AND p.price >= $${values.length}`;
    }

    if (maxPrice) {
      values.push(Number(maxPrice));
      query += ` AND p.price <= $${values.length}`;
    }

    query += " ORDER BY p.id DESC";

    const result = await pool.query(query, values);

    res.json({
      products: result.rows.map((p) => ({
        ...p,
        price: Number(p.price),
      })),
    });
  } catch (error) {
    console.error("Get Products Error:", error.message);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

/* =====================================
   GET PRODUCT BY ID
===================================== */
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Product ID required" });
    }

    const result = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.price::numeric AS price,
        p.image_url,
        c.name AS category_name,
        c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = result.rows[0];

    res.json({
      ...product,
      price: Number(product.price),
    });
  } catch (error) {
    console.error("Get Product Error:", error.message);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};

/* =====================================
   RELATED PRODUCTS
===================================== */
exports.getRelatedProducts = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT id, name, price::numeric AS price, image_url
      FROM products
      WHERE category_id = (
        SELECT category_id FROM products WHERE id = $1
      )
      AND id != $1
      LIMIT 4
      `,
      [id]
    );

    res.json({
      products: result.rows.map((p) => ({
        ...p,
        price: Number(p.price),
      })),
    });
  } catch (error) {
    console.error("Related Products Error:", error.message);
    res.status(500).json({ message: "Failed to fetch related products" });
  }
};