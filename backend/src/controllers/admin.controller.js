
const prisma = require("../config/prisma");

// GENERATE NOMOR RESI OTOMATIS
const generateTrackingNumber = (orderId) => {
  const date = new Date();
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  const number = String(orderId).padStart(6, "0");

  return `TM-${year}${month}${day}-${number}`;
};

// ADMIN: Dashboard
const getDashboard = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      totalCategories,
      revenueResult,
      recentOrders,
    ] = await Promise.all([
      prisma.product.count({
        where: { isActive: true },
      }),

      prisma.user.count({
        where: { role: "CUSTOMER" },
      }),

      prisma.order.count(),

      prisma.category.count(),

      prisma.payment.aggregate({
        where: { status: "PAID" },
        _sum: { amount: true },
      }),

      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          payment: true,
          items: true,
        },
      }),
    ]);

    res.status(200).json({
      message: "Dashboard admin berhasil diambil",
      statistics: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalCategories,
        totalRevenue: Number(revenueResult._sum.amount || 0),
      },
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data dashboard",
    });
  }
};

// ADMIN: Melihat seluruh customer
const getAllCustomers = async (req, res) => {
  try {
    const customers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      message: "Data customer berhasil diambil",
      totalCustomers: customers.length,
      customers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data customer",
    });
  }
};

// ADMIN: Melihat seluruh pesanan
const getAllOrders = async (req, res) => {
  try {
    const allowedStatuses = [
      "PENDING",
      "PAID",
      "PROCESSING",
      "SHIPPED",
      "COMPLETED",
      "CANCELLED",
    ];

    const { status } = req.query;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Filter status pesanan tidak valid",
      });
    }

    const orders = await prisma.order.findMany({
      where: status ? { status } : {},
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
        payment: true,
        shipment: {
          include: {
            histories: {
              orderBy: {
                createdAt: "asc",
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      message: "Data pesanan berhasil diambil",
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data pesanan",
    });
  }
};

// ADMIN: Melihat detail pesanan
const getOrderDetail = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "ID pesanan tidak valid",
      });
    }

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
        payment: true,
        shipment: {
          include: {
            histories: {
              orderBy: {
                createdAt: "asc",
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pesanan tidak ditemukan",
      });
    }

    res.status(200).json({
      message: "Detail pesanan berhasil diambil",
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil detail pesanan",
    });
  }
};


// ADMIN: Mengubah status pesanan sekaligus mengelola tracking
const updateOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);
    const { status, courier } = req.body;

    const allowedStatuses = [
      "PENDING",
      "PAID",
      "PROCESSING",
      "SHIPPED",
      "COMPLETED",
      "CANCELLED",
    ];

    if (!Number.isInteger(orderId) || orderId < 1) {
      return res.status(400).json({
        message: "ID pesanan tidak valid",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status pesanan tidak valid",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          payment: true,
          shipment: true,
        },
      });

      if (!order) throw new Error("ORDER_NOT_FOUND");
      if (order.status === "CANCELLED") {
        throw new Error("ORDER_ALREADY_CANCELLED");
      }
      if (order.status === "COMPLETED" && status !== "COMPLETED") {
        throw new Error("ORDER_ALREADY_COMPLETED");
      }

      if (status === "CANCELLED") {
        if (order.shipment) {
          throw new Error("ORDER_ALREADY_SHIPPED");
        }

        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }

        if (order.payment && order.payment.status !== "PAID") {
          await tx.payment.update({
            where: { id: order.payment.id },
            data: { status: "FAILED" },
          });
        }
      }

      // Buat nomor resi dan riwayat ketika pesanan dikirim
      if (status === "SHIPPED") {
        if (!order.payment || order.payment.status !== "PAID") {
          throw new Error("PAYMENT_NOT_PAID");
        }

        const now = new Date();

        if (!order.shipment) {
          const trackingNumber = generateTrackingNumber(order.id);

          await tx.shipment.create({
            data: {
              orderId: order.id,
              trackingNumber,
              courier: courier?.trim() || null,
              status: "SHIPPED",
              shippedAt: now,
              histories: {
                create: {
                  status: "SHIPPED",
                  note: "Pesanan telah dikirim oleh TechMart.",
                },
              },
            },
          });
        } else {
          throw new Error("SHIPMENT_ALREADY_EXISTS");
        }
      }

      // Tandai pengiriman selesai ketika pesanan selesai
      if (status === "COMPLETED" && order.shipment) {
        if (order.shipment.status !== "DELIVERED") {
          const now = new Date();

          await tx.shipment.update({
            where: { id: order.shipment.id },
            data: {
              status: "DELIVERED",
              deliveredAt: now,
              histories: {
                create: {
                  status: "DELIVERED",
                  note: "Pesanan telah diterima.",
                },
              },
            },
          });
        }
      }

      return await tx.order.update({
        where: { id: orderId },
        data: { status },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          items: true,
          payment: true,
          shipment: {
            include: {
              histories: {
                orderBy: { createdAt: "asc" },
              },
            },
          },
        },
      });
    });

    res.status(200).json({
      message: "Status pesanan berhasil diperbarui",
      order: result,
      shipment: result.shipment,
    });
  } catch (error) {
    console.error(error);

    const errors = {
      ORDER_NOT_FOUND: [404, "Pesanan tidak ditemukan"],
      ORDER_ALREADY_CANCELLED: [400, "Pesanan sudah dibatalkan"],
      ORDER_ALREADY_COMPLETED: [400, "Pesanan sudah selesai"],
      PAYMENT_NOT_PAID: [400, "Pembayaran harus dikonfirmasi sebelum pesanan dikirim"],
      ORDER_ALREADY_SHIPPED: [400, "Pesanan yang sudah dikirim tidak dapat dibatalkan melalui proses ini"],
      SHIPMENT_ALREADY_EXISTS: [400, "Nomor resi untuk pesanan ini sudah dibuat"],
    };

    const knownError = errors[error.message];

    if (knownError) {
      return res.status(knownError[0]).json({
        message: knownError[1],
      });
    }

    res.status(500).json({
      message: "Gagal memperbarui status pesanan",
    });
  }
};


module.exports = {
  getDashboard,
  getAllCustomers,
  getAllOrders,
  getOrderDetail,
  updateOrderStatus,
};
