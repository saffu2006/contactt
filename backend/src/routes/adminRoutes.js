const express = require('express');
const router = express.Router();
const { getAdminStats, getAllUsers, deleteUser, updateUserRole, getAllContacts, deleteAnyContact } = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middleware/auth');

router.use(authenticate, isAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/role', updateUserRole);
router.get('/contacts', getAllContacts);
router.delete('/contacts/:id', deleteAnyContact);

module.exports = router;
