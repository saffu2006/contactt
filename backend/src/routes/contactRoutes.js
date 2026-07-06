const express = require('express');
const router = express.Router();
const {
  getContacts, getContact, createContact, updateContact,
  deleteContact, toggleFavorite, getStats,
} = require('../controllers/contactController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate);

router.get('/stats', getStats);
router.get('/', getContacts);
router.get('/:id', getContact);
router.post('/', upload.single('image'), createContact);
router.put('/:id', upload.single('image'), updateContact);
router.delete('/:id', deleteContact);
router.patch('/favorite/:id', toggleFavorite);

module.exports = router;
