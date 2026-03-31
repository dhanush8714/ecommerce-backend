const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

/* Auth Routes */
router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);

module.exports = router;