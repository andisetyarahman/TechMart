const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validasi sederhana
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, dan password wajib diisi"
      });
    }

    // Cek email sudah terdaftar atau belum
    const existingUser = await prisma.user.findUnique({
      where: {
        email
      }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email sudah terdaftar"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Buat user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true
      }
    });

    return res.status(201).json({
      message: "Registrasi berhasil",
      user
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server"
    });
  }
};


// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi"
      });
    }

    // Cari user
    const user = await prisma.user.findUnique({
      where: {
        email
      }
    });

    if (!user) {
      return res.status(401).json({
        message: "Email atau password salah"
      });
    }

    // Cek password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Email atau password salah"
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    return res.status(200).json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server"
    });
  }
};


// GET CURRENT USER
const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.userId
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        message: "User tidak ditemukan"
      });
    }

    return res.status(200).json({
      user
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server"
    });
  }
};


module.exports = {
  register,
  login,
  me
};