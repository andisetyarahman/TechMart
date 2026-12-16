
const express = require("express");

const {
  getMyPayment,
  getAllPayments,
  createMidtransTransaction,
  midtransNotification,
} = require("../controllers/payment.controller");

const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// WEBHOOK MIDTRANS
// Tidak menggunakan authMiddleware karena dipanggil oleh Midtrans.
router.post("/midtrans/notification", midtransNotification);

// Semua route setelah ini wajib login.
router.use(authMiddleware);

// ADMIN: Melihat seluruh pembayaran.
router.get("/admin/all", adminMiddleware, getAllPayments);

// CUSTOMER: Membuat transaksi pembayaran melalui Midtrans.
router.post("/midtrans/:orderId", createMidtransTransaction);

// CUSTOMER: Melihat status pembayaran miliknya.
router.get("/:orderId", getMyPayment);

module.exports = router;
