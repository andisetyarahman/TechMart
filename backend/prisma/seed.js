
const prisma = require("../src/config/prisma");

const categories = [
  {
    name: "Processor",
    slug: "processor",
    description: "Prosesor untuk komputer desktop",
  },
  {
    name: "VGA",
    slug: "vga",
    description: "Kartu grafis untuk gaming dan produktivitas",
  },
  {
    name: "Motherboard",
    slug: "motherboard",
    description: "Papan utama untuk merakit komputer",
  },
  {
    name: "RAM",
    slug: "ram",
    description: "Memori komputer",
  },
  {
    name: "Storage",
    slug: "storage",
    description: "SSD dan media penyimpanan",
  },
  {
    name: "Power Supply",
    slug: "power-supply",
    description: "Catu daya komputer",
  },
  {
    name: "Casing",
    slug: "casing",
    description: "Casing komputer",
  },
  {
    name: "Monitor",
    slug: "monitor",
    description: "Monitor untuk komputer",
  },
  {
    name: "Periferal",
    slug: "periferal",
    description: "Keyboard, mouse, dan aksesoris komputer",
  },
];

const componentTypes = [
  "Processor",
  "VGA",
  "Motherboard",
  "RAM",
  "Storage",
  "Power Supply",
  "Casing",
  "Monitor",
];

const products = [
  // PROCESSOR
  {
    name: "AMD Ryzen 5 5600",
    slug: "amd-ryzen-5-5600",
    category: "processor",
    brand: "AMD",
    price: 1750000,
    stock: 15,
    type: "Processor",
    description: "Prosesor AMD Ryzen 5 5600 dengan 6 core dan 12 thread untuk gaming dan produktivitas.",
  },
  {
    name: "AMD Ryzen 5 5600X",
    slug: "amd-ryzen-5-5600x",
    category: "processor",
    brand: "AMD",
    price: 1950000,
    stock: 12,
    type: "Processor",
    description: "Prosesor AMD Ryzen 5 5600X dengan performa tinggi untuk kebutuhan gaming.",
  },
  {
    name: "AMD Ryzen 7 5700X",
    slug: "amd-ryzen-7-5700x",
    category: "processor",
    brand: "AMD",
    price: 2650000,
    stock: 10,
    type: "Processor",
    description: "Prosesor 8 core 16 thread untuk multitasking, gaming, dan pekerjaan berat.",
  },
  {
    name: "AMD Ryzen 5 7600",
    slug: "amd-ryzen-5-7600",
    category: "processor",
    brand: "AMD",
    price: 3150000,
    stock: 8,
    type: "Processor",
    description: "Prosesor AMD generasi terbaru dengan arsitektur Zen 4 dan socket AM5.",
  },
  {
    name: "Intel Core i5-12400F",
    slug: "intel-core-i5-12400f",
    category: "processor",
    brand: "Intel",
    price: 1850000,
    stock: 14,
    type: "Processor",
    description: "Prosesor Intel Core i5 generasi ke-12 untuk komputer gaming dan harian.",
  },
  {
    name: "Intel Core i5-13400F",
    slug: "intel-core-i5-13400f",
    category: "processor",
    brand: "Intel",
    price: 2850000,
    stock: 9,
    type: "Processor",
    description: "Prosesor Intel generasi ke-13 dengan kombinasi performa dan efisiensi.",
  },

  // VGA
  {
    name: "NVIDIA GeForce GTX 1660 Super",
    slug: "nvidia-gtx-1660-super",
    category: "vga",
    brand: "NVIDIA",
    price: 2450000,
    stock: 7,
    type: "VGA",
    description: "Kartu grafis untuk gaming Full HD dan penggunaan komputer sehari-hari.",
  },
  {
    name: "NVIDIA GeForce RTX 3060 12GB",
    slug: "nvidia-rtx-3060-12gb",
    category: "vga",
    brand: "NVIDIA",
    price: 4250000,
    stock: 8,
    type: "VGA",
    description: "Kartu grafis RTX 3060 dengan VRAM 12GB untuk gaming dan rendering.",
  },
  {
    name: "NVIDIA GeForce RTX 4060 8GB",
    slug: "nvidia-rtx-4060-8gb",
    category: "vga",
    brand: "NVIDIA",
    price: 4850000,
    stock: 10,
    type: "VGA",
    description: "GPU generasi RTX 40 dengan dukungan teknologi DLSS 3.",
  },
  {
    name: "NVIDIA GeForce RTX 4060 Ti 8GB",
    slug: "nvidia-rtx-4060-ti-8gb",
    category: "vga",
    brand: "NVIDIA",
    price: 6250000,
    stock: 5,
    type: "VGA",
    description: "Kartu grafis untuk gaming dengan performa lebih tinggi di resolusi Full HD dan 1440p.",
  },
  {
    name: "AMD Radeon RX 6600 8GB",
    slug: "amd-radeon-rx-6600",
    category: "vga",
    brand: "AMD",
    price: 3150000,
    stock: 6,
    type: "VGA",
    description: "Kartu grafis AMD Radeon untuk gaming Full HD.",
  },
  {
    name: "AMD Radeon RX 7600 8GB",
    slug: "amd-radeon-rx-7600",
    category: "vga",
    brand: "AMD",
    price: 4250000,
    stock: 5,
    type: "VGA",
    description: "GPU AMD RDNA 3 untuk gaming modern.",
  },

  // MOTHERBOARD
  {
    name: "MSI B550M PRO-VDH WIFI",
    slug: "msi-b550m-pro-vdh-wifi",
    category: "motherboard",
    brand: "MSI",
    price: 1750000,
    stock: 10,
    type: "Motherboard",
    description: "Motherboard AM4 dengan dukungan WiFi dan RAM DDR4.",
  },
  {
    name: "ASUS PRIME A520M-K",
    slug: "asus-prime-a520m-k",
    category: "motherboard",
    brand: "ASUS",
    price: 950000,
    stock: 12,
    type: "Motherboard",
    description: "Motherboard micro-ATX untuk prosesor AMD socket AM4.",
  },
  {
    name: "Gigabyte B550M DS3H",
    slug: "gigabyte-b550m-ds3h",
    category: "motherboard",
    brand: "Gigabyte",
    price: 1450000,
    stock: 8,
    type: "Motherboard",
    description: "Motherboard AMD B550 dengan dukungan PCIe 4.0.",
  },
  {
    name: "MSI PRO B760M-A WIFI",
    slug: "msi-pro-b760m-a-wifi",
    category: "motherboard",
    brand: "MSI",
    price: 2350000,
    stock: 6,
    type: "Motherboard",
    description: "Motherboard Intel socket LGA 1700 dengan konektivitas WiFi.",
  },

  // RAM
  {
    name: "Kingston Fury Beast 16GB DDR4",
    slug: "kingston-fury-beast-16gb-ddr4",
    category: "ram",
    brand: "Kingston",
    price: 650000,
    stock: 20,
    type: "RAM",
    description: "RAM DDR4 16GB untuk gaming dan multitasking.",
  },
  {
    name: "Corsair Vengeance LPX 16GB DDR4",
    slug: "corsair-vengeance-lpx-16gb-ddr4",
    category: "ram",
    brand: "Corsair",
    price: 720000,
    stock: 15,
    type: "RAM",
    description: "Memori DDR4 16GB dengan desain low profile.",
  },
  {
    name: "Kingston Fury Beast 32GB DDR4",
    slug: "kingston-fury-beast-32gb-ddr4",
    category: "ram",
    brand: "Kingston",
    price: 1250000,
    stock: 10,
    type: "RAM",
    description: "RAM DDR4 kapasitas 32GB untuk multitasking dan produktivitas.",
  },
  {
    name: "Corsair Vengeance 32GB DDR5",
    slug: "corsair-vengeance-32gb-ddr5",
    category: "ram",
    brand: "Corsair",
    price: 1650000,
    stock: 8,
    type: "RAM",
    description: "Memori DDR5 32GB untuk platform komputer generasi terbaru.",
  },

  // STORAGE
  {
    name: "Kingston NV2 500GB NVMe",
    slug: "kingston-nv2-500gb",
    category: "storage",
    brand: "Kingston",
    price: 550000,
    stock: 20,
    type: "Storage",
    description: "SSD NVMe 500GB untuk mempercepat proses booting dan loading aplikasi.",
  },
  {
    name: "Kingston NV2 1TB NVMe",
    slug: "kingston-nv2-1tb",
    category: "storage",
    brand: "Kingston",
    price: 950000,
    stock: 15,
    type: "Storage",
    description: "SSD NVMe 1TB dengan kapasitas penyimpanan besar.",
  },
  {
    name: "Samsung 980 500GB NVMe",
    slug: "samsung-980-500gb",
    category: "storage",
    brand: "Samsung",
    price: 850000,
    stock: 10,
    type: "Storage",
    description: "SSD Samsung NVMe 500GB untuk kebutuhan komputer cepat dan responsif.",
  },
  {
    name: "WD Blue SN580 1TB NVMe",
    slug: "wd-blue-sn580-1tb",
    category: "storage",
    brand: "Western Digital",
    price: 1250000,
    stock: 12,
    type: "Storage",
    description: "SSD NVMe 1TB untuk penyimpanan game, aplikasi, dan file.",
  },

  // POWER SUPPLY
  {
    name: "Cooler Master MWE 550 Bronze V2",
    slug: "cooler-master-mwe-550-bronze",
    category: "power-supply",
    brand: "Cooler Master",
    price: 750000,
    stock: 10,
    type: "Power Supply",
    description: "Power supply 550W dengan sertifikasi 80 Plus Bronze.",
  },
  {
    name: "Corsair CV650 650W",
    slug: "corsair-cv650-650w",
    category: "power-supply",
    brand: "Corsair",
    price: 950000,
    stock: 8,
    type: "Power Supply",
    description: "Power supply 650W untuk kebutuhan komputer gaming.",
  },
  {
    name: "DeepCool PK750D 750W",
    slug: "deepcool-pk750d-750w",
    category: "power-supply",
    brand: "DeepCool",
    price: 1050000,
    stock: 7,
    type: "Power Supply",
    description: "Power supply 750W untuk sistem komputer dengan kebutuhan daya tinggi.",
  },

  // CASING
  {
    name: "DeepCool Matrexx 40",
    slug: "deepcool-matrexx-40",
    category: "casing",
    brand: "DeepCool",
    price: 550000,
    stock: 10,
    type: "Casing",
    description: "Casing komputer micro-ATX dengan desain minimalis.",
  },
  {
    name: "NZXT H5 Flow",
    slug: "nzxt-h5-flow",
    category: "casing",
    brand: "NZXT",
    price: 1450000,
    stock: 5,
    type: "Casing",
    description: "Casing mid-tower dengan desain airflow untuk pendinginan optimal.",
  },
  {
    name: "Cooler Master MasterBox Q300L",
    slug: "cooler-master-masterbox-q300l",
    category: "casing",
    brand: "Cooler Master",
    price: 650000,
    stock: 8,
    type: "Casing",
    description: "Casing micro-ATX dengan desain modular dan ventilasi udara.",
  },

  // MONITOR
  {
    name: "AOC 24G2 24 Inch",
    slug: "aoc-24g2-24-inch",
    category: "monitor",
    brand: "AOC",
    price: 1850000,
    stock: 7,
    type: "Monitor",
    description: "Monitor gaming 24 inci dengan refresh rate tinggi.",
  },
  {
    name: "LG UltraGear 24GN60R",
    slug: "lg-ultragear-24gn60r",
    category: "monitor",
    brand: "LG",
    price: 2150000,
    stock: 6,
    type: "Monitor",
    description: "Monitor gaming Full HD dengan refresh rate 144Hz.",
  },
  {
    name: "Samsung Odyssey G5 27 Inch",
    slug: "samsung-odyssey-g5-27-inch",
    category: "monitor",
    brand: "Samsung",
    price: 3650000,
    stock: 4,
    type: "Monitor",
    description: "Monitor gaming 27 inci dengan resolusi QHD.",
  },

  // PERIFERAL
  {
    name: "Logitech G102 Lightsync",
    slug: "logitech-g102-lightsync",
    category: "periferal",
    brand: "Logitech",
    price: 250000,
    stock: 20,
    description: "Mouse gaming dengan sensor presisi dan pencahayaan RGB.",
  },
  {
    name: "Logitech K120 Keyboard",
    slug: "logitech-k120-keyboard",
    category: "periferal",
    brand: "Logitech",
    price: 120000,
    stock: 25,
    description: "Keyboard kabel dengan desain sederhana untuk kebutuhan harian.",
  },
  {
    name: "Rexus Daxa M71 Pro",
    slug: "rexus-daxa-m71-pro",
    category: "periferal",
    brand: "Rexus",
    price: 550000,
    stock: 10,
    description: "Keyboard mekanikal dengan desain compact untuk gaming dan produktivitas.",
  },

  {
    name: "Logitech G335 Gaming Headset",
    slug: "logitech-g335-gaming-headset",
    category: "periferal",
    brand: "Logitech",
    price: 850000,
    stock: 8,
    description: "Headset gaming dengan desain ringan dan mikrofon bawaan.",
  },
  {
    name: "Razer DeathAdder Essential",
    slug: "razer-deathadder-essential",
    category: "periferal",
    brand: "Razer",
    price: 350000,
    stock: 12,
    description: "Mouse gaming ergonomis untuk penggunaan sehari-hari.",
  },
  {
    name: "Fantech MP64 Mousepad",
    slug: "fantech-mp64-mousepad",
    category: "periferal",
    brand: "Fantech",
    price: 85000,
    stock: 30,
    description: "Mousepad gaming dengan permukaan yang nyaman untuk pergerakan mouse.",
  },
  {
    name: "Logitech C270 Webcam",
    slug: "logitech-c270-webcam",
    category: "periferal",
    brand: "Logitech",
    price: 350000,
    stock: 10,
    description: "Webcam HD untuk video meeting, kuliah online, dan streaming.",
  },

];

async function main() {
  console.log("Mulai memasukkan data TechMart...");

  // 1. Buat kategori
  const categoryMap = {};

  for (const category of categories) {
    const savedCategory = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });

    categoryMap[category.slug] = savedCategory.id;
  }

  console.log(`${categories.length} kategori berhasil disiapkan.`);

  // 2. Buat tipe komponen PC Builder
  const componentMap = {};

  for (const name of componentTypes) {
    const component = await prisma.componentType.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    componentMap[name] = component.id;
  }

  console.log(`${componentTypes.length} tipe komponen berhasil disiapkan.`);

  // 3. Masukkan produk dan hubungkan ke kategori
  let inserted = 0;

  for (const item of products) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        stock: item.stock,
        brand: item.brand,
        categoryId: categoryMap[item.category],
        isActive: true,
      },
    });

    // 4. Hubungkan produk yang merupakan komponen PC
    if (item.type) {
      await prisma.productComponent.upsert({
        where: {
          productId_componentTypeId: {
            productId: product.id,
            componentTypeId: componentMap[item.type],
          },
        },
        update: {},
        create: {
          productId: product.id,
          componentTypeId: componentMap[item.type],
        },
      });
    }

    inserted++;
    console.log(`Produk diproses: ${product.name}`);
  }

  console.log("--------------------------------");
  console.log("SEED TECHMART SELESAI!");
  console.log(`Total kategori: ${categories.length}`);
  console.log(`Total tipe komponen: ${componentTypes.length}`);
  console.log(`Total produk diproses: ${inserted}`);
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
