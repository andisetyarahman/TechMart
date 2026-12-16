const express = require("express");

const {
  checkout,
  getMyOrders,
  getOrderById
} = require("../controllers/order.controller");

const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/checkout", checkout);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);

module.exports = router;