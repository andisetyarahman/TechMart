
const prisma = require("../config/prisma");

// CUSTOMER: Melihat seluruh jenis komponen
const getComponentTypes = async (req, res) => {
  try {
    const componentTypes = await prisma.componentType.findMany({
      orderBy: {
        id: "asc",
      },
    });

    res.status(200).json({
      message: "Jenis komponen berhasil diambil",
      total: componentTypes.length,
      componentTypes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil jenis komponen",
    });
  }
};

// CUSTOMER: Melihat produk berdasarkan jenis komponen
const getProductsByComponent = async (req, res) => {
  try {
    const componentTypeId = Number(req.params.componentTypeId);

    if (!Number.isInteger(componentTypeId) || componentTypeId < 1) {
      return res.status(400).json({
        message: "ID jenis komponen tidak valid",
      });
    }

    const componentType = await prisma.componentType.findUnique({
      where: {
        id: componentTypeId,
      },
    });

    if (!componentType) {
      return res.status(404).json({
        message: "Jenis komponen tidak ditemukan",
      });
    }

    const products = await prisma.productComponent.findMany({
      where: {
        componentTypeId,
        product: {
          isActive: true,
          stock: {
            gt: 0,
          },
        },
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    res.status(200).json({
      message: "Produk komponen berhasil diambil",
      componentType,
      totalProducts: products.length,
      products: products.map((item) => item.product),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil produk komponen",
    });
  }
};

// CUSTOMER: Membuat rakitan PC baru
const createBuild = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Nama rakitan wajib diisi",
      });
    }

    const build = await prisma.pcBuild.create({
      data: {
        userId: req.user.userId,
        name: name.trim(),
      },
      include: {
        items: true,
      },
    });

    res.status(201).json({
      message: "Rakitan PC berhasil dibuat",
      build,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal membuat rakitan PC",
    });
  }
};

// CUSTOMER: Melihat semua rakitan miliknya
const getMyBuilds = async (req, res) => {
  try {
    const builds = await prisma.pcBuild.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        items: {
          include: {
            product: true,
            componentType: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      message: "Daftar rakitan berhasil diambil",
      totalBuilds: builds.length,
      builds,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil daftar rakitan",
    });
  }
};

// CUSTOMER: Melihat detail rakitan dan total harganya
const getBuildById = async (req, res) => {
  try {
    const buildId = Number(req.params.buildId);

    if (!Number.isInteger(buildId) || buildId < 1) {
      return res.status(400).json({
        message: "ID rakitan tidak valid",
      });
    }

    const build = await prisma.pcBuild.findFirst({
      where: {
        id: buildId,
        userId: req.user.userId,
      },
      include: {
        items: {
          include: {
            product: true,
            componentType: true,
          },
          orderBy: {
            componentTypeId: "asc",
          },
        },
      },
    });

    if (!build) {
      return res.status(404).json({
        message: "Rakitan tidak ditemukan",
      });
    }

    const totalPrice = build.items.reduce((total, item) => {
      return total + Number(item.product.price) * item.quantity;
    }, 0);

    res.status(200).json({
      message: "Detail rakitan berhasil diambil",
      build,
      totalComponents: build.items.length,
      totalPrice: Number(totalPrice.toFixed(2)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal mengambil detail rakitan",
    });
  }
};

// CUSTOMER: Menambahkan atau mengganti komponen dalam rakitan
const setBuildItem = async (req, res) => {
  try {
    const buildId = Number(req.params.buildId);
    const componentTypeId = Number(req.params.componentTypeId);
    const productId = Number(req.body.productId);
    const quantity = req.body.quantity === undefined
      ? 1
      : Number(req.body.quantity);

    if (
      !Number.isInteger(buildId) || buildId < 1 ||
      !Number.isInteger(componentTypeId) || componentTypeId < 1 ||
      !Number.isInteger(productId) || productId < 1 ||
      !Number.isInteger(quantity) || quantity < 1
    ) {
      return res.status(400).json({
        message: "ID, produk, atau jumlah komponen tidak valid",
      });
    }

    const build = await prisma.pcBuild.findFirst({
      where: {
        id: buildId,
        userId: req.user.userId,
      },
    });

    if (!build) {
      return res.status(404).json({
        message: "Rakitan tidak ditemukan",
      });
    }

    const component = await prisma.componentType.findUnique({
      where: {
        id: componentTypeId,
      },
    });

    if (!component) {
      return res.status(404).json({
        message: "Jenis komponen tidak ditemukan",
      });
    }

    // Pastikan produk memang terdaftar pada jenis komponen ini
    const productComponent = await prisma.productComponent.findFirst({
      where: {
        productId,
        componentTypeId,
        product: {
          isActive: true,
        },
      },
      include: {
        product: true,
      },
    });

    if (!productComponent) {
      return res.status(400).json({
        message: "Produk tidak sesuai dengan jenis komponen yang dipilih",
      });
    }

    if (productComponent.product.stock < quantity) {
      return res.status(400).json({
        message: "Stok produk tidak mencukupi",
      });
    }

    // Satu jenis komponen hanya boleh memiliki satu pilihan per rakitan
    const buildItem = await prisma.pcBuildItem.upsert({
      where: {
        buildId_componentTypeId: {
          buildId,
          componentTypeId,
        },
      },
      update: {
        productId,
        quantity,
      },
      create: {
        buildId,
        productId,
        componentTypeId,
        quantity,
      },
      include: {
        product: true,
        componentType: true,
      },
    });

    res.status(200).json({
      message: "Komponen berhasil ditambahkan atau diperbarui",
      buildItem,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menyimpan komponen",
    });
  }
};

// CUSTOMER: Menghapus satu komponen dari rakitan
const removeBuildItem = async (req, res) => {
  try {
    const buildId = Number(req.params.buildId);
    const componentTypeId = Number(req.params.componentTypeId);

    if (
      !Number.isInteger(buildId) || buildId < 1 ||
      !Number.isInteger(componentTypeId) || componentTypeId < 1
    ) {
      return res.status(400).json({
        message: "ID rakitan atau komponen tidak valid",
      });
    }

    const build = await prisma.pcBuild.findFirst({
      where: {
        id: buildId,
        userId: req.user.userId,
      },
    });

    if (!build) {
      return res.status(404).json({
        message: "Rakitan tidak ditemukan",
      });
    }

    const deleted = await prisma.pcBuildItem.deleteMany({
      where: {
        buildId,
        componentTypeId,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({
        message: "Komponen tidak ditemukan dalam rakitan",
      });
    }

    res.status(200).json({
      message: "Komponen berhasil dihapus dari rakitan",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus komponen",
    });
  }
};

// CUSTOMER: Menghapus satu rakitan
const deleteBuild = async (req, res) => {
  try {
    const buildId = Number(req.params.buildId);

    if (!Number.isInteger(buildId) || buildId < 1) {
      return res.status(400).json({
        message: "ID rakitan tidak valid",
      });
    }

    const build = await prisma.pcBuild.findFirst({
      where: {
        id: buildId,
        userId: req.user.userId,
      },
    });

    if (!build) {
      return res.status(404).json({
        message: "Rakitan tidak ditemukan",
      });
    }

    await prisma.pcBuild.delete({
      where: {
        id: buildId,
      },
    });

    res.status(200).json({
      message: "Rakitan berhasil dihapus",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Gagal menghapus rakitan",
    });
  }
};

module.exports = {
  getComponentTypes,
  getProductsByComponent,
  createBuild,
  getMyBuilds,
  getBuildById,
  setBuildItem,
  removeBuildItem,
  deleteBuild,
};
