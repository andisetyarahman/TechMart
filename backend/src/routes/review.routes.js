
const express = require("express");

const {
  createReview,
  getProductReviews,
  getMyReviews,
  deleteReview,
} = require("../controllers/review.controller");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// PUBLIC: Melihat review produk
router.get("/product/:productId", getProductReviews);

// Route berikutnya membutuhkan login
router.use(authMiddleware);

// CUSTOMER
router.post("/", createReview);
router.get("/my", getMyReviews);

// ADMIN
router.delete("/:reviewId", adminMiddleware, deleteReview);

module.exports = router;
