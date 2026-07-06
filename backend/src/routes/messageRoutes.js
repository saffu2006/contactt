const express = require('express');
const router = express.Router();
const { getSent, getInbox, sendMessage, markRead, deleteMessage, getUnreadCount } = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/inbox', getInbox);
router.get('/sent', getSent);
router.get('/unread-count', getUnreadCount);
router.post('/', sendMessage);
router.patch('/:id/read', markRead);
router.delete('/:id', deleteMessage);

module.exports = router;
