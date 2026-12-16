
const prisma = require("../config/prisma");

// CUSTOMER: Membuat review produk
const createReview = async (req, res) => {
  try {
    const userId = req.user.userId;
    const orderId = Number(req.body.orderId);
    const productId = Number(req.body.productId);
    const rating = Number(req.body.rating);
    const comment = req.body.comment?.trim() || null;

    if (
      !Number.isInteger(orderId) ||
      orderId < 1 ||
      !Number.isInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        message: "ID pesanan atau produk tidak valid",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating harus berupa angka 1 sampai 5",
      });
    }

    // Pastikan pesanan milik customer
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Pesanan tidak ditemukan",
      });
    }

    // Review hanya untuk pesanan yang selesai
    if (order.status !== "COMPLETED") {
      return res.status(400).json({
        message: "Review hanya dapat diberikan untuk pesanan yang selesai",
      });
    }

    // Pastikan produk ada dalam pesanan
    const purchasedProduct = order.items.some(
      (item) => item.productId === productId
    );

    if (!purchasedProduct) {
      return res.status(400).json({
        message: "Produk ini tidak terdapat dalam pesanan tersebut",
      });
    }

    // Cegah review ganda pada produk dalam pesanan yang sama
    const existingReview = await prisma.review.findFirst({
      where: {
        orderId,
        productId,
      },
    });

    if (existingReview) {
      return res.status(409).json({
        message: "Produk ini sudah direview pada pesanan tersebut",
      });
    }

    const review = await prisma.review.create({
      data: {
        userId,
        orderId,
        productId,
        rating,
        comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({
      message: "Review berhasil ditambahkan",
      review,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Gagal menambahkan review",
    });
  }
};

// PUBLIC: Melihat review suatu produk
const getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({
        message: "ID produk tidak valid",
      });
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }

    const reviews = await prisma.review.findMany({
      where: {
        productId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((total, review) => total + review.rating, 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;

    res.status(200).json({
      message: "Review produk berhasil diambil",
      product: {
        id: product.id,
        name: product.name,
      },
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Gagal mengambil review produk",
    });
  }
};

// CUSTOMER: Melihat review miliknya
const getMyReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        order: {
          select: {
            id: true,
            orderNumber: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      message: "Review berhasil diambil",
      totalReviews: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Gagal mengambil review",
    });
  }
};

// ADMIN: Menghapus review
const deleteReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);

    if (!Number.isInteger(reviewId) || reviewId < 1) {
      return res.status(400).json({
        message: "ID review tidak valid",
      });
    }

    const review = await prisma.review.findUnique({
      where: {
        id: reviewId,
      },
    });

    if (!review) {
      return res.status(404).json({
        message: "Review tidak ditemukan",
      });
    }

    await prisma.review.delete({
      where: {
        id: reviewId,
      },
    });

    res.status(200).json({
      message: "Review berhasil dihapus",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Gagal menghapus review",
    });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  getMyReviews,
  deleteReview,
};
