const pool = require("../config/db");

/* ===============================
   CREATE ORDER
================================ */
exports.createOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;
    const { items, total } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    if (!total || isNaN(total)) {
      return res.status(400).json({ message: "Invalid total amount" });
    }

    await client.query("BEGIN");

    const orderResult = await client.query(
      `
      INSERT INTO orders (user_id, total)
      VALUES ($1, $2)
      RETURNING id, created_at
      `,
      [userId, total]
    );

    const orderId = orderResult.rows[0].id;

    for (const item of items) {
      await client.query(
        `
        INSERT INTO order_items
        (order_id, product_id, name, price, quantity)
        VALUES ($1, $2, $3, $4, $5)
        `,
        [
          orderId,
          item.id,
          item.name,
          Number(item.price),
          item.quantity,
        ]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      order_id: orderId,
      created_at: orderResult.rows[0].created_at,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create Order Error:", error.message);
    res.status(500).json({ message: "Failed to create order" });
  } finally {
    client.release();
  }
};

/* ===============================
   GET USER ORDERS
================================ */
exports.getUserOrders = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;

    const ordersResult = await pool.query(
      `
      SELECT id, total, created_at
      FROM orders
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [userId]
    );

    if (ordersResult.rows.length === 0) {
      return res.json({ orders: [] });
    }

    const orders = [];

    for (const order of ordersResult.rows) {
      const itemsResult = await pool.query(
        `
        SELECT 
          oi.name,
          oi.price::numeric AS price,
          oi.quantity,
          p.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = $1
        `,
        [order.id]
      );

      orders.push({
        order_id: order.id,
        total: Number(order.total),
        created_at: order.created_at,
        items: itemsResult.rows.map((item) => ({
          ...item,
          price: Number(item.price),
        })),
      });
    }

    res.json({ orders });
  } catch (error) {
    console.error("Get Orders Error:", error.message);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};