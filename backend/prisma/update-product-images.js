
const prisma = require("../src/config/prisma");

async function main() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  let updated = 0;

  for (const product of products) {
    const imageUrl = `https://placehold.co/600x600/eef2ff/1e40af?text=${encodeURIComponent(
      product.name
    )}`;

    await prisma.product.update({
      where: { id: product.id },
      data: { image: imageUrl },
    });

    updated++;
    console.log(`Gambar diperbarui: ${product.name}`);
  }

  console.log("--------------------------------");
  console.log(`Berhasil memperbarui ${updated} gambar produk.`);
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("Gagal memperbarui gambar:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
