const express = require('express');
const router = express.Router();
const { getBookmarks, addBookmark, removeBookmark, getAllOtherContacts } = require('../controllers/bookmarkController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', getBookmarks);
router.get('/browse', getAllOtherContacts);
router.post('/:contactId', addBookmark);
router.delete('/:contactId', removeBookmark);

module.exports = router;
