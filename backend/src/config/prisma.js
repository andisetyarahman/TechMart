require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");

const adapter = new PrismaMariaDb(
  process.env.DATABASE_URL || {
    host: "localhost",
    port: 3306,
    user: "root",
    password: "",
    database: "techmart",
  }
);

const prisma = new PrismaClient({
  adapter,
});

module.exports = prisma;