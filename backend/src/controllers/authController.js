const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { sendSuccess, sendError } = require('../utils/response');

const userSelect = { id: true, username: true, email: true, profileImage: true, role: true, createdAt: true };

const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password)
      return sendError(res, 'All fields are required', 400);

    const exists = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (exists) return sendError(res, 'Username or email already exists', 409);

    const hashed = await bcrypt.hash(password, 12);
    let allowedRole = role === 'ADMIN' ? 'ADMIN' : 'USER';
    if (allowedRole === 'ADMIN') {
      const adminExists = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
      if (adminExists) return sendError(res, 'An admin account already exists. Only one admin is allowed.', 409);
    }
    const user = await prisma.user.create({
      data: { username, email, password: hashed, role: allowedRole },
      select: userSelect,
    });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    sendSuccess(res, { user, token }, 'Registration successful', 201);
  } catch (err) {
    sendError(res, err.message);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 'Email and password are required', 400);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return sendError(res, 'Invalid credentials', 401);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return sendError(res, 'Invalid credentials', 401);

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    const { password: _, ...userData } = user;
    sendSuccess(res, { user: userData, token }, 'Login successful');
  } catch (err) {
    sendError(res, err.message);
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: userSelect });
    if (!user) return sendError(res, 'User not found', 404);
    sendSuccess(res, user);
  } catch (err) {
    sendError(res, err.message);
  }
};

const updateProfile = async (req, res) => {
  try {
    const { username } = req.body;
    const profileImage = req.file ? `/uploads/${req.file.filename}` : undefined;
    const data = {};
    if (username) data.username = username;
    if (profileImage) data.profileImage = profileImage;
    const user = await prisma.user.update({ where: { id: req.user.id }, data, select: userSelect });
    sendSuccess(res, user, 'Profile updated');
  } catch (err) {
    sendError(res, err.message);
  }
};

module.exports = { register, login, getProfile, updateProfile };
