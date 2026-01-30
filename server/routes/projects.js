const express = require('express');
const router = express.Router();
const { getProjects, createProject, getProjectById, updateProject, deleteProject, addMember, removeMember } = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getProjects)
    .post(protect, createProject);

router.route('/stats')
    .get(protect, require('../controllers/projectController').getDashboardStats);

router.route('/:id')
    .get(protect, getProjectById)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

router.route('/:id/members')
    .post(protect, addMember);

router.route('/:id/members/:memberId')
    .delete(protect, removeMember);

module.exports = router;
