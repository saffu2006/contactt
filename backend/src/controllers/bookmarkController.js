const prisma = require('../utils/prisma');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/bookmarks - get all bookmarked contacts for current user
const getBookmarks = async (req, res) => {
  try {
    const { search } = req.query;
    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId: req.user.id,
        ...(search && {
          contact: {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
            ],
          },
        }),
      },
      include: {
        contact: { include: { user: { select: { username: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, bookmarks);
  } catch (err) {
    sendError(res, err.message);
  }
};

// POST /api/bookmarks/:contactId - bookmark a contact
const addBookmark = async (req, res) => {
  try {
    const contactId = parseInt(req.params.contactId);
    const contact = await prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact) return sendError(res, 'Contact not found', 404);
    if (contact.userId === req.user.id) return sendError(res, 'Cannot bookmark your own contact', 400);

    const bookmark = await prisma.bookmark.create({
      data: { userId: req.user.id, contactId },
      include: { contact: { include: { user: { select: { username: true } } } } },
    });
    sendSuccess(res, bookmark, 'Contact bookmarked', 201);
  } catch (err) {
    if (err.code === 'P2002') return sendError(res, 'Already bookmarked', 409);
    sendError(res, err.message);
  }
};

// DELETE /api/bookmarks/:contactId - remove bookmark
const removeBookmark = async (req, res) => {
  try {
    const contactId = parseInt(req.params.contactId);
    const bookmark = await prisma.bookmark.findUnique({
      where: { userId_contactId: { userId: req.user.id, contactId } },
    });
    if (!bookmark) return sendError(res, 'Bookmark not found', 404);
    await prisma.bookmark.delete({ where: { userId_contactId: { userId: req.user.id, contactId } } });
    sendSuccess(res, null, 'Bookmark removed');
  } catch (err) {
    sendError(res, err.message);
  }
};

// GET /api/bookmarks/all-contacts - get all other users' contacts (for browsing)
const getAllOtherContacts = async (req, res) => {
  try {
    const { search, page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {
      userId: { not: req.user.id },
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };
    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { username: true } },
          bookmarks: { where: { userId: req.user.id }, select: { id: true } },
        },
      }),
      prisma.contact.count({ where }),
    ]);
    const result = contacts.map((c) => ({ ...c, isBookmarked: c.bookmarks.length > 0, bookmarks: undefined }));
    sendSuccess(res, { contacts: result, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    sendError(res, err.message);
  }
};

module.exports = { getBookmarks, addBookmark, removeBookmark, getAllOtherContacts };
