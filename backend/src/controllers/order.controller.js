
const prisma = require("../config/prisma");
const crypto = require("crypto");

// Membuat nomor pesanan unik
const generateOrderNumber = () => {
  return `TM-${Date.now()}-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;
};

// Relasi shipment beserta riwayat pengiriman
const shipmentInclude = {
  include: {
    histories: {
      orderBy: {
        createdAt: "asc",
      },
    },
  },
};

// CHECKOUT
const checkout = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { shippingAddress } = req.body;

    if (
      typeof shippingAddress !== "string" ||
      !shippingAddress.trim()
    ) {
      return res.status(400).json({
        message: "Alamat pengiriman wajib diisi",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("CART_EMPTY");
      }

      // Validasi produk dan stok
      for (const item of cart.items) {
        if (!item.product.isActive) {
          throw new Error(
            `Produk ${item.product.name} sudah tidak tersedia`
          );
        }

        if (item.quantity > item.product.stock) {
          throw new Error(
            `Stok ${item.product.name} tidak mencukupi`
          );
        }
      }

      // Hitung total harga
      const totalCents = cart.items.reduce((total, item) => {
        const priceCents = Math.round(
          Number(item.product.price) * 100
        );

        return total + priceCents * item.quantity;
      }, 0);

      const totalPrice = (totalCents / 100).toFixed(2);

      // Kurangi stok secara atomik
      for (const item of cart.items) {
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error(
            `Stok ${item.product.name} berubah atau tidak mencukupi`
          );
        }
      }

      // Buat pesanan dengan metode pembayaran MIDTRANS
      const order = await tx.order.create({
        data: {
          userId,
          orderNumber: generateOrderNumber(),
          totalPrice,
          shippingAddress: shippingAddress.trim(),
          status: "PENDING",

          items: {
            create: cart.items.map((item) => {
              const priceCents = Math.round(
                Number(item.product.price) * 100
              );

              const subtotal = (
                (priceCents * item.quantity) /
                100
              ).toFixed(2);

              return {
                productId: item.productId,
                productName: item.product.name,
                price: (priceCents / 100).toFixed(2),
                quantity: item.quantity,
                subtotal,
              };
            }),
          },

          payment: {
            create: {
              method: "MIDTRANS",
              amount: totalPrice,
              status: "PENDING",
            },
          },
        },
        include: {
          items: true,
          payment: true,
        },
      });

      // Kosongkan keranjang
      await tx.cartItem.deleteMany({
        where: {
          cartId: cart.id,
        },
      });

      return order;
    });

    return res.status(201).json({
      message: "Pesanan berhasil dibuat",
      order: result,
    });
  } catch (error) {
    console.error("CHECKOUT ERROR:", error);

    if (error.message === "CART_EMPTY") {
      return res.status(400).json({
        message: "Keranjang masih kosong",
      });
    }

    if (
      error.message.startsWith("Produk ") ||
      error.message.startsWith("Stok ")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Checkout gagal, silakan coba kembali",
    });
  }
};

// GET riwayat pesanan customer
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        payment: true,
        shipment: shipmentInclude,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      message: "Riwayat pesanan berhasil diambil",
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil riwayat pesanan",
    });
  }
};

// GET detail pesanan berdasarkan ID
const getOrderById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID pesanan tidak valid",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        items: true,
        payment: true,
        shipment: shipmentInclude,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pesanan tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail pesanan berhasil diambil",
      order,
    });
  } catch (error) {
    console.error("GET ORDER DETAIL ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil detail pesanan",
    });
  }
};

module.exports = {
  checkout,
  getMyOrders,
  getOrderById,
};
