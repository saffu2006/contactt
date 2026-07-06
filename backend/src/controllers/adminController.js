const prisma = require('../utils/prisma');
const { sendSuccess, sendError } = require('../utils/response');

const userSelect = { id: true, username: true, email: true, profileImage: true, role: true, createdAt: true };

// GET /api/admin/stats
const getAdminStats = async (req, res) => {
  try {
    const [totalUsers, totalContacts, totalFavorites, recentUsers, recentContacts] = await Promise.all([
      prisma.user.count(),
      prisma.contact.count(),
      prisma.contact.count({ where: { isFavorite: true } }),
      prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: userSelect }),
      prisma.contact.findMany({
        orderBy: { createdAt: 'desc' }, take: 5,
        include: { user: { select: { username: true } } },
      }),
    ]);
    sendSuccess(res, { totalUsers, totalContacts, totalFavorites, recentUsers, recentContacts });
  } catch (err) {
    sendError(res, err.message);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = search
      ? { OR: [{ username: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }
      : {};
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: { ...userSelect, _count: { select: { contacts: true } } },
      }),
      prisma.user.count({ where }),
    ]);
    sendSuccess(res, { users, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    sendError(res, err.message);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (id === req.user.id) return sendError(res, 'Cannot delete your own account', 400);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return sendError(res, 'User not found', 404);
    await prisma.user.delete({ where: { id } });
    sendSuccess(res, null, 'User deleted successfully');
  } catch (err) {
    sendError(res, err.message);
  }
};

// PATCH /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { role } = req.body;
    if (!['ADMIN', 'USER'].includes(role)) return sendError(res, 'Invalid role', 400);
    if (id === req.user.id) return sendError(res, 'Cannot change your own role', 400);
    const user = await prisma.user.update({ where: { id }, data: { role }, select: userSelect });
    sendSuccess(res, user, 'Role updated');
  } catch (err) {
    sendError(res, err.message);
  }
};

// GET /api/admin/contacts
const getAllContacts = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = search
      ? { OR: [{ fullName: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] }
      : {};
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { username: true, email: true } } },
      }),
      prisma.contact.count({ where }),
    ]);
    sendSuccess(res, { contacts, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    sendError(res, err.message);
  }
};

// DELETE /api/admin/contacts/:id
const deleteAnyContact = async (req, res) => {
  try {
    const contact = await prisma.contact.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!contact) return sendError(res, 'Contact not found', 404);
    await prisma.contact.delete({ where: { id: parseInt(req.params.id) } });
    sendSuccess(res, null, 'Contact deleted');
  } catch (err) {
    sendError(res, err.message);
  }
};

module.exports = { getAdminStats, getAllUsers, deleteUser, updateUserRole, getAllContacts, deleteAnyContact };
