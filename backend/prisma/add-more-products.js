
const prisma = require("../src/config/prisma");

const products = [
  // PROCESSOR
  { category: "Processor", name: "AMD Ryzen 5 5500", brand: "AMD", price: 1250000, stock: 15, slug: "amd-ryzen-5-5500" },
  { category: "Processor", name: "AMD Ryzen 7 5800X", brand: "AMD", price: 2850000, stock: 8, slug: "amd-ryzen-7-5800x" },
  { category: "Processor", name: "AMD Ryzen 9 5900X", brand: "AMD", price: 4200000, stock: 5, slug: "amd-ryzen-9-5900x" },
  { category: "Processor", name: "Intel Core i3-12100F", brand: "Intel", price: 1450000, stock: 12, slug: "intel-core-i3-12100f" },
  { category: "Processor", name: "Intel Core i7-12700F", brand: "Intel", price: 3650000, stock: 7, slug: "intel-core-i7-12700f" },

  // VGA
  { category: "VGA", name: "MSI GeForce RTX 3050 Ventus 8GB", brand: "MSI", price: 3200000, stock: 8, slug: "msi-rtx-3050-ventus-8gb" },
  { category: "VGA", name: "ASUS Dual GeForce RTX 4070 12GB", brand: "ASUS", price: 9500000, stock: 4, slug: "asus-rtx-4070-12gb" },
  { category: "VGA", name: "Gigabyte GeForce RTX 4070 SUPER 12GB", brand: "Gigabyte", price: 11200000, stock: 4, slug: "gigabyte-rtx-4070-super-12gb" },
  { category: "VGA", name: "Sapphire Radeon RX 6700 XT 12GB", brand: "Sapphire", price: 5700000, stock: 5, slug: "sapphire-rx-6700-xt-12gb" },
  { category: "VGA", name: "ASRock Radeon RX 7800 XT 16GB", brand: "ASRock", price: 8500000, stock: 3, slug: "asrock-rx-7800-xt-16gb" },

  // MOTHERBOARD
  { category: "Motherboard", name: "ASUS TUF Gaming B550-Plus", brand: "ASUS", price: 2350000, stock: 7, slug: "asus-tuf-gaming-b550-plus" },
  { category: "Motherboard", name: "MSI MAG B650 Tomahawk WiFi", brand: "MSI", price: 3950000, stock: 4, slug: "msi-mag-b650-tomahawk-wifi" },
  { category: "Motherboard", name: "Gigabyte A520M S2H", brand: "Gigabyte", price: 1050000, stock: 10, slug: "gigabyte-a520m-s2h" },
  { category: "Motherboard", name: "ASUS Prime H610M-K D4", brand: "ASUS", price: 1250000, stock: 9, slug: "asus-prime-h610m-k-d4" },
  { category: "Motherboard", name: "MSI PRO Z790-P WiFi", brand: "MSI", price: 4200000, stock: 3, slug: "msi-pro-z790-p-wifi" },

  // RAM
  { category: "RAM", name: "Corsair Vengeance LPX 16GB DDR4", brand: "Corsair", price: 650000, stock: 20, slug: "corsair-vengeance-lpx-16gb-ddr4" },
  { category: "RAM", name: "Kingston Fury Beast 32GB DDR4", brand: "Kingston", price: 1250000, stock: 12, slug: "kingston-fury-beast-32gb-ddr4" },
  { category: "RAM", name: "Team T-Force Delta RGB 16GB DDR4", brand: "Team", price: 780000, stock: 15, slug: "team-tforce-delta-rgb-16gb-ddr4" },
  { category: "RAM", name: "Corsair Vengeance 32GB DDR5", brand: "Corsair", price: 1750000, stock: 8, slug: "corsair-vengeance-32gb-ddr5" },
  { category: "RAM", name: "G.Skill Trident Z5 RGB 32GB DDR5", brand: "G.Skill", price: 2150000, stock: 6, slug: "gskill-trident-z5-rgb-32gb-ddr5" },

  // STORAGE
  { category: "Storage", name: "Samsung 980 PRO NVMe 1TB", brand: "Samsung", price: 1850000, stock: 10, slug: "samsung-980-pro-nvme-1tb" },
  { category: "Storage", name: "WD Black SN770 NVMe 1TB", brand: "Western Digital", price: 1450000, stock: 12, slug: "wd-black-sn770-nvme-1tb" },
  { category: "Storage", name: "Crucial P3 Plus NVMe 2TB", brand: "Crucial", price: 2350000, stock: 7, slug: "crucial-p3-plus-nvme-2tb" },
  { category: "Storage", name: "Seagate Barracuda HDD 2TB", brand: "Seagate", price: 950000, stock: 10, slug: "seagate-barracuda-hdd-2tb" },
  { category: "Storage", name: "Kingston A400 SSD 480GB", brand: "Kingston", price: 550000, stock: 18, slug: "kingston-a400-ssd-480gb" },

  // POWER SUPPLY
  { category: "Power Supply", name: "Corsair CV650 650W 80 Plus Bronze", brand: "Corsair", price: 950000, stock: 9, slug: "corsair-cv650-650w" },
  { category: "Power Supply", name: "Cooler Master MWE 750W Gold", brand: "Cooler Master", price: 1450000, stock: 6, slug: "cooler-master-mwe-750w-gold" },
  { category: "Power Supply", name: "Seasonic Focus GX-850 850W", brand: "Seasonic", price: 2250000, stock: 4, slug: "seasonic-focus-gx-850" },
  { category: "Power Supply", name: "DeepCool PK650D 650W", brand: "DeepCool", price: 850000, stock: 10, slug: "deepcool-pk650d-650w" },

  // CASING
  { category: "Casing", name: "NZXT H5 Flow Black", brand: "NZXT", price: 1450000, stock: 5, slug: "nzxt-h5-flow-black" },
  { category: "Casing", name: "Lian Li Lancool 216 RGB", brand: "Lian Li", price: 1850000, stock: 4, slug: "lian-li-lancool-216-rgb" },
  { category: "Casing", name: "Cooler Master MasterBox TD500 Mesh", brand: "Cooler Master", price: 1650000, stock: 6, slug: "cooler-master-td500-mesh" },
  { category: "Casing", name: "Montech Air 100 ARGB", brand: "Montech", price: 850000, stock: 10, slug: "montech-air-100-argb" },

  // MONITOR
  { category: "Monitor", name: "LG UltraGear 24GN60R 24 Inch", brand: "LG", price: 1850000, stock: 7, slug: "lg-ultragear-24gn60r" },
  { category: "Monitor", name: "ASUS TUF Gaming VG27AQ 27 Inch", brand: "ASUS", price: 4200000, stock: 4, slug: "asus-tuf-vg27aq-27-inch" },
  { category: "Monitor", name: "AOC 24G2SP 24 Inch 165Hz", brand: "AOC", price: 2250000, stock: 8, slug: "aoc-24g2sp-165hz" },
  { category: "Monitor", name: "Samsung Odyssey G5 27 Inch", brand: "Samsung", price: 3850000, stock: 5, slug: "samsung-odyssey-g5-27-inch" },

  // PERIFERAL
  { category: "Periferal", name: "Logitech G502 Hero Gaming Mouse", brand: "Logitech", price: 650000, stock: 15, slug: "logitech-g502-hero" },
  { category: "Periferal", name: "Razer DeathAdder Essential", brand: "Razer", price: 350000, stock: 18, slug: "razer-deathadder-essential" },
  { category: "Periferal", name: "Logitech G213 Prodigy Keyboard", brand: "Logitech", price: 650000, stock: 10, slug: "logitech-g213-prodigy" },
  { category: "Periferal", name: "Royal Kludge RK84 Mechanical Keyboard", brand: "Royal Kludge", price: 950000, stock: 8, slug: "royal-kludge-rk84" },
  { category: "Periferal", name: "HyperX Cloud II Gaming Headset", brand: "HyperX", price: 1150000, stock: 7, slug: "hyperx-cloud-ii-headset" },
  { category: "Periferal", name: "Fantech HG11 Captain 7.1 Headset", brand: "Fantech", price: 350000, stock: 15, slug: "fantech-hg11-headset" },
  { category: "Periferal", name: "Logitech C920 HD Pro Webcam", brand: "Logitech", price: 950000, stock: 6, slug: "logitech-c920-webcam" },
  { category: "Periferal", name: "TP-Link Archer T3U Plus WiFi Adapter", brand: "TP-Link", price: 250000, stock: 12, slug: "tp-link-archer-t3u-plus" },
];

async function main() {
  let added = 0;

  for (const item of products) {
    const category = await prisma.category.findFirst({
      where: { name: item.category },
    });

    if (!category) {
      console.log(`Kategori tidak ditemukan: ${item.category}`);
      continue;
    }

    const image = `https://placehold.co/600x600/eef2ff/1e40af?text=${encodeURIComponent(item.name)}`;

    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        categoryId: category.id,
        name: item.name,
        slug: item.slug,
        description: `${item.name} merupakan produk ${item.category} untuk kebutuhan komputer dan teknologi.`,
        price: item.price,
        stock: item.stock,
        brand: item.brand,
        image,
        isActive: true,
      },
    });

    added++;
    console.log(`Diproses: ${item.name}`);
  }

  console.log("\\nPenambahan produk selesai!");
  console.log(`Total produk tambahan diproses: ${added}`);
}

main()
  .catch((error) => {
    console.error("Gagal menambahkan produk:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
