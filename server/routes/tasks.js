const express = require('express');
const router = express.Router();
const { getTasks, createTask, getTaskById, updateTask, deleteTask, addComment } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getTasks)
    .post(protect, createTask);

router.route('/detail/:id')
    .get(protect, getTaskById)
    .put(protect, updateTask)
    .patch(protect, updateTask)
    .delete(protect, deleteTask);

router.route('/:id/comments')
    .post(protect, addComment);

module.exports = router;
