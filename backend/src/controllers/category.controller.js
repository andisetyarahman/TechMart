const prisma = require("../config/prisma");

// GET semua kategori
const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true
          }
        }
      },
      orderBy: {
        name: "asc"
      }
    });

    res.status(200).json({
      message: "Data kategori berhasil diambil",
      categories
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil data kategori"
    });
  }
};

// GET kategori berdasarkan ID
const getCategoryById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID kategori tidak valid"
      });
    }

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan"
      });
    }

    res.status(200).json({ category });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil kategori"
    });
  }
};

// CREATE kategori
const createCategory = async (req, res) => {
  try {
    const { name, slug, description } = req.body;

    if (!name || !slug) {
      return res.status(400).json({
        message: "Nama dan slug kategori wajib diisi"
      });
    }

    const existingCategory = await prisma.category.findFirst({
      where: {
        OR: [
          { name },
          { slug }
        ]
      }
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Nama atau slug kategori sudah digunakan"
      });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description
      }
    });

    res.status(201).json({
      message: "Kategori berhasil ditambahkan",
      category
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menambahkan kategori"
    });
  }
};

// UPDATE kategori
const updateCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, slug, description } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID kategori tidak valid"
      });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan"
      });
    }

    if (!name || !slug) {
      return res.status(400).json({
        message: "Nama dan slug kategori wajib diisi"
      });
    }

    const duplicate = await prisma.category.findFirst({
      where: {
        AND: [
          { id: { not: id } },
          {
            OR: [
              { name },
              { slug }
            ]
          }
        ]
      }
    });

    if (duplicate) {
      return res.status(409).json({
        message: "Nama atau slug sudah digunakan kategori lain"
      });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        description
      }
    });

    res.status(200).json({
      message: "Kategori berhasil diperbarui",
      category
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal memperbarui kategori"
    });
  }
};

// DELETE kategori
const deleteCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "ID kategori tidak valid"
      });
    }

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan"
      });
    }

    if (category._count.products > 0) {
      return res.status(400).json({
        message: "Kategori tidak bisa dihapus karena masih memiliki produk"
      });
    }

    await prisma.category.delete({
      where: { id }
    });

    res.status(200).json({
      message: "Kategori berhasil dihapus"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus kategori"
    });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};