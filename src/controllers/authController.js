import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import nodemailer from "nodemailer";

const prisma = new PrismaClient();

// const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    // const otp = generateOTP();

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        // otp,
        // otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
      },
    });

    // await transporter.sendMail({
    //   to: email,
    //   subject: "FastFood App Email Verification",
    //   text: `Your OTP code is ${otp}. It expires in 10 minutes.`,
    // });

    res.status(201).json({
      message: "User registered successfully.",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.otp !== otp || user.otpExpires < new Date())
      return res.status(400).json({ error: "Invalid or expired OTP" });

    await prisma.user.update({
      where: { email },
      data: { isVerified: true, otp: null, otpExpires: null },
    });

    res.json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Invalid credentials" });
    // if (!user.isVerified) return res.status(403).json({ error: "Email not verified" });

    // const token = jwt.sign(
    //   { id: user.id, isAdmin: user.isAdmin },
    //   process.env.JWT_SECRET,
    //   { expiresIn: "7d" }
    // );

    // res.json({ message: "Login successful", token });
    res.json({ 
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name, 
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
