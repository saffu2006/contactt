const prisma = require('../utils/prisma');
const { sendSuccess, sendError } = require('../utils/response');

const getSystemUserId = async () => {
  const u = await prisma.user.findUnique({ where: { email: 'system@contacthub.com' } });
  return u?.id || null;
};

// GET /api/messages/sent - all messages sent by current user
const getSent = async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: { senderId: req.user.id },
      include: { contact: { select: { fullName: true, email: true, image: true, company: true } } },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, messages);
  } catch (err) { sendError(res, err.message); }
};

// GET /api/messages/inbox - messages sent to contacts owned by current user
const getInbox = async (req, res) => {
  try {
    const systemUserId = await getSystemUserId();
    const userIds = systemUserId ? [req.user.id, systemUserId] : [req.user.id];
    const messages = await prisma.message.findMany({
      where: { contact: { userId: { in: userIds } }, senderId: { not: req.user.id } },
      include: {
        sender: { select: { username: true, email: true, profileImage: true } },
        contact: { select: { fullName: true, email: true, image: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, messages);
  } catch (err) { sendError(res, err.message); }
};

// POST /api/messages - send a message to a contact
const sendMessage = async (req, res) => {
  try {
    const { contactId, subject, body } = req.body;
    if (!contactId || !subject || !body) return sendError(res, 'contactId, subject and body are required', 400);

    const systemUserId = await getSystemUserId();
    const userIds = systemUserId ? [req.user.id, systemUserId] : [req.user.id];
    const contact = await prisma.contact.findFirst({
      where: { id: parseInt(contactId), userId: { in: userIds } },
    });
    if (!contact) return sendError(res, 'Contact not found', 404);

    const message = await prisma.message.create({
      data: { senderId: req.user.id, contactId: parseInt(contactId), subject, body },
      include: { contact: { select: { fullName: true, email: true } } },
    });
    sendSuccess(res, message, 'Message sent successfully', 201);
  } catch (err) { sendError(res, err.message); }
};

// PATCH /api/messages/:id/read - mark as read
const markRead = async (req, res) => {
  try {
    const message = await prisma.message.update({
      where: { id: parseInt(req.params.id) },
      data: { isRead: true },
    });
    sendSuccess(res, message, 'Marked as read');
  } catch (err) { sendError(res, err.message); }
};

// DELETE /api/messages/:id
const deleteMessage = async (req, res) => {
  try {
    const msg = await prisma.message.findFirst({
      where: { id: parseInt(req.params.id), senderId: req.user.id },
    });
    if (!msg) return sendError(res, 'Message not found or not authorized', 404);
    await prisma.message.delete({ where: { id: parseInt(req.params.id) } });
    sendSuccess(res, null, 'Message deleted');
  } catch (err) { sendError(res, err.message); }
};

// GET /api/messages/unread-count
const getUnreadCount = async (req, res) => {
  try {
    const systemUserId = await getSystemUserId();
    const userIds = systemUserId ? [req.user.id, systemUserId] : [req.user.id];
    const count = await prisma.message.count({
      where: { contact: { userId: { in: userIds } }, senderId: { not: req.user.id }, isRead: false },
    });
    sendSuccess(res, { count });
  } catch (err) { sendError(res, err.message); }
};

module.exports = { getSent, getInbox, sendMessage, markRead, deleteMessage, getUnreadCount };
