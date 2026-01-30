const express = require('express');
const router = express.Router();
const { getComments, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addComment);

router.route('/:taskId')
    .get(protect, getComments);

module.exports = router;
