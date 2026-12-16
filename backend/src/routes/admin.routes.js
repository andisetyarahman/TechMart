
const express = require("express");

const {
  getDashboard,
  getAllCustomers,
  getAllOrders,
  getOrderDetail,
  updateOrderStatus,
} = require("../controllers/admin.controller");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// Semua endpoint admin wajib login dan memiliki role ADMIN
router.use(authMiddleware, adminMiddleware);

// Dashboard
router.get("/dashboard", getDashboard);

// Customer
router.get("/customers", getAllCustomers);

// Order
router.get("/orders", getAllOrders);
router.get("/orders/:orderId", getOrderDetail);
router.patch("/orders/:orderId/status", updateOrderStatus);

module.exports = router;
