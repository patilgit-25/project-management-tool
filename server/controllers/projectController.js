const Project = require('../models/Project');

// @desc    Get all projects for logged in user
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ owner: req.user._id }, { members: req.user._id }],
        }).populate('owner', 'name email').populate('members', 'name email');
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
exports.createProject = async (req, res) => {
    try {
        const { title, description, dueDate, members } = req.body;

        const project = await Project.create({
            title,
            description,
            dueDate,
            owner: req.user._id,
            members: members || [], // Expecting array of User IDs
        });

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'name email')
            .populate('members', 'name email');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner or member
        if (project.owner._id.toString() !== req.user.id && !project.members.some(member => member._id.toString() === req.user.id)) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });
        res.json(updatedProject);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const Task = require('../models/Task');

// @desc    Get dashboard stats
// @route   GET /api/projects/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
    try {
        const projectCount = await Project.countDocuments({
            $or: [{ owner: req.user._id }, { members: req.user._id }],
        });

        // Find all projects user is part of to filter tasks
        const projects = await Project.find({
            $or: [{ owner: req.user._id }, { members: req.user._id }],
        }).select('_id');

        const projectIds = projects.map(p => p._id);

        const activeTasksCount = await Task.countDocuments({
            project: { $in: projectIds },
            status: { $ne: 'Done' }
        });

        const completedTasksCount = await Task.countDocuments({
            project: { $in: projectIds },
            status: 'Done'
        });

        res.json({
            projectCount,
            activeTasksCount,
            completedTasksCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await project.deleteOne();
        res.json({ message: 'Project removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
exports.addMember = async (req, res) => {
    try {
        const { name, email, role } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const memberExists = project.members.find(member => member.email === email);
        if (memberExists) {
            return res.status(400).json({ message: 'Member with this email already exists' });
        }

        const newMember = { name, email, role };
        project.members.push(newMember);
        await project.save();

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:memberId
// @access  Private
exports.removeMember = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        project.members = project.members.filter(member => member._id.toString() !== req.params.memberId);
        await project.save();

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
