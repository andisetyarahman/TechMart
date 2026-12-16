
const express = require("express");

const {
  getComponentTypes,
  getProductsByComponent,
  createBuild,
  getMyBuilds,
  getBuildById,
  setBuildItem,
  removeBuildItem,
  deleteBuild,
} = require("../controllers/pc-builder.controller");

const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// Semua fitur PC Builder membutuhkan login
router.use(authMiddleware);

// Melihat jenis komponen
router.get("/component-types", getComponentTypes);

// Melihat produk berdasarkan jenis komponen
router.get(
  "/components/:componentTypeId/products",
  getProductsByComponent
);

// Membuat rakitan baru
router.post("/builds", createBuild);

// Melihat seluruh rakitan customer
router.get("/builds", getMyBuilds);

// Melihat detail rakitan
router.get("/builds/:buildId", getBuildById);

// Menambahkan atau mengganti komponen
router.put(
  "/builds/:buildId/items/:componentTypeId",
  setBuildItem
);

// Menghapus komponen dari rakitan
router.delete(
  "/builds/:buildId/items/:componentTypeId",
  removeBuildItem
);

// Menghapus rakitan
router.delete("/builds/:buildId", deleteBuild);

module.exports = router;
