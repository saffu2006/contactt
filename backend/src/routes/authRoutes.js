const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.get('/check-admin', async (req, res) => {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = require('../utils/prisma');
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    res.json({ success: true, data: { exists: !!admin } });
  } catch { res.json({ success: true, data: { exists: false } }); }
});
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, upload.single('profileImage'), updateProfile);

module.exports = router;
