const express = require("express");
const multer = require("multer");

const {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

// Store uploaded image temporarily in memory
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// GET PRODUCTS
// User + Admin
router.get("/", getProducts);

// ADD PRODUCT
// Admin only
router.post("/", protect, adminOnly, upload.single("image"), addProduct);

// UPDATE PRODUCT
// Admin only
router.put("/:id", protect, adminOnly, upload.single("image"), updateProduct);

// DELETE PRODUCT
// Admin only
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
