const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Routes - removed validation to allow any valid data
router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getMe);

module.exports = router;