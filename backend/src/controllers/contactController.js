const prisma = require('../utils/prisma');
const { sendSuccess, sendError } = require('../utils/response');

const getSystemUserId = async () => {
  const u = await prisma.user.findUnique({ where: { email: 'system@contacthub.com' } });
  return u?.id || null;
};

const getContacts = async (req, res) => {
  try {
    const { search, favorite, page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = req.query;
    const userId = req.user.id;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const systemUserId = await getSystemUserId();

    const userIds = systemUserId ? [userId, systemUserId] : [userId];

    const baseWhere = { userId: { in: userIds } };
    if (favorite === 'true') baseWhere.isFavorite = true;

    const searchWhere = search ? {
      AND: [
        { userId: { in: userIds } },
        {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
            { company: { contains: search, mode: 'insensitive' } },
          ],
        },
        ...(favorite === 'true' ? [{ isFavorite: true }] : []),
      ],
    } : baseWhere;

    const validSortFields = ['fullName', 'createdAt', 'updatedAt', 'company'];
    const sortField = validSortFields.includes(sort) ? sort : 'createdAt';
    const sortOrder = order === 'asc' ? 'asc' : 'desc';

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({ where: searchWhere, skip, take: parseInt(limit), orderBy: { [sortField]: sortOrder } }),
      prisma.contact.count({ where: searchWhere }),
    ]);

    const result = contacts.map(c => ({ ...c, isDefault: c.userId === systemUserId }));

    sendSuccess(res, {
      contacts: result,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    sendError(res, err.message);
  }
};

const getContact = async (req, res) => {
  try {
    const systemUserId = await getSystemUserId();
    const contact = await prisma.contact.findFirst({
      where: { id: parseInt(req.params.id), userId: { in: [req.user.id, systemUserId || -1] } },
    });
    if (!contact) return sendError(res, 'Contact not found', 404);
    sendSuccess(res, { ...contact, isDefault: contact.userId === systemUserId });
  } catch (err) {
    sendError(res, err.message);
  }
};

const createContact = async (req, res) => {
  try {
    const { fullName, phone, email, address, company, notes, isFavorite } = req.body;
    if (!fullName) return sendError(res, 'Full name is required', 400);
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const contact = await prisma.contact.create({
      data: {
        userId: req.user.id, fullName,
        phone: phone || null, email: email || null,
        address: address || null, company: company || null,
        notes: notes || null, image,
        isFavorite: isFavorite === 'true' || isFavorite === true,
      },
    });
    sendSuccess(res, contact, 'Contact created successfully', 201);
  } catch (err) {
    sendError(res, err.message);
  }
};

const updateContact = async (req, res) => {
  try {
    const existing = await prisma.contact.findFirst({ where: { id: parseInt(req.params.id), userId: req.user.id } });
    if (!existing) return sendError(res, 'Contact not found or not authorized', 404);
    const { fullName, phone, email, address, company, notes, isFavorite } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : existing.image;
    const contact = await prisma.contact.update({
      where: { id: parseInt(req.params.id) },
      data: {
        fullName: fullName || existing.fullName,
        phone: phone !== undefined ? phone : existing.phone,
        email: email !== undefined ? email : existing.email,
        address: address !== undefined ? address : existing.address,
        company: company !== undefined ? company : existing.company,
        notes: notes !== undefined ? notes : existing.notes,
        image,
        isFavorite: isFavorite !== undefined ? (isFavorite === 'true' || isFavorite === true) : existing.isFavorite,
      },
    });
    sendSuccess(res, contact, 'Contact updated successfully');
  } catch (err) {
    sendError(res, err.message);
  }
};

const deleteContact = async (req, res) => {
  try {
    const existing = await prisma.contact.findFirst({ where: { id: parseInt(req.params.id), userId: req.user.id } });
    if (!existing) return sendError(res, 'Contact not found or not authorized', 404);
    await prisma.contact.delete({ where: { id: parseInt(req.params.id) } });
    sendSuccess(res, null, 'Contact deleted successfully');
  } catch (err) {
    sendError(res, err.message);
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const systemUserId = await getSystemUserId();
    const existing = await prisma.contact.findFirst({
      where: { id: parseInt(req.params.id), userId: { in: [req.user.id, systemUserId || -1] } },
    });
    if (!existing) return sendError(res, 'Contact not found', 404);
    const contact = await prisma.contact.update({
      where: { id: parseInt(req.params.id) },
      data: { isFavorite: !existing.isFavorite },
    });
    sendSuccess(res, contact, `Contact ${contact.isFavorite ? 'added to' : 'removed from'} favorites`);
  } catch (err) {
    sendError(res, err.message);
  }
};

const getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const systemUserId = await getSystemUserId();
    const userIds = systemUserId ? [userId, systemUserId] : [userId];

    const [total, favorites, recent, allContacts] = await Promise.all([
      prisma.contact.count({ where: { userId: { in: userIds } } }),
      prisma.contact.count({ where: { userId: { in: userIds }, isFavorite: true } }),
      prisma.contact.findMany({ where: { userId: { in: userIds } }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.contact.findMany({ where: { userId: { in: userIds } }, select: { createdAt: true, email: true, phone: true, company: true, isFavorite: true } }),
    ]);

    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const count = allContacts.filter(c => new Date(c.createdAt) >= d && new Date(c.createdAt) < end).length;
      monthlyData.push({ month: d.toLocaleString('default', { month: 'short' }), count });
    }

    const fieldStats = [
      { field: 'Email', count: allContacts.filter(c => c.email).length },
      { field: 'Phone', count: allContacts.filter(c => c.phone).length },
      { field: 'Company', count: allContacts.filter(c => c.company).length },
      { field: 'Favorites', count: allContacts.filter(c => c.isFavorite).length },
    ];

    const companyCounts = {};
    allContacts.forEach(c => { if (c.company) companyCounts[c.company] = (companyCounts[c.company] || 0) + 1; });
    let topCompanies = Object.entries(companyCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));
    if (topCompanies.length === 0) {
      topCompanies = [
        { name: 'Google', count: 1 }, { name: 'Microsoft', count: 1 },
        { name: 'Apple', count: 1 }, { name: 'Amazon', count: 1 }, { name: 'Meta', count: 1 },
      ];
    }

    sendSuccess(res, { total, favorites, recent, monthlyData, fieldStats, topCompanies });
  } catch (err) {
    sendError(res, err.message);
  }
};

module.exports = { getContacts, getContact, createContact, updateContact, deleteContact, toggleFavorite, getStats };
