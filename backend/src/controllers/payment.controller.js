
const prisma = require("../config/prisma");
const crypto = require("crypto");
const { snap } = require("../config/midtrans");

// CUSTOMER: Melihat status pembayaran miliknya
const getMyPayment = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "ID pesanan tidak valid",
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        orderId,
        order: {
          userId: req.user.userId,
        },
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalPrice: true,
          },
        },
      },
    });

    if (!payment) {
      return res.status(404).json({
        message: "Pembayaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data pembayaran berhasil diambil",
      payment,
    });
  } catch (error) {
    console.error("GET PAYMENT ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pembayaran",
    });
  }
};

// ADMIN: Melihat seluruh pembayaran
const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            userId: true,
            status: true,
            totalPrice: true,
            shippingAddress: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      message: "Data pembayaran berhasil diambil",
      totalPayments: payments.length,
      payments,
    });
  } catch (error) {
    console.error("GET ALL PAYMENTS ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pembayaran",
    });
  }
};

// CUSTOMER: Membuat transaksi Midtrans Snap
const createMidtransTransaction = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const userId = req.user.userId;

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "ID pesanan tidak valid",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        user: true,
        items: true,
        payment: true,
      },
    });

    if (!order || !order.payment) {
      return res.status(404).json({
        message: "Pesanan atau pembayaran tidak ditemukan",
      });
    }

    if (order.status === "CANCELLED") {
      return res.status(400).json({
        message: "Pesanan sudah dibatalkan",
      });
    }

    if (order.payment.status === "PAID") {
      return res.status(400).json({
        message: "Pesanan sudah dibayar",
      });
    }

    const grossAmount = Math.round(Number(order.totalPrice));

    if (!Number.isSafeInteger(grossAmount) || grossAmount <= 0) {
      return res.status(400).json({
        message: "Nominal pembayaran tidak valid",
      });
    }

    const itemDetails = order.items.map((item) => ({
      id: String(item.productId),
      price: Math.round(Number(item.price)),
      quantity: item.quantity,
      name: String(item.productName).substring(0, 50),
    }));

    const itemTotal = itemDetails.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    if (itemTotal !== grossAmount) {
      return res.status(400).json({
        message:
          "Total item tidak sama dengan total pesanan. Periksa perhitungan checkout.",
      });
    }

    const transaction = {
      transaction_details: {
        order_id: order.orderNumber,
        gross_amount: grossAmount,
      },

      item_details: itemDetails,

      customer_details: {
        first_name: order.user.name,
        email: order.user.email,
        phone: order.user.phone || "",
        billing_address: {
          first_name: order.user.name,
          email: order.user.email,
          phone: order.user.phone || "",
          address: order.shippingAddress,
        },
        shipping_address: {
          first_name: order.user.name,
          email: order.user.email,
          phone: order.user.phone || "",
          address: order.shippingAddress,
        },
      },

      callbacks: {
        finish: "http://localhost:5173/orders",
      },
    };

    const snapResponse = await snap.createTransaction(transaction);

    return res.status(200).json({
      message: "Transaksi berhasil dibuat",
      token: snapResponse.token,
      redirectUrl: snapResponse.redirect_url,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    console.error("MIDTRANS CREATE TRANSACTION ERROR:", error);

    return res.status(500).json({
      message: "Gagal membuat transaksi pembayaran",
    });
  }
};

// MIDTRANS: Menerima notifikasi pembayaran otomatis
const midtransNotification = async (req, res) => {
  try {
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
    } = req.body || {};

    if (
      !order_id ||
      !status_code ||
      !gross_amount ||
      !signature_key ||
      !transaction_status
    ) {
      return res.status(400).json({
        message: "Data notifikasi Midtrans tidak lengkap",
      });
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;

    if (!serverKey) {
      throw new Error("MIDTRANS_SERVER_KEY belum diatur");
    }

    const expectedSignature = crypto
      .createHash("sha512")
      .update(order_id + status_code + gross_amount + serverKey)
      .digest("hex");

    const received = Buffer.from(signature_key, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(403).json({
        message: "Signature notifikasi tidak valid",
      });
    }

    const order = await prisma.order.findUnique({
      where: {
        orderNumber: order_id,
      },
      include: {
        payment: true,
      },
    });

    if (!order || !order.payment) {
      return res.status(404).json({
        message: "Pesanan tidak ditemukan",
      });
    }

    const expectedAmount = Math.round(Number(order.totalPrice));
    const notificationAmount = Number(gross_amount);

    if (
      !Number.isFinite(notificationAmount) ||
      notificationAmount !== expectedAmount
    ) {
      return res.status(400).json({
        message: "Nominal pembayaran tidak sesuai",
      });
    }

    let paymentStatus = null;

    if (
      transaction_status === "settlement" ||
      (transaction_status === "capture" && fraud_status === "accept")
    ) {
      paymentStatus = "PAID";
    } else if (transaction_status === "pending") {
      paymentStatus = "PENDING";
    } else if (
      ["deny", "cancel", "expire", "failure"].includes(
        transaction_status
      )
    ) {
      paymentStatus = "FAILED";
    }

    if (!paymentStatus) {
      return res.status(200).json({
        message: "Notifikasi diterima tanpa perubahan status",
      });
    }

    if (order.payment.status === "PAID") {
      return res.status(200).json({
        message: "Pembayaran sudah diproses sebelumnya",
      });
    }

    if (order.status === "CANCELLED") {
      return res.status(200).json({
        message: "Pesanan sudah dibatalkan",
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: {
          id: order.payment.id,
        },
        data: {
          status: paymentStatus,
          ...(paymentStatus === "PAID"
            ? { paidAt: new Date() }
            : {}),
        },
      });

      if (paymentStatus === "PAID") {
        await tx.order.update({
          where: {
            id: order.id,
          },
          data: {
            status: "PAID",
          },
        });
      }
    });

    return res.status(200).json({
      message: "Notifikasi pembayaran berhasil diproses",
      paymentStatus,
    });
  } catch (error) {
    console.error("MIDTRANS NOTIFICATION ERROR:", error);

    return res.status(500).json({
      message: "Gagal memproses notifikasi pembayaran",
    });
  }
};

module.exports = {
  getMyPayment,
  getAllPayments,
  createMidtransTransaction,
  midtransNotification,
};
