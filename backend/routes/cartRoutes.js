const express = require("express");

const {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
} = require("../controllers/cartController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// CART ROUTES - LOGGED-IN USERS ONLY
// ==========================================

// Add product to cart
router.post("/add", protect, addToCart);

// Get current user's cart
router.get("/", protect, getCart);

// Update product quantity
router.put("/update/:productId", protect, updateCartQuantity);

// Remove product from cart
router.delete("/remove/:productId", protect, removeFromCart);

module.exports = router;
