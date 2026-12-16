const prisma = require("../config/prisma");

// GET keranjang customer
const getCart = async (req, res) => {
  try {
    const userId = req.user.userId;

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    if (!cart) {
      return res.status(200).json({
        message: "Keranjang masih kosong",
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0
        }
      });
    }

    const items = cart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      brand: item.product.brand,
      image: item.product.image,
      price: Number(item.product.price),
      quantity: item.quantity,
      stock: item.product.stock,
      subtotal: Number(item.product.price) * item.quantity,
      category: item.product.category.name
    }));

    const totalItems = items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalPrice = items.reduce(
      (total, item) => total + item.subtotal,
      0
    );

    res.status(200).json({
      message: "Keranjang berhasil diambil",
      cart: {
        id: cart.id,
        items,
        totalItems,
        totalPrice
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil keranjang"
    });
  }
};

// ADD produk ke keranjang
const addToCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity || 1);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({
        message: "ID produk tidak valid"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Jumlah produk minimal 1"
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        isActive: true
      }
    });

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan"
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        message: "Stok produk tidak mencukupi"
      });
    }

    // Membuat keranjang jika belum tersedia
    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId }
    });

    // Periksa apakah produk sudah ada di keranjang
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId
        }
      }
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock) {
        return res.status(400).json({
          message: "Jumlah melebihi stok yang tersedia"
        });
      }

      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: newQuantity
        },
        include: {
          product: true
        }
      });

      return res.status(200).json({
        message: "Jumlah produk di keranjang berhasil diperbarui",
        item: updatedItem
      });
    }

    const cartItem = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity
      },
      include: {
        product: true
      }
    });

    res.status(201).json({
      message: "Produk berhasil ditambahkan ke keranjang",
      item: cartItem
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menambahkan produk ke keranjang"
    });
  }
};

// UPDATE jumlah produk
const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const itemId = Number(req.params.itemId);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(itemId) || itemId < 1) {
      return res.status(400).json({
        message: "ID item tidak valid"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Jumlah produk minimal 1"
      });
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId
        }
      },
      include: {
        product: true
      }
    });

    if (!item) {
      return res.status(404).json({
        message: "Item keranjang tidak ditemukan"
      });
    }

    if (!item.product.isActive) {
      return res.status(400).json({
        message: "Produk sudah tidak tersedia"
      });
    }

    if (quantity > item.product.stock) {
      return res.status(400).json({
        message: "Jumlah melebihi stok yang tersedia"
      });
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: {
        product: true
      }
    });

    res.status(200).json({
      message: "Jumlah produk berhasil diperbarui",
      item: updatedItem
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal memperbarui keranjang"
    });
  }
};

// DELETE satu item dari keranjang
const removeCartItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const itemId = Number(req.params.itemId);

    if (!Number.isInteger(itemId) || itemId < 1) {
      return res.status(400).json({
        message: "ID item tidak valid"
      });
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: {
          userId
        }
      }
    });

    if (!item) {
      return res.status(404).json({
        message: "Item keranjang tidak ditemukan"
      });
    }

    await prisma.cartItem.delete({
      where: { id: itemId }
    });

    res.status(200).json({
      message: "Produk berhasil dihapus dari keranjang"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus produk"
    });
  }
};

// DELETE semua item keranjang
const clearCart = async (req, res) => {
  try {
    const userId = req.user.userId;

    const cart = await prisma.cart.findUnique({
      where: { userId }
    });

    if (!cart) {
      return res.status(200).json({
        message: "Keranjang sudah kosong"
      });
    }

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id
      }
    });

    res.status(200).json({
      message: "Keranjang berhasil dikosongkan"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengosongkan keranjang"
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};