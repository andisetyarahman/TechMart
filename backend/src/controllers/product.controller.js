const prisma = require("../config/prisma");

// GET semua produk + search + filter + pagination
const getProducts = async (req, res) => {
  try {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 10
    } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const where = {
      isActive: true
    };

    if (search) {
      where.name = {
        contains: search
      };
    }

    if (categoryId) {
      const id = Number(categoryId);

      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
          message: "ID kategori tidak valid"
        });
      }

      where.categoryId = id;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);

        if (!Number.isFinite(min) || min < 0) {
          return res.status(400).json({
            message: "Harga minimum tidak valid"
          });
        }

        where.price.gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);

        if (!Number.isFinite(max) || max < 0) {
          return res.status(400).json({
            message: "Harga maksimum tidak valid"
          });
        }

        where.price.lte = max;
      }

      if (
        where.price.gte !== undefined &&
        where.price.lte !== undefined &&
        where.price.gte > where.price.lte
      ) {
        return res.status(400).json({
          message: "Harga minimum tidak boleh melebihi harga maksimum"
        });
      }
    }

    let orderBy = { createdAt: "desc" };

    if (sort === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sort === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sort === "name_asc") {
      orderBy = { name: "asc" };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true
        },
        orderBy,
        skip: (currentPage - 1) * pageSize,
        take: pageSize
      }),
      prisma.product.count({ where })
    ]);

    res.status(200).json({
      message: "Data produk berhasil diambil",
      products,
      pagination: {
        currentPage,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data produk"
    });
  }
};

// GET detail produk
const getProductById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID produk tidak valid"
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        isActive: true
      },
      include: {
        category: true
      }
    });

    if (!product) {
      return res.status(404).json({
        message: "Produk tidak ditemukan"
      });
    }

    res.status(200).json({ product });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil detail produk"
    });
  }
};

// CREATE produk
const createProduct = async (req, res) => {
  try {
    const {
      categoryId,
      name,
      slug,
      description,
      price,
      stock,
      brand
    } = req.body;

    if (!categoryId || !name || !slug || price === undefined) {
      return res.status(400).json({
        message: "Kategori, nama, slug, dan harga wajib diisi"
      });
    }

    const parsedCategoryId = Number(categoryId);
    const parsedPrice = Number(price);
    const parsedStock = stock === undefined ? 0 : Number(stock);

    if (
      !Number.isInteger(parsedCategoryId) ||
      parsedCategoryId < 1
    ) {
      return res.status(400).json({
        message: "Kategori tidak valid"
      });
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        message: "Harga produk tidak valid"
      });
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        message: "Stok produk harus berupa bilangan bulat positif"
      });
    }

    const category = await prisma.category.findUnique({
      where: { id: parsedCategoryId }
    });

    if (!category) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan"
      });
    }

    const existingProduct = await prisma.product.findFirst({
      where: {
        OR: [{ name }, { slug }]
      }
    });

    if (existingProduct) {
      return res.status(409).json({
        message: "Nama atau slug produk sudah digunakan"
      });
    }

    const product = await prisma.product.create({
      data: {
        categoryId: parsedCategoryId,
        name,
        slug,
        description,
        price: parsedPrice,
        stock: parsedStock,
        brand,
        image: req.file ? `/uploads/products/${req.file.filename}` : null
      },
      include: {
        category: true
      }
    });

    res.status(201).json({
      message: "Produk berhasil ditambahkan",
      product
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menambahkan produk"
    });
  }
};

// UPDATE produk
const updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID produk tidak valid"
      });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id }
    });

    if (!existingProduct || !existingProduct.isActive) {
      return res.status(404).json({
        message: "Produk tidak ditemukan"
      });
    }

    const {
      categoryId,
      name,
      slug,
      description,
      price,
      stock,
      brand
    } = req.body;

    const data = {};

    if (categoryId !== undefined) {
      const parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId < 1) {
        return res.status(400).json({
          message: "Kategori tidak valid"
        });
      }

      const category = await prisma.category.findUnique({
        where: { id: parsedCategoryId }
      });

      if (!category) {
        return res.status(404).json({
          message: "Kategori tidak ditemukan"
        });
      }

      data.categoryId = parsedCategoryId;
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Nama produk tidak boleh kosong"
        });
      }

      data.name = name;
    }

    if (slug !== undefined) {
      if (!slug.trim()) {
        return res.status(400).json({
          message: "Slug tidak boleh kosong"
        });
      }

      data.slug = slug;
    }

    if (description !== undefined) data.description = description;
    if (brand !== undefined) data.brand = brand;

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          message: "Harga produk tidak valid"
        });
      }

      data.price = parsedPrice;
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);

      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        return res.status(400).json({
          message: "Stok produk tidak valid"
        });
      }

      data.stock = parsedStock;
    }

    if (name !== undefined || slug !== undefined) {
      const duplicate = await prisma.product.findFirst({
        where: {
          id: { not: id },
          OR: [
            ...(name !== undefined ? [{ name }] : []),
            ...(slug !== undefined ? [{ slug }] : [])
          ]
        }
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Nama atau slug sudah digunakan produk lain"
        });
      }
    }

    if (req.file) {
      data.image = `/uploads/products/${req.file.filename}`;
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: true
      }
    });

    res.status(200).json({
      message: "Produk berhasil diperbarui",
      product
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal memperbarui produk"
    });
  }
};

// DELETE produk (soft delete)
const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID produk tidak valid"
      });
    }

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Produk tidak ditemukan"
      });
    }

    await prisma.product.update({
      where: { id },
      data: {
        isActive: false
      }
    });

    res.status(200).json({
      message: "Produk berhasil dinonaktifkan"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menonaktifkan produk"
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};